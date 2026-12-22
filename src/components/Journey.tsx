"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useMotion } from "@/lib/motion";
import { JOURNEY } from "@/lib/site";

function Step({ step }: { step: (typeof JOURNEY)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const on = useMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const shape = useTransform(scrollYProgress, (v) => `"wdth" ${62 + v * 63}, "wght" ${300 + v * 500}`);
  return (
    <li ref={ref}>
      <motion.p className="journey-year" style={on ? { fontVariationSettings: shape } : undefined}>
        {step.year}
      </motion.p>
      <div>
        <h3>{step.title}</h3>
        <p>{step.body}</p>
      </div>
    </li>
  );
}

export function Journey() {
  return (
    <section id="journey" className="journey">
      <h2>How I got here</h2>
      <ol>
        {JOURNEY.map((s) => (
          <Step key={s.year} step={s} />
        ))}
      </ol>
    </section>
  );
}
