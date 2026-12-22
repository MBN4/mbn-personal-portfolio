"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { useMotion } from "@/lib/motion";

export function SmoothScroll() {
  const motion = useMotion();
  useEffect(() => {
    if (!motion) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
    return () => lenis.destroy();
  }, [motion]);
  return null;
}
