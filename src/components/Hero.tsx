"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { useMotion } from "@/lib/motion";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const motion = useMotion();
  const onReady = useCallback(() => setReady(true), []);

  return (
    <section id="top" ref={section} className="hero" data-ready={ready}>
      <div className="hero-stage">
        <p className="hero-intro">
          I build web platforms, mobile apps and AI tools, from the database to the last pixel.
        </p>
        <p className="hero-hint">
          Everything circling here is something I made. Drag to spin it, or pick one to open it.
        </p>

        {/* Shown until the 3D scene takes over, and kept if WebGL is unavailable. */}
        <div ref={portrait} className="hero-portrait">
          <Image src="/images/portrait.webp" alt="Portrait of Bilal Nadeem" fill preload quality={88} sizes="(max-width: 700px) 130vw, 80vh" />
        </div>
        <HeroScene section={section} portrait={portrait} motion={motion} onReady={onReady} />

        <div className="hero-shade" />
        <h1 className="hero-name">
          <span>Bilal</span> <span>Nadeem</span>
        </h1>
      </div>
    </section>
  );
}
