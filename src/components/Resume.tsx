"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/motion";
import { RESUME, SITE } from "@/lib/site";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

/** The CV as a letter: it unfolds with scroll, leans toward the pointer, and folds itself away on download. */
export function Resume() {
  const ref = useRef<HTMLElement>(null);
  const sent = useRef(-1e6);
  const wake = useRef<() => void>(() => {});
  const on = useMotion();

  useEffect(() => {
    const host = ref.current;
    if (!host || !on) return;
    const stage = host.querySelector<HTMLElement>(".letter")!;
    const sheet = host.querySelector<HTMLElement>(".letter-sheet")!;
    const [top, , low] = [...host.querySelectorAll<HTMLElement>(".letter-fold")];
    let raf = 0;
    let open = 0;
    let lean = [0, 0];
    let goal = [0, 0];

    const draw = (now: number) => {
      raf = 0;
      const box = stage.getBoundingClientRect();
      const view = window.innerHeight;
      const target = clamp((view * 0.92 - box.top) / (view * 0.72));
      open += (target - open) * 0.16;
      lean = lean.map((v, i) => v + (goal[i] - v) * 0.1);

      // Download: fold up, drop away, then a fresh copy slides in.
      const t = (now - sent.current) / 1000;
      const busy = t < 2.9;
      const away = busy ? smooth(clamp(t / 0.55)) - smooth(clamp((t - 1.75) / 0.9)) : 0;
      const fall = busy && t < 1.45 ? clamp((t - 0.55) / 0.6) ** 2 : 0;
      const back = busy && t >= 1.45 ? 1 - smooth(clamp((t - 1.45) / 0.5)) : 0;

      const u = open * (1 - away);
      const a = smooth(clamp(u / 0.62));
      const b = smooth(clamp((u - 0.32) / 0.68));
      const arc = 1 - smooth(u);
      sheet.style.transform =
        `translateY(${fall * view * 1.1 - back * view * 0.5}px) rotateX(${14 * arc - lean[1] * 9}deg) ` +
        `rotateY(${lean[0] * 13 - 20 * arc}deg) rotateZ(${-5 * arc - fall * 16 + 1.5 * (1 - arc)}deg) scale(${0.86 + 0.14 * smooth(u)})`;
      sheet.style.opacity = String(back ? 1 - back : 1);
      low.style.transform = `rotateX(${176 * (1 - a)}deg)`;
      top.style.transform = `rotateX(${-173 * (1 - b)}deg)`;
      low.style.setProperty("--dim", String(0.34 * Math.sin(Math.PI * Math.min(1, 1 - a) * 0.5)));
      top.style.setProperty("--dim", String(0.34 * Math.sin(Math.PI * Math.min(1, 1 - b) * 0.5)));
      sheet.style.setProperty("--gx", `${50 + lean[0] * 45}%`);
      sheet.style.setProperty("--gy", `${50 + lean[1] * 45}%`);

      const moving = Math.abs(target - open) + Math.abs(goal[0] - lean[0]) + Math.abs(goal[1] - lean[1]) > 0.002;
      if (busy || moving) queue();
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    wake.current = queue;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = stage.getBoundingClientRect();
      goal = [
        Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / b.width)),
        Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / b.height)),
      ];
      queue();
    };
    const leave = () => {
      goal = [0, 0];
      queue();
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      [sheet, top, low].forEach((el) => el.removeAttribute("style"));
    };
  }, [on]);

  return (
    <section ref={ref} id="cv" className="cv">
      <div className="cv-text">
        <h2>The short version, on paper</h2>
        <ul>
          {RESUME.map((r) => (
            <li key={r.what}>
              <strong>{r.what}</strong>
              <span>{r.where}</span>
              <span className="cv-when">{r.when}</span>
            </li>
          ))}
        </ul>
        <a
          className="button cv-button"
          href={SITE.cv}
          download="Bilal-Nadeem-CV.pdf"
          onClick={() => {
            sent.current = performance.now();
            wake.current();
          }}
        >
          Download CV
        </a>
        <p className="cv-note">PDF, 2 pages</p>
      </div>
      <div className="letter" aria-hidden="true">
        <div className="letter-sheet">
          {[0, 1, 2].map((i) => (
            <div key={i} className="letter-fold">
              <div className="letter-face">
                <Image src="/images/cv-page-2.webp" alt="" width={1100} height={1424} sizes="(max-width: 900px) 90vw, 42vw" style={{ top: `${i * -100}%` }} />
              </div>
              <div className="letter-back" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
