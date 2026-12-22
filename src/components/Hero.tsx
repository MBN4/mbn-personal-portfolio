"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMotion } from "@/lib/motion";
import { SITE } from "@/lib/site";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const motion = useMotion();
  const onReady = useCallback(() => setReady(true), []);
  const loaded = useRef(0);
  const go = useRef(false);
  const count = useRef<HTMLSpanElement>(null);

  // While loading, the name grows from hairline to full weight as the scene downloads, then the page opens.
  useEffect(() => {
    const state = document.documentElement.dataset;
    const host = section.current;
    let raf = 0;
    let shown = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (state.loading !== "on" || !host) {
        go.current = true;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      shown = Math.min(loaded.current, shown + dt / 1.7);
      host.style.setProperty("--p", String(shown * shown * (3 - 2 * shown)));
      if (count.current) count.current.textContent = `${Math.round(shown * 100)}%`;
      if (shown < 1) {
        raf = requestAnimationFrame(tick);
        return;
      }
      go.current = true;
      state.loading = "done";
      window.dispatchEvent(new Event("loader-done"));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section id="top" ref={section} className="hero" data-ready={ready}>
      <div className="hero-stage">
        <div className="hero-intro">
          <p>I build web platforms, mobile apps and AI tools, from the database to the last pixel.</p>
          <a className="button" href={SITE.cv} download="Bilal-Nadeem-CV.pdf">Download CV</a>
        </div>
        <p className="hero-hint">
          Everything circling here is something I made. Drag to spin it, or pick one to open it.
        </p>

        {/* Shown until the 3D scene takes over, and kept if WebGL is unavailable. */}
        <div ref={portrait} className="hero-portrait">
          <Image src="/images/bilal-nadeem-portrait.webp" alt="Portrait of Bilal Nadeem" fill preload quality={88} sizes="(max-width: 700px) 130vw, 80vh" />
        </div>
        <HeroScene section={section} portrait={portrait} motion={motion} onReady={onReady} loadedRef={loaded} goRef={go} />

        <div className="hero-shade" />
        <div className="loader" aria-hidden="true">
          <span ref={count}>0%</span>
        </div>
        <h1 className="hero-name">
          <span>Bilal</span> <span>Nadeem</span>
        </h1>
      </div>
    </section>
  );
}
