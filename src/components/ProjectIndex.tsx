"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from "framer-motion";
import { useEffect, useState, type PointerEvent } from "react";
import { useMotion } from "@/lib/motion";
import { KINDS, PROJECTS, getCase, shot, type Kind, type Project } from "@/lib/projects";

const EASE = [0.2, 0.8, 0.2, 1] as const;

function Row({ project, open, onToggle, onHover }: { project: Project; open: boolean; onToggle: () => void; onHover: (p: Project | null) => void }) {
  const on = useMotion();
  const panel = `detail-${project.slug}`;
  return (
    <motion.li
      id={`p-${project.slug}`}
      className="row"
      data-open={open}
      layout={on ? "position" : false}
      initial={false}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={onToggle}
          onPointerEnter={(e) => e.pointerType === "mouse" && onHover(project)}
          onPointerLeave={() => onHover(null)}
        >
          <span className="row-name">{project.name}</span>
          <span className="row-kind">{project.kind}</span>
          <span className="row-year">{project.year}</span>
        </button>
      </h3>
      <div id={panel} className="row-detail" inert={!open}>
        <div className="row-clip">
          <div className="row-body">
            {project.shots > 0 && (
              <Image src={shot(project.slug)} alt={`Screenshot of ${project.name}`} width={1440} height={900} sizes="(max-width: 800px) 90vw, 36vw" />
            )}
            <div>
              <p className="row-summary">{project.summary}</p>
              <p className="row-stack">{project.stack.join(", ")}</p>
              <p className="row-links">
                {getCase(project.slug) && <Link href={`/work/${project.slug}`}>How it&rsquo;s built</Link>}
                {project.site && <a href={project.site} target="_blank" rel="noopener noreferrer">Visit the site</a>}
                {project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">Read the code</a>}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

export function ProjectIndex() {
  const on = useMotion();
  const [kind, setKind] = useState<Kind | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<Project | null>(null);

  // Links like /#p-reelora open that row.
  useEffect(() => {
    const fromHash = () => {
      const slug = window.location.hash.match(/^#p-(.+)/)?.[1];
      if (!slug || !PROJECTS.some((p) => p.slug === slug)) return;
      setKind(null);
      setOpen(slug);
      requestAnimationFrame(() => document.getElementById(`p-${slug}`)?.scrollIntoView({ block: "center" }));
    };
    const first = requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 30 });
  const sy = useSpring(y, { stiffness: 260, damping: 30 });
  const lean = useTransform(useVelocity(sx), [-1600, 1600], [-9, 9], { clamp: true });
  const follow = (e: PointerEvent) => {
    x.set(e.clientX);
    y.set(e.clientY);
  };

  const list = kind ? PROJECTS.filter((p) => p.kind === kind) : PROJECTS;
  const preview = hover && hover.shots > 0 && hover.slug !== open ? hover : null;

  return (
    <section id="projects" className="index" onPointerMove={follow}>
      <div className="index-head">
        <h2>All projects</h2>
        <div className="filters" role="group" aria-label="Filter projects by kind">
          <button type="button" aria-pressed={!kind} onClick={() => setKind(null)}>
            Everything <span>{PROJECTS.length}</span>
          </button>
          {KINDS.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}>
              {k} <span>{PROJECTS.filter((p) => p.kind === k).length}</span>
            </button>
          ))}
        </div>
      </div>
      <ul className="rows">
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((p) => (
            <Row key={p.slug} project={p} open={open === p.slug} onToggle={() => setOpen(open === p.slug ? null : p.slug)} onHover={setHover} />
          ))}
        </AnimatePresence>
      </ul>
      <AnimatePresence>
        {preview && (
          <motion.div
            className="peek"
            aria-hidden="true"
            style={{ x: on ? sx : x, y: on ? sy : y, rotate: on ? lean : 0 }}
            initial={{ opacity: 0, scale: on ? 0.7 : 1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: on ? 0.85 : 1 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <Image src={shot(preview.slug)} alt="" width={720} height={450} sizes="26vw" />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
