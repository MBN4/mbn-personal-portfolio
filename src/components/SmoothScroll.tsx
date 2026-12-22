"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { useMotion } from "@/lib/motion";

export function SmoothScroll() {
  const motion = useMotion();
  useEffect(() => {
    if (!motion) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
    // Hold the page still while the loader is up.
    const start = () => lenis.start();
    if (document.documentElement.dataset.loading === "on") lenis.stop();
    window.addEventListener("loader-done", start);
    return () => {
      window.removeEventListener("loader-done", start);
      lenis.destroy();
    };
  }, [motion]);
  return null;
}
