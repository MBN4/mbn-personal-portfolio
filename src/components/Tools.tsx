"use client";

import { useState, type CSSProperties } from "react";
import { TOOLS } from "@/lib/projects";

const most = TOOLS[0].projects.length;

export function Tools() {
  const [picked, setPicked] = useState(TOOLS[0].name);
  const tool = TOOLS.find((t) => t.name === picked)!;

  return (
    <section id="tools" className="tools">
      <div className="tools-main">
        <h2>Pick a tool to see where I&rsquo;ve used it</h2>
        <div className="cloud">
          {TOOLS.map((t) => (
            <button
              key={t.name}
              type="button"
              aria-pressed={t.name === picked}
              onClick={() => setPicked(t.name)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(t.name)}
              style={{ "--n": Math.sqrt(t.projects.length / most) } as CSSProperties}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>
      <div className="tools-side" aria-live="polite">
        <p className="tools-count">
          <strong>{tool.projects.length}</strong> {tool.projects.length === 1 ? "project uses" : "projects use"} {tool.name}
        </p>
        <ul key={tool.name}>
          {tool.projects.map((p, i) => (
            <li key={p.slug} style={{ "--i": i } as CSSProperties}>
              <a href={`#p-${p.slug}`}>{p.name}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
