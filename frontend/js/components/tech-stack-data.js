export const techCategories = [
  {
    name: "Languages",
    description: "Core programming languages for systems, full-stack & analytical development",
    icon: "code",
    accent: "blue",
    span: 3,
    pillCols: 3
  },
  {
    name: "Databases",
    description: "Relational modeling, NoSQL storage & managed database platforms",
    icon: "database",
    accent: "violet",
    span: 3,
    pillCols: 3
  },
  {
    name: "Frontend",
    description: "Responsive web experiences & modern component-driven interfaces",
    icon: "frontend",
    accent: "amber",
    span: 2,
    pillCols: 2
  },
  {
    name: "Backend & Services",
    description: "RESTful microservices, business logic & scalable server architecture",
    icon: "backend",
    accent: "indigo",
    span: 2,
    pillCols: 2
  },
  {
    name: "Machine Learning & AI",
    description: "Predictive modeling, data engineering & analytical workflows",
    icon: "ml",
    accent: "cyan",
    span: 2,
    pillCols: 2
  },
  {
    name: "Cloud & DevOps",
    description: "Cloud infrastructure, containerization & automated CI/CD pipelines",
    icon: "devops",
    accent: "sky",
    span: 3,
    pillCols: 2
  },
  {
    name: "Tools",
    description: "Version control workflows, code collaboration & API testing",
    icon: "tools",
    accent: "emerald",
    span: 3,
    pillCols: 2
  }
];

const techStackData = [
  { name: "Java", img: "./assets/java.png", category: "Languages" },
  { name: "JavaScript", img: "./assets/javascript.png", category: "Languages" },
  { name: "Python", img: "./assets/python.png", category: "Languages" },
  { name: "C", img: "./assets/c.png", category: "Languages" },
  { name: "R", img: "./assets/r.svg", category: "Languages" },

  { name: "PostgreSQL", img: "./assets/postgresql.png", category: "Databases" },
  { name: "MySQL", img: "./assets/mysql.svg", category: "Databases" },
  { name: "MongoDB", img: "./assets/mongodb.svg", category: "Databases" },
  { name: "Supabase", img: "./assets/supabase.webp", category: "Databases" },
  { name: "Firebase", img: "./assets/firebase.svg", category: "Databases" },

  { name: "React JS", img: "./assets/react.png", category: "Frontend" },
  { name: "Next JS", img: "./assets/next-js.png", category: "Frontend" },
  { name: "HTML", img: "./assets/html.png", category: "Frontend" },
  { name: "CSS", img: "./assets/css.png", category: "Frontend" },

  { name: "Node JS", img: "./assets/nodejs.png", category: "Backend & Services" },
  { name: "Spring Boot", img: "./assets/springboot.png", category: "Backend & Services" },
  { name: "Resend", img: "./assets/resend.png", category: "Backend & Services" },

  { name: "Scikit-learn", img: "./assets/scikit-learn.svg", category: "Machine Learning & AI" },
  { name: "Pandas", img: "./assets/pandas.svg", category: "Machine Learning & AI" },
  { name: "NumPy", img: "./assets/numpy.svg", category: "Machine Learning & AI" },

  { name: "AWS", img: "./assets/aws.svg", category: "Cloud & DevOps" },
  { name: "Docker", img: "./assets/docker.svg", category: "Cloud & DevOps" },
  { name: "Kubernetes", img: "./assets/kubernetes.svg", category: "Cloud & DevOps" },
  { name: "Jenkins", img: "./assets/jenkins.svg", category: "Cloud & DevOps" },

  { name: "Git", img: "./assets/git.svg", category: "Tools" },
  { name: "GitHub", img: "./assets/github-logo.png", category: "Tools" },
  { name: "Postman", img: "./assets/postman.svg", category: "Tools" }
];

export default techStackData;
