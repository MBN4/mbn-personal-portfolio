"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/motion";
import { DOTS } from "@/lib/site";

const STEPS = [
  {
    title: "Radar sees through the monsoon",
    body: "One study maps floods in Pakistan from Sentinel-1 satellite radar. A gradient-boosting model looks at each patch of ground and decides: water or not.",
  },
  {
    title: "Then test it on floods it has never seen",
    body: "I held out 11 flood events one at a time, then tried three areas of the 2022 flood. The lifted squares are the next question: if people can only check part of a map, which part?",
  },
  {
    title: "The other study asks who is about to leave",
    body: "It ranks telecom customers by how likely they are to cancel. Take one who left and one who stayed: it puts the leaver higher 97 times in 100 on one public dataset, and 85 on another.",
  },
];

/** Where each step's text fades in and out, as shares of the scroll. */
const SPANS = [[-1, 0.27], [0.33, 0.62], [0.72, 2]];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Research() {
  const ref = useRef<HTMLElement>(null);
  const on = useMotion();

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const stage = host.querySelector<HTMLElement>(".research-stage")!;
    const canvas = host.querySelector("canvas")!;
    const copies = [...host.querySelectorAll<HTMLElement>(".research-copy")];
    const axis = host.querySelector<HTMLElement>(".research-axis")!;
    let scene: import("@/lib/research").Scene | null = null;
    let gone = false;

    const progress = () => (on ? clamp(-host.getBoundingClientRect().top / (host.offsetHeight - stage.offsetHeight)) : 0.6);
    const text = () => {
      if (!on) return;
      const p = progress();
      copies.forEach((el, i) => {
        const [a, b] = SPANS[i];
        const into = clamp((p - a) / 0.05);
        const out = clamp((p - b) / 0.05);
        el.style.opacity = String(into * (1 - out));
        el.style.transform = `translateY(${(1 - into) * 28 - out * 28}px)`;
      });
      axis.style.opacity = String(clamp((p - 0.8) / 0.06));
    };

    // Fetch the 3D code only when the section is close.
    const plain = () => {
      window.removeEventListener("scroll", text);
      window.removeEventListener("resize", text);
      [...copies, axis].forEach((el) => el.removeAttribute("style"));
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        import("@/lib/research")
          .then(({ createScene }) => {
            if (gone) return;
            scene = createScene(canvas, stage, progress, on);
            host.dataset.live = "true";
          })
          .catch(() => {
            // Without WebGL the three steps stay as a plain list.
            if (gone) return;
            plain();
            host.dataset.flat = "true";
          });
      },
      { rootMargin: "120% 0px" },
    );
    near.observe(host);
    text();
    window.addEventListener("scroll", text, { passive: true });
    window.addEventListener("resize", text);
    return () => {
      gone = true;
      near.disconnect();
      scene?.dispose();
      plain();
      delete host.dataset.live;
      delete host.dataset.flat;
    };
  }, [on]);

  return (
    <section ref={ref} id="research" className="research">
      <div className="research-stage">
        <h2>My master&rsquo;s, in {DOTS.toLocaleString("en")} dots</h2>
        {/* A fresh canvas per mode, because a disposed WebGL canvas cannot be reused. */}
        <canvas key={String(on)} aria-hidden="true" />
        <ol>
          {STEPS.map((s) => (
            <li key={s.title} className="research-copy">
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="research-axis" aria-hidden="true">
          <span>Likely to stay</span>
          <span>Likely to leave</span>
        </div>
        <p className="research-note">MS Data Science, Superior University. The dots illustrate the idea; they are not study data.</p>
      </div>
    </section>
  );
}
