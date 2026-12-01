const projectsData = [
  // Volunteered Builds
  {
    title: "Beauty Of Cloud 2.0",
    org: "Organized by IEEE CS Chapter at USJ",
    description: "Official web platform for Sri Lanka's premier student-led inter-university cloud ideathon. Built to manage participant registrations, competition phases, interactive event timelines, and speaker showcases.",
    img: "./assets/beauty-of-cloud.webp",
    link: "https://www.beautyofcloud.com/",
    isExternal: true,
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    category: "volunteer",
    highlight: "Delegate registration portal, interactive event agenda & keynote speaker showcase."
  },
  {
    title: "J'puraXtreme 3.0",
    org: "Organized by IEEE CS Chapter at USJ",
    description: "Official web platform for the prestigious 24-hour competitive programming marathon. Beyond the public event site, engineered a dedicated custom platform to host the hackathon competition with real-time proctoring features.",
    img: "./assets/japura-xtreme.webp",
    link: "https://www.japuraxtreme.lk/",
    isExternal: true,
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    category: "volunteer",
    highlight: "Custom hackathon hosting platform with automated violation detection & editor paste prevention."
  },
  {
    title: "SathsaraDahana 2026",
    org: "Students' Union, Faculty of Applied Sciences, USJ",
    description: "Interactive web experience designed and developed for the annual flagship cultural extravaganza. Created to engage the university community with dynamic media, live updates, and gamified features.",
    img: "./assets/sathsara-dahana.jpg",
    link: "https://www.sathsaradahana.live/",
    backupLink: "https://sathsara-dahana-web.vercel.app/",
    isExternal: true,
    tech: ["Next.js", "React", "Tailwind CSS", "Vercel"],
    category: "volunteer",
    highlight: "Real-time audition results release, interactive 15-puzzle minigame & timeportal interface for event flow."
  },

  // Personal & Academic Projects
  {
    title: "SupplyPulse",
    description: "AI-powered supply chain risk intelligence platform that scans news, legal filings, and financial signals to compute real-time supplier health scores.",
    img: "./assets/supplypulse.webp",
    link: "/projects/supplypulse.html",
    liveLink: "https://supplypulse.online/",
    github: "https://github.com/NexalyzeCC/SupplyPulse",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "AI Agents", "PostgreSQL"],
    category: "personal"
  },
  {
    title: "Hivebliss",
    description: "An e-commerce platform for a honey & herbal plant shop with order tracking and admin dashboards.",
    img: "./assets/hivebliss.png",
    link: "/projects/hivebliss.html",
    liveLink: "https://www.hivebliss.lk/",
    tech: ["MongoDB", "Express", "React", "Node.js", "Cloudinary"],
    category: "personal"
  },
  {
    title: "TaskBridge",
    description: "Microservices-based freelance task marketplace built with Spring Boot, Next.js, Docker, Kubernetes, Kong, Redis and Jenkins.",
    img: "./assets/taskbridge.png",
    link: "/projects/taskbridge.html",
    liveLink: "https://task-bridge-one.vercel.app/",
    architectureLink: "/projects/taskbridge.html#deployment-architecture",
    tech: ["Spring Boot", "Next.js", "Docker", "Kubernetes", "AWS", "Redis", "Jenkins"],
    category: "personal"
  },
  {
    title: "MailForge",
    description: "A modern email client that integrates functionalities like AI summarization and powerful full-text search.",
    img: "./assets/email-application.png",
    link: "/projects/email-application.html",
    liveLink: "https://email-service-frontend-rho.vercel.app/",
    tech: ["React", "Spring Boot", "PostgreSQL", "Gemini API", "JWT"],
    category: "personal"
  },
  {
    title: "Online Food Ordering System",
    description: "A simplified Online Food Ordering System designed using Java as an assignment.",
    img: "./assets/online-food-ordering.png",
    link: "/projects/online-food-ordering.html",
    tech: ["Java", "Data Structures"],
    category: "personal"
  },
  {
    title: "Wine Analysis",
    description: "Data analysing and visualization project built using Python, NLP and Dash.",
    img: "./assets/wine-analytics.png",
    link: "/projects/wine-analysis.html",
    tech: ["Python", "Pandas", "NumPy", "NLP", "Dash"],
    category: "personal"
  }
];

export default projectsData;
