import { Contact } from "@/components/Contact";
import { Featured } from "@/components/Featured";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Journey } from "@/components/Journey";
import { ProjectIndex } from "@/components/ProjectIndex";
import { Tools } from "@/components/Tools";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Intro />
        <Featured />
        <ProjectIndex />
        <Tools />
        <Journey />
      </main>
      <Contact />
    </>
  );
}
