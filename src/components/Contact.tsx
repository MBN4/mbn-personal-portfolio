"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/motion";
import { SITE } from "@/lib/site";

const LINE = "Let’s build it";

/** Letters widen near the pointer. */
function Stretch() {
  const ref = useRef<HTMLHeadingElement>(null);
  const on = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !on || !window.matchMedia("(hover: hover)").matches) return;
    const letters = [...el.querySelectorAll<HTMLElement>("[data-l]")];
    const now = letters.map(() => 0);
    let x = -1e4;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const centres = letters.map((l) => l.offsetLeft + l.offsetWidth / 2);
      let busy = false;
      letters.forEach((l, i) => {
        const goal = Math.exp(-(((x - centres[i]) / (el.offsetWidth * 0.13)) ** 2));
        const step = (goal - now[i]) * 0.12;
        now[i] += step;
        if (Math.abs(step) > 0.0008) busy = true;
        l.style.fontVariationSettings = `"wdth" ${62 + now[i] * 63}, "wght" ${640 + now[i] * 240}`;
      });
      if (busy) raf = requestAnimationFrame(tick);
    };
    const go = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX - el.getBoundingClientRect().left;
      go();
    };
    const leave = () => {
      x = -1e4;
      go();
    };
    const area = el.parentElement!;
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      letters.forEach((l) => l.style.removeProperty("font-variation-settings"));
    };
  }, [on]);

  return (
    <h2 ref={ref} className="contact-line" aria-label={LINE}>
      {[...LINE].map((c, i) => (
        <span key={i} data-l aria-hidden="true">
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </h2>
  );
}

export function Contact() {
  return (
    <footer id="contact" className="contact">
      <Stretch />
      <div className="contact-row">
        <p>
          I&rsquo;m open to full-time roles, remote work and well-scoped freelance projects. Tell me what you&rsquo;re making and where it&rsquo;s stuck.
        </p>
        <ul>
          {SITE.email && (
            <li>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </li>
          )}
          <li><a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">Message me on WhatsApp</a></li>
          <li><a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">Connect on LinkedIn</a></li>
          <li><a href={SITE.cv} download="Bilal-Nadeem-CV.pdf">Download my CV</a></li>
          <li><a href={SITE.github} target="_blank" rel="noopener noreferrer">Read my code on GitHub</a></li>
        </ul>
      </div>
    </footer>
  );
}
