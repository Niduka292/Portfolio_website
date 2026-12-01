// Structured, maintainable data model for the TaskBridge Deployment Architecture diagram.
// Edit nodes, edges, requestFlowSteps, or underDevelopment items here without touching rendering logic.

export const CANVAS_BOUNDS = {
  width: 1080,
  height: 760
};

export const ARCHITECTURE_GROUPS = [
  {
    id: "group-client",
    label: "CLIENT & EDGE FRONTEND",
    sublabel: "Browser + Vercel Hosting",
    x: 40,
    y: 24,
    width: 1000,
    height: 126,
    tone: "client"
  },
  {
    id: "group-ec2",
    label: "AWS EC2 · UBUNTU · DOCKER COMPOSE",
    sublabel: "Containerized Backend Infrastructure",
    x: 40,
    y: 184,
    width: 1000,
    height: 548,
    tone: "cloud"
  }
];

export const LAYER_BANDS = [
  { id: "band-proxy", label: "REVERSE PROXY & GATEWAY", x: 64, y: 234, width: 952, height: 120 },
  { id: "band-services", label: "BACKEND MICROSERVICES", x: 64, y: 382, width: 952, height: 144 },
  { id: "band-data", label: "DATA & MESSAGING LAYER", x: 64, y: 554, width: 952, height: 152 }
];

export const ARCHITECTURE_NODES = [
  // Layer 1 — Client / Frontend
  {
    id: "browser",
    label: "Users / Web Browser",
    subtitle: "HTTPS Client",
    layer: "Client / Frontend",
    tech: ["HTTPS", "Web Browser"],
    responsibility: "End-user interface for clients posting tasks, freelancers submitting bids, and checkout redirects.",
    deployment: "Public web clients accessing the Vercel-hosted Next.js frontend over HTTPS.",
    status: "Deployed",
    statusTone: "live",
    icon: "browser",
    x: 112,
    y: 66,
    width: 240,
    height: 64
  },
  {
    id: "nextjs",
    label: "Next.js Frontend",
    subtitle: "Hosted on Vercel",
    layer: "Client / Frontend",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    responsibility: "App Router web application providing authentication views, task browsing, bidding workflows, and payment initiation.",
    deployment: "Deployed on Vercel; communicates with the EC2 backend via HTTPS API requests.",
    status: "Deployed",
    statusTone: "live",
    icon: "nextjs",
    x: 560,
    y: 66,
    width: 268,
    height: 64
  },

  // Layer 2 — Cloud Infrastructure (Reverse Proxy)
  {
    id: "nginx",
    label: "Nginx Reverse Proxy",
    subtitle: "TLS Termination · DuckDNS",
    layer: "Cloud Infrastructure",
    tech: ["Nginx", "Let's Encrypt TLS", "DuckDNS", "Ubuntu EC2"],
    responsibility: "Terminates public HTTPS/TLS traffic on AWS EC2 and reverse-proxies API requests to Kong inside the Docker network.",
    deployment: "AWS EC2 (Ubuntu) with DuckDNS domain mapping and Let's Encrypt TLS certificate.",
    status: "Deployed",
    statusTone: "live",
    icon: "nginx",
    x: 112,
    y: 266,
    width: 280,
    height: 70
  },

  // Layer 3 — API Gateway
  {
    id: "kong",
    label: "Kong API Gateway",
    subtitle: "Routing · Auth · Rate Limiting",
    layer: "API Gateway",
    tech: ["Kong", "Rate Limiting", "JWT", "Docker"],
    responsibility: "Single backend entry point routing API traffic to the appropriate microservices while applying gateway-level rate limiting and CORS.",
    deployment: "Docker Compose container on AWS EC2 behind Nginx.",
    status: "Deployed",
    statusTone: "live",
    icon: "kong",
    x: 560,
    y: 266,
    width: 296,
    height: 70
  },

  // Layer 4 — Backend Microservices
  {
    id: "user-service",
    label: "User Service",
    subtitle: "Java · Spring Boot",
    layer: "Backend Microservices",
    tech: ["Java", "Spring Boot", "JWT", "Docker"],
    responsibility: "Handles user registration, login, signed JWT generation, authentication validation, and user profile operations.",
    deployment: "Docker Compose service container on AWS EC2.",
    status: "Deployed",
    statusTone: "live",
    icon: "spring",
    x: 94,
    y: 416,
    width: 264,
    height: 86
  },
  {
    id: "task-service",
    label: "Task Service",
    subtitle: "Java · Spring Boot",
    layer: "Backend Microservices",
    tech: ["Java", "Spring Boot", "Redis Pub", "Docker"],
    responsibility: "Manages freelance tasks, bid submissions, freelancer assignment, task lifecycle transitions, and publishes BID_ACCEPTED events.",
    deployment: "Docker Compose service container on AWS EC2.",
    status: "Deployed",
    statusTone: "live",
    icon: "spring",
    x: 408,
    y: 416,
    width: 264,
    height: 86
  },
  {
    id: "payment-service",
    label: "Payment Service",
    subtitle: "Java · Spring Boot",
    layer: "Backend Microservices",
    tech: ["Java", "Spring Boot", "PayHere", "Redis Sub"],
    responsibility: "Consumes BID_ACCEPTED events, manages escrow lifecycle (PENDING → HELD → RELEASED), and validates PayHere payment callbacks.",
    deployment: "Docker Compose service container on AWS EC2.",
    status: "Deployed",
    statusTone: "live",
    icon: "spring",
    x: 722,
    y: 416,
    width: 264,
    height: 86
  },

  // Layer 5 — Data and Infrastructure
  {
    id: "postgres-core",
    label: "PostgreSQL (Core DB)",
    subtitle: "User & Task Relational Storage",
    layer: "Data & Infrastructure",
    tech: ["PostgreSQL", "Docker Volume"],
    responsibility: "Persistent relational storage for user accounts, profiles, freelance tasks, and bids.",
    deployment: "Docker container on AWS EC2 with persistent named volume (Amazon RDS migration planned).",
    status: "Deployed",
    statusTone: "live",
    icon: "postgres",
    x: 94,
    y: 596,
    width: 276,
    height: 84
  },
  {
    id: "redis",
    label: "Redis",
    subtitle: "Event Bus & Caching",
    layer: "Data & Infrastructure",
    tech: ["Redis", "Pub/Sub", "Docker"],
    responsibility: "Decouples Task Service and Payment Service via asynchronous BID_ACCEPTED event messaging and supports caching.",
    deployment: "Docker container on AWS EC2 inside the Compose network.",
    status: "Deployed",
    statusTone: "live",
    icon: "redis",
    x: 418,
    y: 596,
    width: 244,
    height: 84
  },
  {
    id: "postgres-payment",
    label: "PostgreSQL (Payment DB)",
    subtitle: "Isolated Payment Storage",
    layer: "Data & Infrastructure",
    tech: ["PostgreSQL", "Docker Volume"],
    responsibility: "Dedicated relational database container (payment-postgres) isolating escrow and payment transaction records.",
    deployment: "Separate Docker container on AWS EC2 with persistent named volume.",
    status: "Deployed",
    statusTone: "live",
    icon: "postgres",
    x: 710,
    y: 596,
    width: 276,
    height: 84
  }
];

export const ARCHITECTURE_EDGES = [
  {
    id: "e-browser-nextjs",
    source: "browser",
    target: "nextjs",
    sourceSide: "right",
    targetSide: "left",
    label: "HTTPS",
    kind: "sync"
  },
  {
    id: "e-nextjs-nginx",
    source: "nextjs",
    target: "nginx",
    sourceSide: "bottom",
    targetSide: "top",
    label: "HTTPS API",
    kind: "sync"
  },
  {
    id: "e-nginx-kong",
    source: "nginx",
    target: "kong",
    sourceSide: "right",
    targetSide: "left",
    label: "Reverse Proxy",
    kind: "sync"
  },
  {
    id: "e-kong-user",
    source: "kong",
    target: "user-service",
    sourceSide: "bottom",
    targetSide: "top",
    label: "/users · Auth",
    kind: "sync"
  },
  {
    id: "e-kong-task",
    source: "kong",
    target: "task-service",
    sourceSide: "bottom",
    targetSide: "top",
    label: "/tasks · Bids",
    kind: "sync"
  },
  {
    id: "e-kong-payment",
    source: "kong",
    target: "payment-service",
    sourceSide: "bottom",
    targetSide: "top",
    label: "/payments",
    kind: "sync"
  },
  {
    id: "e-user-pgcore",
    source: "user-service",
    target: "postgres-core",
    sourceSide: "bottom",
    targetSide: "top",
    label: "SQL",
    kind: "data"
  },
  {
    id: "e-task-pgcore",
    source: "task-service",
    target: "postgres-core",
    sourceSide: "bottom",
    targetSide: "top",
    label: "SQL",
    kind: "data"
  },
  {
    id: "e-task-redis",
    source: "task-service",
    target: "redis",
    sourceSide: "bottom",
    targetSide: "top",
    label: "Pub: BID_ACCEPTED",
    kind: "event"
  },
  {
    id: "e-redis-payment",
    source: "redis",
    target: "payment-service",
    sourceSide: "top",
    targetSide: "bottom",
    label: "Sub: BID_ACCEPTED",
    kind: "event"
  },
  {
    id: "e-payment-pgpay",
    source: "payment-service",
    target: "postgres-payment",
    sourceSide: "bottom",
    targetSide: "top",
    label: "SQL",
    kind: "data"
  }
];

export const REQUEST_FLOW_STEPS = [
  {
    edgeId: "e-browser-nextjs",
    nodeId: "browser",
    title: "1. Client Interaction",
    detail: "User triggers an action (e.g. accepting a bid) in the browser over HTTPS."
  },
  {
    edgeId: "e-nextjs-nginx",
    nodeId: "nextjs",
    title: "2. Vercel Frontend → AWS EC2",
    detail: "Next.js sends an authenticated HTTPS API request to the EC2 DuckDNS endpoint."
  },
  {
    edgeId: "e-nginx-kong",
    nodeId: "nginx",
    title: "3. TLS Termination & Proxy",
    detail: "Nginx terminates TLS via Let's Encrypt and forwards the request to Kong."
  },
  {
    edgeId: "e-kong-task",
    nodeId: "kong",
    title: "4. Gateway Routing & Rate Limit",
    detail: "Kong enforces gateway policies and routes the request to the Task Service."
  },
  {
    edgeId: "e-task-pgcore",
    nodeId: "task-service",
    title: "5. Task Persistence",
    detail: "Task Service updates task assignment in PostgreSQL (Core DB)."
  },
  {
    edgeId: "e-task-redis",
    nodeId: "redis",
    title: "6. Async Event Published",
    detail: "Task Service publishes a BID_ACCEPTED event through Redis."
  },
  {
    edgeId: "e-redis-payment",
    nodeId: "payment-service",
    title: "7. Event Consumed by Payment",
    detail: "Payment Service consumes BID_ACCEPTED without synchronous coupling."
  },
  {
    edgeId: "e-payment-pgpay",
    nodeId: "postgres-payment",
    title: "8. Escrow Initialized",
    detail: "Payment Service stores the PENDING escrow record in PostgreSQL (Payment DB)."
  }
];

export const UNDER_DEVELOPMENT_ITEMS = [
  {
    id: "notification-service",
    label: "Notification Service",
    subtitle: "Node.js",
    layer: "Under Development",
    tech: ["Node.js"],
    responsibility: "Dedicated service planned for delivering asynchronous email and platform notifications for marketplace events.",
    deployment: "Not yet deployed in the core production workflow.",
    status: "In Development",
    statusTone: "dev",
    icon: "node"
  },
  {
    id: "review-system",
    label: "Review System",
    subtitle: "Ratings & Feedback",
    layer: "Under Development",
    tech: ["Planned Module"],
    responsibility: "Post-completion ratings and review functionality between clients and freelancers.",
    deployment: "Not yet deployed in production.",
    status: "In Progress",
    statusTone: "progress",
    icon: "review"
  }
];
