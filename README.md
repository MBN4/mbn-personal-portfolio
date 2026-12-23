# Bilal Nadeem's portfolio

Next.js 16 (App Router), React 19, TypeScript, Three.js, Framer Motion, Matter.js and Lenis. Styles are plain CSS in `src/app/globals.css`.

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Editing content

| To change | Edit |
| --- | --- |
| Projects, case studies, hero ring | `src/lib/projects.ts` |
| Links, contact email, journey | `src/lib/site.ts` |
| Research section text | `src/components/Research.tsx` (the 3D scene is `src/lib/research.ts`) |
| Introduction text | `src/components/Intro.tsx` |
| Colours, type, layout | `src/app/globals.css` |

**Add a project:** add an entry to `PROJECTS`. Put 1440×900 screenshots in `public/work` as `<slug>-1.webp`, `<slug>-2.webp`, and set `shots` to how many there are. Counts, filters and the tools section update themselves.

**Add a case study:** add an entry with the same slug to `CASES`. It gets a panel on the home page and its own page at `/work/<slug>`.

**Put it in the hero ring:** add a 720×450 copy to `public/ring` and its name to `RING`.

**Replace the CV:** put the new PDF at `public/Bilal-Nadeem-CV.pdf`, an image of its first page at `public/images/cv-page-2.webp` (use a new file name and change it in `src/components/Resume.tsx`), and update `RESUME` in `src/lib/site.ts`.

**Change the "What are we building?" blocks:** edit `THINGS` and `EXTRAS` in `src/components/Playground.tsx`.

**Change the email address:** set `SITE.email`.

## Notes

- Screenshots come from running each project locally, or from its repository. None are mock-ups.
- `year` is when the repository was last updated.
- Projects without a `repo` link have a comment explaining why.
- The nav has a pause button for motion. It starts paused when the visitor's system asks for reduced motion.
- The loader plays on every fresh load or reload of the home page, which then starts at the top. It is skipped for links to a section, the back button and reduced motion.
- If you replace an image, give it a new file name so browsers do not keep showing the old one.
- `bilal-nadeem-portrait.webp` has the top of the hair extended from the photo’s own texture, because the source photo is cropped there.
- Without WebGL, the hero shows a still portrait.
