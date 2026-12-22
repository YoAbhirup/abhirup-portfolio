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

export const message = {
  eyebrow: "About",
  // Words wrapped in *asterisks* render in the accent colour.
  statement: "I build across *web interfaces*, *desktop tools* and machine learning — from production apps to core algorithms.",
  closing: "From production interfaces to algorithms built from scratch.",
  // Stock photos from Unsplash (free under the Unsplash License), cropped to 3:2 in public/about/ — replace with your own artwork.
  // Set `video` instead of `image` to loop a clip in the card: an .mp4/.webm, or a self-animating .svg (public/videos/).
  cards: [
    { caption: "Frontend", marker: "01", tone: "from-[#ff5a3c] to-[#3a1208]", video: "/videos/frontend-noor.mp4" },
    { caption: "Backend", marker: "02", tone: "from-[#2b3a55] to-[#0d121c]", video: "/videos/backend-live.mp4" },
    { caption: "Machine learning", marker: "03", tone: "from-[#5c6b73] to-[#14181b]", video: "/videos/machine-learning.mp4" },
    { caption: "3D interfaces", marker: "04", tone: "from-[#7a2e1f] to-[#120806]", video: "/videos/3d-shelf.mp4" },
    { caption: "Cloud & DevOps", marker: "05", tone: "from-[#1f4a5c] to-[#0a1418]", video: "/videos/cloud-deploy.mp4" },
    { caption: "Testing & CI", marker: "06", tone: "from-[#c2452b] to-[#2a0d06]", video: "/videos/testing-ci.mp4" },
    { caption: "CLI tools", marker: "07", tone: "from-[#4a2a5c] to-[#120a18]", image: "/about/cli-tools.jpg" },
  ],
};

export const work = {
  intro: [
    "Three projects spanning desktop AI,",
    "from-scratch machine learning and",
    "terminal video tooling.",
  ],
  projects: [
    {
      title: "Supercursor",
      description: "A screen-aware desktop AI assistant with voice input, spoken replies, long-term memory and user-approved actions across files, browsers and desktop apps.",
      stack: ["Python", "Ollama", "Whisper", "Playwright"],
    },
    {
      title: "mlcpp",
      description: "A from-scratch C++ machine learning library, trained and tested on MNIST, with results checked against NumPy and scikit-learn.",
      stack: ["C++17", "CMake", "Catch2"],
    },
    {
      title: "vid2ascii",
      description: "A Go command-line video player that extracts frames with ffmpeg, converts them to ASCII art and plays them in the terminal.",
      stack: ["Go", "ffmpeg"],
    },
  ],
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
  education: [
    {
      qualification: "B.Tech, Electronics and Communication",
      institution: "Vellore Institute of Technology, Vellore",
      dates: "September 2022 – August 2026",
      result: "CGPA 9.07",
    },
    {
      qualification: "HSC, Class XII",
      institution: "Delhi Public School, Harni (CBSE)",
      dates: "March 2022",
      result: "90.8%",
    },
    {
      qualification: "SSC, Class X",
      institution: "Delhi Public School, Harni (CBSE)",
      dates: "March 2020",
      result: "95.2%",
    },
  ],
  courses: [
    {
      name: "Machine Learning Specialization",
      provider: "DeepLearning.AI & Stanford (Coursera)",
      topics: "Supervised learning, regression, classification, neural networks and decision trees.",
    },
    {
      name: "Generative AI & RAG Applications",
      provider: "IBM (Coursera)",
      topics: "Building GenAI apps with LLMs, LangChain and Retrieval-Augmented Generation pipelines.",
    },
  ],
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
