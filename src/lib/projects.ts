export const KINDS = ["Platforms", "AI tools", "Storefronts", "Websites", "Mobile", "Games"] as const;
export type Kind = (typeof KINDS)[number];

export type Project = {
  slug: string;
  name: string;
  kind: Kind;
  year: number;
  summary: string;
  stack: string[];
  /** Number of screenshots in /public/work, named `${slug}-1.webp` onwards. */
  shots: number;
  /** Leave out when the repository should not be linked. */
  repo?: string;
  site?: string;
};

export type CaseStudy = {
  slug: string;
  lede: string;
  does: string[];
  built: { title: string; body: string }[];
  /** Panel colours, taken from the product’s own interface. */
  tone: { bg: string; ink: string; mark: string };
  modules?: string[];
};

const gh = (name: string) => `https://github.com/MBN4/${name}`;

export const PROJECTS: Project[] = [
  { slug: "constellation", name: "Helix", kind: "AI tools", year: 2026, shots: 3, repo: gh("Constellation"),
    summary: "A local workspace that keeps one conversation going across many AI models, and moves it to another model when one hits its limit.",
    stack: ["TypeScript", "React", "Express", "SQLite", "Zustand"] },
  { slug: "hrm", name: "HRM", kind: "Platforms", year: 2026, shots: 0, repo: gh("HRM"),
    summary: "Multi-tenant HR software: one codebase that runs as hosted SaaS or on a customer’s own servers.",
    stack: ["TypeScript", "NestJS", "Next.js", "PostgreSQL", "Prisma", "Redis", "Docker"] },
  { slug: "clipforge", name: "Clipforge", kind: "AI tools", year: 2026, shots: 3, repo: gh("clipforge"),
    summary: "Turns a long video into captioned vertical shorts, then lets you edit each one in the browser.",
    stack: ["TypeScript", "Next.js", "Python", "FFmpeg", "Whisper", "Claude API"] },
  // Repository not linked: it contains exported shop records.
  { slug: "pharmacy", name: "Naveed Pharmacy", kind: "Platforms", year: 2026, shots: 3,
    summary: "Counter sales, batch stock, prescriptions and accounts for a pharmacy in Lahore. It keeps selling when the internet drops.",
    stack: ["TypeScript", "React", "Express", "SQLite"] },
  { slug: "madina-collar", name: "Madina Collar", kind: "Platforms", year: 2026, shots: 1, repo: gh("madina-collar"), site: "https://almadina.site",
    summary: "Fabric ordering for a wholesale business: a phone app, a web app and a staff panel on one API.",
    stack: ["React Native", "Next.js", "React", "Express", "PostgreSQL", "Sequelize", "Zustand"] },
  { slug: "circle", name: "Circle", kind: "AI tools", year: 2026, shots: 3, repo: gh("circle-the-ai-universe"), site: "https://circle-the-ai-universe.vercel.app",
    summary: "A directory of AI tools with side-by-side comparison, a cost calculator and a matchmaker that shortlists for you.",
    stack: ["TypeScript", "Next.js", "Tailwind CSS", "Framer Motion"] },
  { slug: "jev-seo", name: "Jev SEO", kind: "Platforms", year: 2026, shots: 1, repo: gh("jev-seo-dashboard"),
    summary: "A dashboard over a command-line SEO auditor: start audits, watch live progress, and track fixes.",
    stack: ["TypeScript", "Next.js", "Python", "Tailwind CSS"] },
  { slug: "biznes", name: "Biznes", kind: "Platforms", year: 2026, shots: 0, repo: gh("help"),
    summary: "A Lahore food guide with search by dish or area, reviews, and tools for owners and moderators.",
    stack: ["TypeScript", "Next.js", "PostgreSQL", "Prisma", "Docker"] },
  { slug: "trading-bot", name: "Trading agent", kind: "AI tools", year: 2026, shots: 0, repo: gh("trading-bot"),
    summary: "Strategy research and paper trading in Python, with risk limits and no live orders.",
    stack: ["Python"] },
  { slug: "reelora", name: "Reelora", kind: "Platforms", year: 2026, shots: 1, repo: gh("Reelora"),
    summary: "A multi-track video editor in the browser with keyframes, masks, captions and FFmpeg export.",
    stack: ["JavaScript", "Python", "FFmpeg", "Docker"] },
  { slug: "mcq-study-room", name: "MCQ Study Room", kind: "Websites", year: 2026, shots: 1, repo: gh("mcq-study-room"),
    summary: "620 exam questions with study guides, instant feedback and an explanation for every answer.",
    stack: ["JavaScript", "React", "Framer Motion"] },
  { slug: "a-one", name: "A-One", kind: "Storefronts", year: 2026, shots: 0, repo: gh("A-One"),
    summary: "A skincare store with its own admin: catalogue, CSV import, orders and cash-on-delivery checkout.",
    stack: ["TypeScript", "Next.js", "PostgreSQL", "Prisma", "Redis", "Docker"] },
  { slug: "sultan-dates", name: "Sultan Dates", kind: "Storefronts", year: 2026, shots: 2, repo: gh("Sultan-Dates"),
    summary: "A storefront for premium dates, with weight options, a saved cart and a multi-step checkout.",
    stack: ["TypeScript", "Next.js", "Framer Motion"] },
  { slug: "urban-village", name: "Urban Village", kind: "Storefronts", year: 2026, shots: 2, repo: gh("Urban-Village"),
    summary: "An organic food shop selling ghee, pickles and honey, with bundles, gifts and farm stories.",
    stack: ["TypeScript", "Next.js", "Framer Motion"] },
  { slug: "skinsoins", name: "Skins Oins", kind: "Storefronts", year: 2026, shots: 2, repo: gh("skinsOins"),
    summary: "A calm skincare storefront organised by category, with a product carousel and cart.",
    stack: ["TypeScript", "Next.js", "Framer Motion"] },
  { slug: "village-harvest", name: "Nutora", kind: "Storefronts", year: 2026, shots: 0, repo: gh("village-harvest"),
    summary: "A grocery store with coupons, reviews and an admin that edits the homepage itself.",
    stack: ["TypeScript", "Next.js", "Prisma", "SQLite", "Tailwind CSS"] },
  { slug: "nexbyte", name: "Nexbyte", kind: "Websites", year: 2026, shots: 1, repo: gh("NexByte"),
    summary: "A company site for an IT services firm, with solution pages and an interactive map.",
    stack: ["TypeScript", "Next.js", "Tailwind CSS", "Framer Motion"] },
  { slug: "medical-billing", name: "MediDent", kind: "Websites", year: 2026, shots: 1, repo: gh("medical-billing-web"),
    summary: "A medical billing company’s site covering services, specialties and locations.",
    stack: ["TypeScript", "Next.js", "Framer Motion"] },
  { slug: "toptrending", name: "TopTrending", kind: "Websites", year: 2026, shots: 1, repo: gh("TopTrending"),
    summary: "A corporate site for a software company, with service pages, a gallery and a blog.",
    stack: ["TypeScript", "Next.js", "Framer Motion"] },
  { slug: "new-home", name: "Stitched", kind: "Websites", year: 2026, shots: 1, repo: gh("new-home"),
    summary: "A landing page experiment with stacking cards and 3D scenes.",
    stack: ["TypeScript", "React", "Three.js", "Framer Motion"] },
  { slug: "startup-portfolio", name: "Startup Portfolio", kind: "Websites", year: 2026, shots: 1, repo: gh("StartUp-Portfolio"),
    summary: "An animated site for a software studio, with a page for each project.",
    stack: ["TypeScript", "Next.js", "Three.js", "GSAP", "Framer Motion"] },
  // Repository not linked: it contains committed environment settings.
  { slug: "kitchens", name: "Kitchens", kind: "Mobile", year: 2026, shots: 0,
    summary: "A home-chef marketplace app with separate customer, chef and admin sides.",
    stack: ["React Native", "Express", "MongoDB", "Zustand"] },
  { slug: "chaos-chess", name: "Chaos Chess", kind: "Games", year: 2026, shots: 0, repo: gh("chaos-chess"),
    summary: "Android chess with an AI opponent and eight extra modes full of mutations, dragons and board events.",
    stack: ["Kotlin"] },
  { slug: "arrow-escape", name: "Arrow Escape", kind: "Games", year: 2026, shots: 0, repo: gh("Arrow-Escape"),
    summary: "An Android logic puzzle: tap the arrows that have a clear way out until the board is empty.",
    stack: ["Kotlin"] },
  { slug: "ai-business-analyst", name: "AI Business Analyst", kind: "AI tools", year: 2025, shots: 1, repo: gh("Ai-Business-Analyst"),
    summary: "A chat agent that interviews you about an idea and writes up the requirements.",
    stack: ["JavaScript", "Next.js", "OpenAI API", "Gemini API", "Firebase"] },
  { slug: "reelbite", name: "ReelBite", kind: "Platforms", year: 2025, shots: 0, repo: gh("ReelBite"),
    summary: "A short-video feed for food, with separate accounts for the restaurants posting dishes.",
    stack: ["JavaScript", "React", "Express", "MongoDB"] },
  { slug: "greenwave-music", name: "GreenWave", kind: "Mobile", year: 2025, shots: 0, repo: gh("greenwave-music"),
    summary: "A music player app with waveforms, a mini player and local file import.",
    stack: ["TypeScript", "React Native"] },
  // Repository not linked: it contains a hard-coded API key.
  { slug: "cost-calculator", name: "Cost Calculator", kind: "Websites", year: 2025, shots: 1,
    summary: "Answers “what would my app cost?” step by step, then emails the estimate as a PDF.",
    stack: ["JavaScript", "Next.js"] },
  { slug: "device-tracker", name: "Device Tracker", kind: "Websites", year: 2025, shots: 0, repo: gh("Device-Tracker"),
    summary: "Shows connected devices moving on a shared map in real time.",
    stack: ["JavaScript", "Express", "Socket.IO"] },
  { slug: "rocket-booster", name: "Rocket Booster", kind: "Games", year: 2024, shots: 0, repo: gh("Rocket-Booster"),
    summary: "Fly a rocket between pads without touching anything on the way.", stack: ["Unity", "C#"] },
  { slug: "cube-runner", name: "Cube Runner", kind: "Games", year: 2024, shots: 0, repo: gh("Cube-Runner"),
    summary: "An endless-style dodger: steer a cube to the finish line.", stack: ["Unity", "C#"] },
  { slug: "flappybird", name: "Flappy Bird", kind: "Games", year: 2024, shots: 0, repo: gh("FlappyBird"),
    summary: "The classic, rebuilt to learn spawning, collisions and scoring.", stack: ["Unity", "C#"] },
  { slug: "obstacle-avoiding", name: "Obstacle Course", kind: "Games", year: 2024, shots: 0, repo: gh("obstacle-avoiding"),
    summary: "Spinners and falling blocks that count every bump.", stack: ["Unity", "C#"] },
  { slug: "guess-the-number", name: "Guess the Number", kind: "Games", year: 2024, shots: 0, repo: gh("Guess-The-Number"),
    summary: "A first Unity project: a number game with one script.", stack: ["Unity", "C#"] },
  // Screenshot hidden until the "experinces" typo in it is fixed; then set shots back to 1.
  { slug: "design", name: "Studio page", kind: "Websites", year: 2023, shots: 0, repo: gh("Design"),
    summary: "A studio homepage in plain HTML, CSS and JavaScript.", stack: ["JavaScript"] },
];

export const CASES: CaseStudy[] = [
  {
    slug: "constellation",
    lede: "Free AI access is split across a dozen providers, each with its own limits and reset times. Helix treats them as one pool and keeps a single thread as you move between them.",
    does: [
      "Carries the whole conversation, images and tool output included, when you switch models.",
      "Reads the real reset time from a provider’s error and shows a countdown for that model.",
      "Hands the thread to the best model that still has quota.",
      "Compares models side by side, builds small apps and runs local agents.",
    ],
    built: [
      { title: "Provider-neutral transcript", body: "Messages are stored on the server in one format, so no model owns the thread." },
      { title: "Search with no database to run", body: "A SQLite full-text index rebuilds itself from a plain JSON state file." },
      { title: "Useful before setup", body: "With no API keys it still runs and streams its own setup guide." },
    ],
    tone: { bg: "#F3CFAF", ink: "#2B1507", mark: "#8A4316" },
  },
  {
    slug: "hrm",
    lede: "HR differs in every country: payroll, holidays, statutory fields. HRM handles that with versioned country packs and tenant overrides, so no customer ever needs a forked codebase.",
    does: [
      "Covers hiring, attendance, leave, payroll, performance and offboarding in one portal.",
      "Runs as hosted multi-tenant software or on a customer’s own servers under a licence.",
      "Gives the vendor a separate console, and staff a kiosk for clocking in.",
    ],
    built: [
      { title: "Tenant isolation in the database", body: "Row-level security backs up role checks, encryption and audit logs, so no layer is trusted alone." },
      { title: "Country packs", body: "A rules engine resolves country defaults first, then each tenant’s overrides." },
      { title: "One monorepo", body: "A NestJS API, two Next.js apps, a mobile app and a shared Prisma schema of 153 models." },
    ],
    tone: { bg: "#D5DBF8", ink: "#171C47", mark: "#3B46C4" },
    modules: ["Analytics", "Announcements", "Approvals", "Assets", "Attendance", "Benefits", "Billing", "Branding", "Country packs", "E-signature", "Engagement", "Expenses", "Helpdesk", "Kiosks", "Learning", "Leave", "Legal entities", "Notifications", "Onboarding", "Org chart", "Payroll", "Performance", "Privacy", "Recognition", "Recruitment", "Scheduling", "Statutory reports", "Surveys", "Workflow", "Working hours"],
  },
  {
    slug: "clipforge",
    lede: "Paste a link or drop in a file. Clipforge transcribes it, scores the best moments, reframes them to vertical and burns in word-by-word captions.",
    does: [
      "Works from YouTube, Instagram, TikTok and Facebook links, or uploads.",
      "Opens every clip in an editor: trim, reframe, captions, overlays, filters and music.",
      "Processes many videos at once with live progress, and splits very long ones into parts.",
    ],
    built: [
      { title: "Transcription on a normal computer", body: "faster-whisper gives word-level timing without a graphics card." },
      { title: "A shared scheduler", body: "Downloads, transcription and renders borrow slots from common pools, so jobs queue instead of slowing each other down." },
      { title: "One-pass export", body: "Every edit is combined into a single FFmpeg render." },
    ],
    tone: { bg: "#FF6A2B", ink: "#1F0A00", mark: "#1F0A00" },
  },
  {
    slug: "pharmacy",
    lede: "A pharmacy counter can’t wait for the internet or sell an expired strip. This system runs the shop from first scan to day-end cash.",
    does: [
      "Sells by pack or single tablet, scanning barcodes with a camera or USB reader.",
      "Picks the batch that expires first and blocks expired stock.",
      "Reads supplier invoices from a photo and asks before adding stock.",
      "Includes a drug dictionary and an assistant that marks verified facts apart from suggestions.",
    ],
    built: [
      { title: "Offline first", body: "Sales queue on the device and sync when the connection returns." },
      { title: "Database in one file", body: "Embedded SQLite in WAL mode, with live snapshots for backup." },
      { title: "Real shop hardware", body: "Thermal receipts, barcode label sheets and printer controls." },
    ],
    tone: { bg: "#CFEA6B", ink: "#0B2E22", mark: "#0B5A3F" },
  },
  {
    slug: "madina-collar",
    lede: "Fabric orders used by customers and staff every day: browse qualities, pick a style, and the price matrix does the rest.",
    does: [
      "Lets customers order from a phone app or the web and follow each order.",
      "Gives staff a panel for catalogue, pricing, stock and fulfilment.",
      "Signs people in with one-time codes.",
    ],
    built: [
      { title: "One API, three clients", body: "Express and PostgreSQL serve React Native, Next.js and the admin panel alike." },
      { title: "Sessions that can be revoked", body: "Signed tokens are checked against a blacklist after logout." },
      { title: "Self-hosted", body: "Runs on a VPS behind Nginx, with PM2 and SSL across three subdomains." },
    ],
    tone: { bg: "#FFD83D", ink: "#241A00", mark: "#241A00" },
  },
  {
    slug: "circle",
    lede: "There are too many AI tools to try. Circle asks what you do and what matters to you, then gives you a shortlist.",
    does: [
      "Filters 100+ tools by role, goal and pricing.",
      "Compares any two side by side.",
      "Adds up what a set of tools costs, and shares it as a stack.",
    ],
    built: [
      { title: "Recommendations without a server", body: "The matchmaker runs entirely over a typed catalogue in the browser." },
      { title: "Eleven routes, one data model", body: "Directory, workflows, compare, calculator and stack all read the same source." },
    ],
    tone: { bg: "#9FCBFF", ink: "#06254A", mark: "#0B4A92" },
  },
];

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);
export const getCase = (slug: string) => CASES.find((c) => c.slug === slug);
export const shot = (slug: string, n = 1) => `/work/${slug}-${n}.webp`;

/** Tools ordered by how many projects use them. */
export const TOOLS = Object.entries(
  PROJECTS.reduce<Record<string, Project[]>>((acc, p) => {
    for (const t of p.stack) (acc[t] ??= []).push(p);
    return acc;
  }, {}),
)
  .map(([name, projects]) => ({ name, projects }))
  .sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name));

/** Screenshots that orbit the portrait, in order. */
export const RING = ["constellation-1", "sultan-dates-1", "clipforge-1", "madina-collar-1", "circle-1", "skinsoins-1", "reelora-1", "pharmacy-1", "nexbyte-1", "urban-village-1", "clipforge-2", "medical-billing-1", "mcq-study-room-1", "new-home-1"];
