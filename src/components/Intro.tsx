"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useMotion } from "@/lib/motion";
import { PROJECTS, shot } from "@/lib/projects";

function Chip({ slug, n = 1, delay }: { slug: string; n?: number; delay: number }) {
  const on = useMotion();
  return (
    <motion.span
      className="chip-shot"
      initial={on ? { width: "0em" } : false}
      whileInView={{ width: "1.65em" }}
      viewport={{ once: true, margin: "0px 0px -20% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <Image src={shot(slug, n)} alt="" width={240} height={150} />
    </motion.span>
  );
}

export function Intro() {
  return (
    <section className="intro">
      <p>
        I&rsquo;m a software engineer at Clustox. I build the whole product: the database and API, the web app{" "}
        <Chip slug="sultan-dates" delay={0.1} /> customers see, the phone app in their pocket, and the panel{" "}
        <Chip slug="pharmacy" n={2} delay={0.25} /> staff use all day. More and more of it has AI inside{" "}
        <Chip slug="constellation" delay={0.4} />, and I&rsquo;m studying for an MS in Data Science to do that part properly.
      </p>
      <p className="intro-note">
        Six projects in depth come first. All {PROJECTS.length} are listed after that.
      </p>
    </section>
  );
}
