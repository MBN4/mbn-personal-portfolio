"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { setMotion, useMotion } from "@/lib/motion";

const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#projects", label: "All projects" },
  { href: "/#tools", label: "Tools" },
  { href: "/#journey", label: "Journey" },
  { href: "/#research", label: "Research" },
];

export function Nav() {
  const motion = useMotion();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Step aside while reading down, return on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 240);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav" data-hidden={hidden && !open} data-open={open}>
      <Link href="/#top" className="nav-name" onClick={() => setOpen(false)}>
        Bilal Nadeem
      </Link>
      <nav id="menu" className="nav-links" aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </Link>
        ))}
        <Link href="/#contact" className="nav-cta" onClick={() => setOpen(false)}>
          Contact
        </Link>
      </nav>
      <button type="button" className="nav-motion" aria-pressed={!motion} onClick={() => setMotion(!motion)}>
        {motion ? "Pause motion" : "Play motion"}
      </button>
      <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
    </header>
  );
}
