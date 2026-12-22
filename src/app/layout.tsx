import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Nav } from "@/components/Nav";
import { SmoothScroll } from "@/components/SmoothScroll";
import { motionScript } from "@/lib/motion-script";
import { SITE } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font", display: "swap" });

const title = "Bilal Nadeem, full-stack software engineer";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: "%s, by Bilal Nadeem" },
  description: SITE.description,
  // The site is already dark; stop the Dark Reader extension from recolouring it.
  other: { "darkreader-lock": "true" },
  authors: [{ name: SITE.name, url: SITE.url }],
  openGraph: { title, description: SITE.description, url: SITE.url, siteName: SITE.name, type: "website" },
  twitter: { card: "summary_large_image", title, description: SITE.description },
};

export const viewport: Viewport = { themeColor: "#0a2620" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.name,
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "Clustox" },
  url: SITE.url,
  sameAs: [SITE.github, SITE.linkedin, SITE.fiverr],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      {/* Browser extensions often add attributes to body before React loads. */}
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <a href="#main" className="skip">Skip to content</a>
        <SmoothScroll />
        <Nav />
        {children}
      </body>
    </html>
  );
}
