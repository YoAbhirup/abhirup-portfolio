// Single source of truth for all copy on the site — edit this file to personalise.

export const site = {
  name: "Abhirup Das",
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
  "hi, i’m Abhirup.",
  `a ${site.role.toLowerCase()}.`,
  "web, desktop, machine learning.",
  "building useful tools.",
];

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Background", href: "#resume" },
  { label: "Lab", href: "#lab" },
  { label: "About", href: "#about" },
] as const;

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
    highlights: [
      "Built features for BuswayFAST 2.0, a plugin-based web app for designing electrical busway systems in 3D, using React 19, TypeScript, Redux Toolkit and Three.js.",
      "Worked on LayoutFAST and its configurator library LayoutFAST Core, helping move it from Vite to Next.js 16 with Auth0 sign-in.",
      "Set up CI/CD with GitHub Actions deploying to Azure App Service, and added Vitest and Playwright tests, Dependabot and SonarQube checks.",
    ],
  },
};

export const skillGroups = [
  { category: "Languages", items: ["TypeScript", "JavaScript", "Python", "C++17", "Go", "SQL", "Bash"] },
  { category: "Frontend", items: ["React", "Next.js", "Redux Toolkit", "Material UI", "Tailwind CSS", "Three.js"] },
  { category: "Backend & Cloud", items: ["Azure Functions", "Cosmos DB", "PostgreSQL (Drizzle ORM)", "Redis", "Auth0"] },
  { category: "DevOps", items: ["Docker", "GitHub Actions", "Azure Pipelines", "Git", "SonarQube"] },
  { category: "Build & Testing", items: ["Vite", "Webpack", "Vitest", "Jest", "ESLint"] },
  { category: "ML & Data", items: ["NumPy", "pandas", "scikit-learn", "OpenCV", "Jupyter", "Ollama"] },
];

export const tools = skillGroups.flatMap((group) => group.items);
