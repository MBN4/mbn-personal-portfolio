import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact } from "@/components/Contact";
import { CASES, getCase, getProject, shot } from "@/lib/projects";
import { toneStyle } from "@/lib/tone";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CASES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { title: project.name, description: project.summary, images: [project.shots > 0 ? shot(project.slug) : "/opengraph-image.png"] },
  };
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const study = getCase(slug);
  const project = getProject(slug);
  if (!study || !project) notFound();
  const next = CASES[(CASES.indexOf(study) + 1) % CASES.length];
  const shots = Array.from({ length: project.shots }, (_, i) => i + 1);

  return (
    <>
      <main id="main" className="case" style={toneStyle(study)}>
        <header className="case-head">
          <h1>{project.name}</h1>
          <div className="case-lede">
            <p>{study.lede}</p>
            <p className="case-links">
              {project.site && <a className="button" href={project.site} target="_blank" rel="noopener noreferrer">Visit the site</a>}
              {project.repo && <a className="button" data-quiet={!!project.site} href={project.repo} target="_blank" rel="noopener noreferrer">Read the code</a>}
            </p>
          </div>
        </header>

        {study.modules ? (
          <ul className="modules case-modules" aria-label={`${project.name} modules`}>
            {study.modules.map((m) => <li key={m}>{m}</li>)}
          </ul>
        ) : (
          <Image className="case-hero" src={shot(slug)} alt={`${project.name}, main screen`} width={1440} height={900} preload sizes="96vw" />
        )}

        <section className="case-does">
          <h2>What it does</h2>
          <ul>{study.does.map((d) => <li key={d}>{d}</li>)}</ul>
        </section>

        {shots.length > 1 && (
          <div className="case-shots">
            {shots.slice(1).map((n) => (
              <Image key={n} src={shot(slug, n)} alt={`${project.name}, screen ${n}`} width={1440} height={900} sizes="(max-width: 800px) 92vw, 48vw" />
            ))}
          </div>
        )}

        <section className="case-built">
          <h2>How it&rsquo;s built</h2>
          <dl>
            {study.built.map((b) => (
              <div key={b.title}>
                <dt>{b.title}</dt>
                <dd>{b.body}</dd>
              </div>
            ))}
            <div>
              <dt>Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
          </dl>
        </section>

        <Link href={`/work/${next.slug}`} className="case-next" style={toneStyle(next)}>
          <span>Next project</span>
          <strong>{getProject(next.slug)!.name}</strong>
        </Link>
      </main>
      <Contact />
    </>
  );
}
