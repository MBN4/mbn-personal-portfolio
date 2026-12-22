import type { CSSProperties } from "react";
import type { CaseStudy } from "./projects";

export function toneStyle(c: CaseStudy) {
  return { "--bg": c.tone.bg, "--ink": c.tone.ink, "--mark": c.tone.mark } as CSSProperties;
}
