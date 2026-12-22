import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="missing">
      <h1>This page doesn&rsquo;t exist</h1>
      <p>The link may be old. Every project is listed on the home page.</p>
      <Link href="/#projects" className="button">See all projects</Link>
    </main>
  );
}
