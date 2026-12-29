// Single source of truth for all copy on the site — edit this file to personalise.

export const site = {
  name: "Abhirup",
  role: "software engineer",
  since: "August 2026",
  email: "abhirupdas9804@gmail.com",
  currentProject: { label: "Selected work", href: "#work" },
  socials: {
    github: "https://github.com/YoAbhirup",
    linkedin: "https://www.linkedin.com/in/abhirup-das-740651275/",
  },
};

// Spelled out in particles, in order, as you scroll the hero: the sphere morphs through each line, then into a rocket.
// Short lines read best; longer ones wrap.
export const heroLines = [
  `hi, i’m abhirup. i'm a ${site.role.toLowerCase()}.`,
  "i'm passionate about learning things and building stuff",
  "professionally i'm a full-stack engineer but i kind of like exploring everything.",
  "hit me up  if you're looking to collab or just wanna nerd out :)",
];

// In the order the sections appear on the page; the top bar relies on it to highlight the current one.
export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Background", href: "#resume" },
] as const;

// The highlighted button at the end of the top bar. Its section comes last on the page.
export const contactLink = { label: "Contact", href: "#contact" } as const;

export const talk = {
  title: "Want to talk?",
  invitation: "Got something to build together, or just want to nerd out? Write me a few lines.",
  placeholder: "What’s on your mind?",
  subject: "Hi from your website",
};

type Card = { caption: string; marker: string; tone: string; image?: string; video?: string };

export const message = {
  eyebrow: "About",
  // Words wrapped in *asterisks* render in the accent colour.
  statement: "I build across *web interfaces*, *desktop tools* and machine learning — from production apps to core algorithms.",
  closing: "From production interfaces to algorithms built from scratch.",
  // Each card shows a looping `video` (an .mp4/.webm, or a self-animating .svg, in public/videos/) or a still `image`.
  cards: [
    { caption: "Frontend", marker: "01", tone: "from-[#ff5a3c] to-[#3a1208]", video: "/videos/frontend-noor.mp4" },
    { caption: "Backend", marker: "02", tone: "from-[#2b3a55] to-[#0d121c]", video: "/videos/backend-live.mp4" },
    { caption: "Machine learning", marker: "03", tone: "from-[#5c6b73] to-[#14181b]", video: "/videos/machine-learning.mp4" },
    { caption: "3D interfaces", marker: "04", tone: "from-[#7a2e1f] to-[#120806]", video: "/videos/3d-shelf.mp4" },
    { caption: "Cloud & DevOps", marker: "05", tone: "from-[#1f4a5c] to-[#0a1418]", video: "/videos/cloud-deploy.mp4" },
    { caption: "Testing & CI", marker: "06", tone: "from-[#c2452b] to-[#2a0d06]", video: "/videos/testing-ci.mp4" },
    { caption: "CLI tools", marker: "07", tone: "from-[#4a2a5c] to-[#120a18]", video: "/videos/cli-vid2ascii.mp4" },
  ] as Card[],
};

export const work = {
  intro: [
    "Three projects you can play with:",
    "self-taught racing cars, safe deployments",
    "and a desktop AI assistant.",
  ],
  // The playable exhibit. The game itself is a separate project; its built script lives in public/outlap/.
  outlap: {
    invitation: "Race it",
    title: "Outlap",
    description: "Draw a race track and watch 100 cars that know nothing learn to drive it. Then race the best one. Beat it and you get to see inside its brain.",
    stack: ["TypeScript", "Neuroevolution", "Canvas", "No libraries"],
  },
  rollout: {
    invitation: "Break it",
    title: "rolling-deploy",
    description: "My deployment script updates 12 running servers without dropping a request. Try to get a bug past it. This is a simulation that follows the script's rules, slowed down so you can see each step.",
    stack: ["Node.js", "Load balancing", "Health checks", "Automatic rollback"],
  },
  supercursor: {
    invitation: "Let it drive",
    title: "Supercursor",
    description: "My desktop AI assistant can see your screen, point at things with its own cursor and use your apps. Here it can drive this page. No AI model runs in this demo, only simple commands, but it finds things by name and asks permission the way the real one does.",
    stack: ["Python", "Ollama", "Whisper", "Playwright"],
  },
};

export const resume = {
  experience: {
    company: "Schneider Electric",
    role: "Software Engineer",
    dates: "August 2026 – Present",
    location: "Bengaluru, India",
    timeZone: "Asia/Kolkata",
  },
};

/** Somewhere a skill was used. Links starting with # scroll to that part of the page; the rest open a new tab. */
export type Place = { label: string; href?: string };

const schneider: Place = { label: resume.experience.company };
const website: Place = { label: "This website" };
const outlap: Place = { label: work.outlap.title, href: "#outlap-title" };
const rollingDeploy: Place = { label: work.rollout.title, href: "#rollout-title" };
const supercursor: Place = { label: work.supercursor.title, href: "#driver-title" };
const vid2ascii: Place = { label: "vid-2-ascii", href: `${site.socials.github}/vid-2-ascii` };
const mlLibrary: Place = { label: "My machine learning library", href: `${site.socials.github}/Machine_Learning_Library_CPP` };
const sideProject: Place = { label: "A side project" };

// Only list a skill with somewhere it was used. The first one is selected to begin with.
export const skills: { name: string; usedIn: Place[] }[] = [
  { name: "TypeScript", usedIn: [schneider, outlap, website] },
  { name: "React", usedIn: [schneider, website] },
  { name: "Next.js", usedIn: [schneider, website] },
  { name: "Three.js", usedIn: [schneider, website] },
  { name: "Node.js", usedIn: [rollingDeploy] },
  { name: "Python", usedIn: [supercursor] },
  { name: "Go", usedIn: [vid2ascii] },
  { name: "C++", usedIn: [mlLibrary] },
  { name: "Docker", usedIn: [schneider] },
  { name: "PostgreSQL", usedIn: [schneider] },
  { name: "Redis", usedIn: [sideProject] },
  { name: "Azure Functions", usedIn: [schneider] },
  { name: "GitHub Actions", usedIn: [schneider, website] },
  { name: "Playwright", usedIn: [schneider, supercursor] },
  { name: "scikit-learn", usedIn: [mlLibrary] },
];
