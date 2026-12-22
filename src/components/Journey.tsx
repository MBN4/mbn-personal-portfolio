"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/motion";
import { PROJECTS, shot } from "@/lib/projects";
import { JOURNEY } from "@/lib/site";

/** Each year sits inside the zero of the one before, this many times smaller. */
const DEPTH = 11;
/** The last zoom has to carry the accent colour past every corner of the screen. */
const LAST = 36;
/** Where project tiles hang around a year, in ems of the numeral. */
const SPOTS = [[0.98, -0.74], [1.12, 0.76], [0.14, -0.74], [0.24, 0.76]];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

function tiles(year: string) {
  const made = PROJECTS.filter((p) => String(p.year) === year);
  return [...made.filter((p) => p.shots), ...made.filter((p) => !p.shots)].slice(0, SPOTS.length);
}

export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const on = useMotion();

  useEffect(() => {
    const host = ref.current;
    if (!host || !on) return;
    const stage = host.querySelector<HTMLElement>(".journey-stage")!;
    const flood = host.querySelector<HTMLElement>(".journey-flood")!;
    const years = [...host.querySelectorAll<HTMLElement>(".journey-year")];
    const copies = [...host.querySelectorAll<HTMLElement>(".journey-copy")];
    const title = host.querySelector<HTMLElement>("h2")!;
    const shots = years.map((y) => [...y.querySelectorAll<HTMLElement>(".journey-shot")]);
    let raf = 0;
    let stopped = false;
    let hole = 0;
    let em = 0;

    const measure = () => {
      if (stopped) return;
      // Distance from the middle of a year to the middle of its zero.
      const zero = years[0].querySelector<HTMLElement>("[data-zero]")!;
      em = parseFloat(getComputedStyle(years[0]).fontSize);
      hole = zero.offsetLeft + zero.offsetWidth / 2 + 0.025 * em - years[0].offsetWidth / 2;
      draw();
    };

    const draw = () => {
      raf = 0;
      const run = host.offsetHeight - stage.offsetHeight;
      const at = clamp(-host.getBoundingClientRect().top / run) * JOURNEY.length;
      const n = Math.min(JOURNEY.length - 1, Math.floor(at));
      const last = n === JOURNEY.length - 1;
      // Rest on each year long enough to read it, then dive.
      const t = smooth(clamp(last ? (at - n - 0.22) / 0.42 : (at - n - 0.3) / 0.62));
      const k = last ? LAST : DEPTH;
      const scale = k ** t;
      const look = (hole * (1 - 1 / scale)) / (1 - 1 / k);

      const place = (i: number, x: number, s: number, opacity: number) => {
        years[i].style.transform = `translate(-50%, -50%) translate3d(${x}px, 0, 0) scale(${s})`;
        years[i].style.opacity = String(opacity);
      };
      years.forEach((el, i) => {
        if (i === n) place(i, -look * scale, scale, last ? 1 : 1 - clamp((t - 0.55) / 0.33));
        else if (i === n + 1) place(i, (hole - look) * scale, scale / k, 1);
        else el.style.opacity = "0";
      });
      shots.forEach((list, i) => {
        // Tiles arrive one after another once their year fills the frame.
        list.forEach((el, j) => {
          const near = i <= n ? 1 : i === n + 1 ? clamp((t - 0.72 - j * 0.05) / 0.12) : 0;
          el.style.opacity = String(near);
          el.style.scale = String(0.6 + 0.4 * near);
        });
      });
      copies.forEach((el, i) => {
        const o = i === n ? 1 - clamp(t / 0.22) : i === n + 1 ? clamp((t - 0.8) / 0.2) : 0;
        el.style.opacity = String(o);
        el.style.transform = `translateY(${i === n ? -(1 - o) * 24 : (1 - o) * 24}px)`;
      });
      title.style.opacity = String(1 - clamp(t / 0.22) + (last ? 0 : clamp((t - 0.8) / 0.2)));
      // The accent waits as a dot inside the last zero, then fills the screen.
      const s = last ? scale : n === JOURNEY.length - 2 ? scale / k : 0;
      const x = last ? (hole - look) * scale : n === JOURNEY.length - 2 ? (hole - look) * scale + hole * s : 0;
      flood.style.clipPath = `ellipse(${0.19 * em * s}px ${0.27 * em * s}px at calc(50% + ${x}px) 50%)`;
    };

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    measure();
    document.fonts.ready.then(measure);
    const size = new ResizeObserver(measure);
    size.observe(stage);
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      window.removeEventListener("scroll", queue);
      [...years, ...copies, ...shots.flat(), flood, title].forEach((el) => el.removeAttribute("style"));
      shots.forEach((list) => list.forEach((el, j) => setSpot(el, j)));
    };
  }, [on]);

  return (
    <section ref={ref} id="journey" className="journey">
      <div className="journey-stage">
        <h2>How I got here</h2>
        <ol>
          {JOURNEY.map((s) => (
            <li key={s.year}>
              <div className="journey-year">
                <span className="sr-only">{s.year}</span>
                <span aria-hidden="true">
                  {s.year[0]}
                  <span data-zero>{s.year[1]}</span>
                  {s.year.slice(2)}
                </span>
                {tiles(s.year).map((p, j) => (
                  <span key={p.slug} className="journey-shot" aria-hidden="true" style={spot(j)}>
                    {p.shots ? <Image src={shot(p.slug)} alt="" width={1440} height={900} sizes="(max-width: 900px) 40vw, 20vw" /> : <b>{p.name}</b>}
                  </span>
                ))}
              </div>
              <div className="journey-copy">
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="journey-flood" aria-hidden="true" />
      </div>
    </section>
  );
}

function spot(j: number) {
  return { "--x": `${SPOTS[j][0]}em`, "--y": `${SPOTS[j][1]}em` } as React.CSSProperties;
}
function setSpot(el: HTMLElement, j: number) {
  el.style.setProperty("--x", `${SPOTS[j][0]}em`);
  el.style.setProperty("--y", `${SPOTS[j][1]}em`);
}
