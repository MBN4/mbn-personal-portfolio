"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useMotion } from "@/lib/motion";
import { CASES, getProject, shot, type CaseStudy } from "@/lib/projects";
import { toneStyle } from "@/lib/tone";

function Panel({ study, index }: { study: CaseStudy; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const on = useMotion();
  const project = getProject(study.slug)!;

  // 0 when the panel's top enters the screen, 1 when it is fully in place.
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const width = useTransform(enter, [0.25, 1], [62, 118]);
  const nameStyle = useTransform(width, (w) => `"wdth" ${w.toFixed(1)}`);
  const main = useTransform(enter, [0, 1], ["35%", "0%"]);
  const second = useTransform(enter, [0, 1], ["110%", "0%"]);
  const turn = useTransform(enter, [0, 1], [index % 2 ? -7 : 7, 0]);

  return (
    <article ref={ref} className="panel" style={toneStyle(study)}>
      <div className="panel-inner">
        <div className="panel-text">
          <motion.h3 style={on ? { fontVariationSettings: nameStyle } : undefined}>
            <Link href={`/work/${study.slug}`}>{project.name}</Link>
          </motion.h3>
          <p className="panel-summary">{project.summary}</p>
          <p className="panel-stack">{project.stack.join(", ")}</p>
          <Link href={`/work/${study.slug}`} className="button" aria-label={`How ${project.name} is built`}>
            See how it&rsquo;s built
          </Link>
        </div>
        <div className="panel-art" data-kind={study.modules ? "modules" : project.shots > 1 ? "pair" : "single"}>
          {study.modules ? (
            <motion.ul className="modules" style={on ? { y: main } : undefined} aria-label={`${project.name} modules`}>
              {study.modules.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </motion.ul>
          ) : (
            <>
              <motion.div className="art-main" style={on ? { y: main, rotate: turn } : undefined}>
                <Image src={shot(study.slug)} alt={`${project.name}, main screen`} width={1440} height={900} sizes="(max-width: 900px) 92vw, 58vw" />
              </motion.div>
              {project.shots > 1 && (
                <motion.div className="art-second" style={on ? { y: second } : undefined}>
                  <Image src={shot(study.slug, 2)} alt={`${project.name}, second screen`} width={1440} height={900} sizes="(max-width: 900px) 50vw, 28vw" />
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function Featured() {
  return (
    <section id="work" className="featured" aria-label="Selected work">
      <h2 className="sr-only">Selected work</h2>
      {CASES.map((c, i) => (
        <Panel key={c.slug} study={c} index={i} />
      ))}
    </section>
  );
}
