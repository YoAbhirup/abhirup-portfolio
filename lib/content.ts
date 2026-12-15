// Single source of truth for all copy on the site — edit this file to personalise.

export const site = {
  name: "abhirup",
  role: "frontend engineer",
  since: "20XX",
  email: "hello@example.com",
  currentProject: { label: "Current project", href: "#work" },
  socials: {
    github: "https://github.com/",
    linkedin: "https://www.linkedin.com/",
  },
};

// Spelled out in particles, in order, as you scroll the hero: the sphere morphs through each line, then into a rocket.
// Short lines read best; longer ones wrap.
export const heroLines = [
  `hi, i’m ${site.name}.`,
  `a ${site.role.toLowerCase()}.`,
  "i build interfaces that feel fast.",
  "always shipping.",
];

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Lab", href: "#lab" },
  { label: "About", href: "#about" },
] as const;

export const message = {
  eyebrow: "Message from me",
  // Words wrapped in *asterisks* render in the accent colour.
  statement:
    "I build interfaces that feel *fast*, look *sharp* and ship on time — pushing the web until it *performs*.",
  quote: {
    text: "Every pixel is a lap. Every release is a race.",
    attribution: "— Abhirup",
  },
  cards: [
    { caption: "Place", year: "2025", tone: "from-[#ff5a3c] to-[#3a1208]" },
    { caption: "Event", year: "2024", tone: "from-[#2b3a55] to-[#0d121c]" },
    { caption: "Place", year: "2023", tone: "from-[#5c6b73] to-[#14181b]" },
    { caption: "Place", year: "2022", tone: "from-[#7a2e1f] to-[#120806]" },
  ],
};

export const work = {
  intro: [
    "A selection of products, experiments and",
    "interfaces I've designed and engineered —",
    "from first sketch to production.",
  ],
  projects: [
    { title: "Project", year: "2025" },
    { title: "Project", year: "2025" },
    { title: "Project", year: "2024" },
    { title: "Project", year: "2024" },
    { title: "Project", year: "2023" },
    { title: "Project", year: "2022" },
  ],
};

export const tools = [
  "React",
  "Next.js",
  "TypeScript",
  "Three.js",
  "GSAP",
  "Tailwind CSS",
  "Node.js",
  "WebGL",
  "Figma",
];
