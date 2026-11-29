export type DomainId =
  | "programming"
  | "frontend"
  | "backend"
  | "data"
  | "ml"
  | "cloud"
  | "product";

export type Skill = {
  id: string;
  name: string;
  domain: DomainId;
  blurb: string;
};

export type Domain = {
  id: DomainId;
  name: string;
  blurb: string;
};

export const DOMAINS: Domain[] = [
  { id: "programming", name: "Programming Fundamentals", blurb: "Writing clean code, logic and problem solving" },
  { id: "frontend", name: "Frontend & Interfaces", blurb: "Building what users see and touch" },
  { id: "backend", name: "Backend & Systems", blurb: "APIs, databases and server logic" },
  { id: "data", name: "Data & Analytics", blurb: "Turning raw numbers into decisions" },
  { id: "ml", name: "AI & Machine Learning", blurb: "Models, maths and intelligent systems" },
  { id: "cloud", name: "Cloud, DevOps & Security", blurb: "Shipping, running and protecting software" },
  { id: "product", name: "Product & People", blurb: "Communication, design thinking and outcomes" },
];

export const SKILLS: Skill[] = [
  // programming
  { id: "python", name: "Python", domain: "programming", blurb: "Readable scripting for data, ML and automation" },
  { id: "js-core", name: "JavaScript Core", domain: "programming", blurb: "The language of the web and beyond" },
  { id: "dsa", name: "Data Structures & Algorithms", domain: "programming", blurb: "Solving problems with the right structure" },
  { id: "oop", name: "OOP & Clean Code", domain: "programming", blurb: "Designing code that scales and is readable" },
  { id: "problem-solving", name: "Problem Solving", domain: "programming", blurb: "Breaking ambiguous problems into steps" },
  // frontend
  { id: "html-css", name: "HTML & CSS", domain: "frontend", blurb: "Structure, layout and responsive styling" },
  { id: "react", name: "React", domain: "frontend", blurb: "Component-driven UI development" },
  { id: "typescript", name: "TypeScript", domain: "frontend", blurb: "Type-safe JavaScript at scale" },
  { id: "ui-engineering", name: "UI Engineering", domain: "frontend", blurb: "Accessibility, states and design systems" },
  { id: "state-management", name: "State Management", domain: "frontend", blurb: "Keeping app data predictable" },
  // backend
  { id: "node", name: "Node.js", domain: "backend", blurb: "JavaScript on the server" },
  { id: "api-design", name: "API Design", domain: "backend", blurb: "Clean, versioned HTTP and REST endpoints" },
  { id: "databases", name: "Databases", domain: "backend", blurb: "Modelling and querying persistent data" },
  { id: "auth", name: "Auth & Security Basics", domain: "backend", blurb: "Sessions, tokens and safe defaults" },
  { id: "testing", name: "Testing", domain: "backend", blurb: "Confidence through unit and integration tests" },
  // data
  { id: "sql", name: "SQL", domain: "data", blurb: "Asking questions of structured data" },
  { id: "pandas", name: "Data Wrangling", domain: "data", blurb: "Cleaning and shaping real datasets" },
  { id: "stats", name: "Statistics", domain: "data", blurb: "Probability, inference and honest analysis" },
  { id: "dataviz", name: "Data Visualisation", domain: "data", blurb: "Telling a story with charts" },
  // ml
  { id: "maths", name: "Maths for ML", domain: "ml", blurb: "Linear algebra and calculus intuition" },
  { id: "ml-basics", name: "ML Fundamentals", domain: "ml", blurb: "Supervised learning, features and evaluation" },
  { id: "deep-learning", name: "Deep Learning", domain: "ml", blurb: "Neural networks and training loops" },
  { id: "nlp", name: "Applied LLMs & NLP", domain: "ml", blurb: "Prompting, embeddings and text models" },
  { id: "mlops", name: "MLOps", domain: "ml", blurb: "Serving and monitoring models in production" },
  // cloud
  { id: "git", name: "Git & Collaboration", domain: "cloud", blurb: "Branches, PRs and not losing work" },
  { id: "linux", name: "Linux & Terminal", domain: "cloud", blurb: "The shell as a daily tool" },
  { id: "docker", name: "Docker & Containers", domain: "cloud", blurb: "Reproducible environments" },
  { id: "ci-cd", name: "CI/CD", domain: "cloud", blurb: "Automated build, test and deploy" },
  { id: "cloud-platforms", name: "Cloud Platforms", domain: "cloud", blurb: "Deploying and scaling on the cloud" },
  // product
  { id: "communication", name: "Communication", domain: "product", blurb: "Explaining ideas clearly to any audience" },
  { id: "product-thinking", name: "Product Thinking", domain: "product", blurb: "Choosing the problem worth solving" },
  { id: "ux-research", name: "UX Research", domain: "product", blurb: "Understanding real user behaviour" },
  { id: "agile", name: "Agile Delivery", domain: "product", blurb: "Shipping in small, steady increments" },
];

export const SKILL_MAP: Record<string, Skill> = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

export const INTERESTS = [
  "Artificial Intelligence",
  "Web Development",
  "Data & Analytics",
  "Design",
  "Cloud & Infrastructure",
  "Cybersecurity",
  "Product & Business",
  "Mobile Apps",
  "Mathematics",
  "Problem Solving",
  "Building Things",
  "Teaching Others",
];

export type CareerSkill = { id: string; level: number; importance: 1 | 2 | 3 };

export type Career = {
  id: string;
  title: string;
  emoji: string;
  tagline: string;
  description: string;
  category: string;
  interests: string[];
  skills: CareerSkill[];
  tools: string[];
  salary: { entry: string; mid: string };
  demand: "Very High" | "High" | "Steady";
  ladder: { title: string; years: string }[];
  dayInLife: string[];
};

export const CAREERS: Career[] = [
  {
    id: "ai-ml-engineer",
    title: "AI / ML Engineer",
    emoji: "🤖",
    tagline: "Turn data into models that make decisions",
    description:
      "You build the systems that learn: training models, evaluating them honestly, and shipping them behind real products. Heavy on Python, maths and careful experimentation.",
    category: "AI & Data",
    interests: ["Artificial Intelligence", "Mathematics", "Problem Solving", "Data & Analytics"],
    salary: { entry: "₹8–14 LPA", mid: "₹22–40 LPA" },
    demand: "Very High",
    tools: ["Python", "PyTorch", "scikit-learn", "Pandas", "Docker"],
    ladder: [
      { title: "ML Intern / Junior", years: "0–1 yr" },
      { title: "ML Engineer", years: "1–3 yrs" },
      { title: "Senior ML Engineer", years: "3–6 yrs" },
      { title: "Staff / Lead", years: "6+ yrs" },
    ],
    dayInLife: [
      "Exploring a dataset and checking for leakage",
      "Training and comparing model baselines",
      "Reviewing experiment results with the team",
      "Wrapping the best model behind an API",
    ],
    skills: [
      { id: "python", level: 4, importance: 3 },
      { id: "maths", level: 3, importance: 3 },
      { id: "stats", level: 2, importance: 2 },
      { id: "ml-basics", level: 4, importance: 3 },
      { id: "deep-learning", level: 3, importance: 2 },
      { id: "pandas", level: 3, importance: 2 },
      { id: "git", level: 3, importance: 2 },
      { id: "docker", level: 2, importance: 1 },
      { id: "mlops", level: 2, importance: 1 },
    ],
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    emoji: "📊",
    tagline: "Answer business questions with evidence",
    description:
      "Half analyst, half modeller. You frame a question, pull the right data, quantify uncertainty and tell a story that changes a decision.",
    category: "AI & Data",
    interests: ["Data & Analytics", "Artificial Intelligence", "Mathematics", "Product & Business"],
    salary: { entry: "₹7–12 LPA", mid: "₹18–32 LPA" },
    demand: "High",
    tools: ["Python", "SQL", "Pandas", "Jupyter", "Tableau"],
    ladder: [
      { title: "Analyst / Intern", years: "0–1 yr" },
      { title: "Data Scientist", years: "1–4 yrs" },
      { title: "Senior DS", years: "4–7 yrs" },
      { title: "Lead / Head of Data", years: "7+ yrs" },
    ],
    dayInLife: [
      "Writing SQL to answer a product question",
      "Cleaning a messy spreadsheet export",
      "Validating a hypothesis with a test",
      "Presenting findings to non-technical stakeholders",
    ],
    skills: [
      { id: "python", level: 3, importance: 3 },
      { id: "sql", level: 3, importance: 3 },
      { id: "stats", level: 3, importance: 3 },
      { id: "pandas", level: 3, importance: 3 },
      { id: "dataviz", level: 2, importance: 2 },
      { id: "communication", level: 3, importance: 3 },
      { id: "ml-basics", level: 2, importance: 2 },
      { id: "product-thinking", level: 2, importance: 1 },
    ],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    emoji: "🔍",
    tagline: "The fastest path into the data world",
    description:
      "You turn dashboards and raw tables into decisions. Lowest barrier to entry in data, highest visibility with leadership, and a strong springboard into data science.",
    category: "AI & Data",
    interests: ["Data & Analytics", "Product & Business", "Problem Solving"],
    salary: { entry: "₹4–8 LPA", mid: "₹12–20 LPA" },
    demand: "Very High",
    tools: ["Excel / Sheets", "SQL", "Power BI", "Python"],
    ladder: [
      { title: "Analyst", years: "0–2 yrs" },
      { title: "Senior Analyst", years: "2–4 yrs" },
      { title: "Analytics Lead", years: "4–7 yrs" },
    ],
    dayInLife: [
      "Maintaining and fixing dashboards",
      "Pulling numbers for a weekly review",
      "Investigating a sudden drop in a metric",
      "Writing a short insight memo",
    ],
    skills: [
      { id: "sql", level: 3, importance: 3 },
      { id: "dataviz", level: 3, importance: 3 },
      { id: "stats", level: 2, importance: 2 },
      { id: "pandas", level: 2, importance: 2 },
      { id: "communication", level: 2, importance: 3 },
      { id: "product-thinking", level: 2, importance: 2 },
    ],
  },
  {
    id: "frontend-developer",
    title: "Frontend Developer",
    emoji: "🎨",
    tagline: "Build the interfaces millions of people use",
    description:
      "You own the pixels and the interactions. Modern frontend is a real engineering discipline: component architecture, accessibility, performance and state.",
    category: "Engineering",
    interests: ["Web Development", "Design", "Building Things", "Problem Solving"],
    salary: { entry: "₹5–10 LPA", mid: "₹15–28 LPA" },
    demand: "Very High",
    tools: ["React", "TypeScript", "Tailwind", "Vite", "Figma"],
    ladder: [
      { title: "Junior Frontend", years: "0–1 yr" },
      { title: "Frontend Engineer", years: "1–3 yrs" },
      { title: "Senior Frontend", years: "3–6 yrs" },
      { title: "Frontend Architect", years: "6+ yrs" },
    ],
    dayInLife: [
      "Building a new component from a Figma file",
      "Fixing a layout bug on small screens",
      "Reviewing a peer's pull request",
      "Shaving 200ms off the page load",
    ],
    skills: [
      { id: "html-css", level: 4, importance: 3 },
      { id: "js-core", level: 4, importance: 3 },
      { id: "react", level: 3, importance: 3 },
      { id: "typescript", level: 2, importance: 2 },
      { id: "ui-engineering", level: 3, importance: 2 },
      { id: "state-management", level: 2, importance: 2 },
      { id: "git", level: 2, importance: 2 },
      { id: "testing", level: 2, importance: 1 },
    ],
  },
  {
    id: "backend-developer",
    title: "Backend Developer",
    emoji: "⚙️",
    tagline: "Design the engine behind the product",
    description:
      "APIs, data models, queues and reliability. You make things fast, correct and safe when thousands of users hit them at once.",
    category: "Engineering",
    interests: ["Web Development", "Cloud & Infrastructure", "Problem Solving", "Building Things"],
    salary: { entry: "₹6–11 LPA", mid: "₹16–30 LPA" },
    demand: "Very High",
    tools: ["Node.js", "PostgreSQL", "Redis", "Docker", "AWS"],
    ladder: [
      { title: "Junior Backend", years: "0–1 yr" },
      { title: "Backend Engineer", years: "1–4 yrs" },
      { title: "Senior Backend", years: "4–7 yrs" },
      { title: "Platform Architect", years: "7+ yrs" },
    ],
    dayInLife: [
      "Designing a new database schema",
      "Adding rate limits to an endpoint",
      "Debugging a slow query in production",
      "Writing integration tests for a payment flow",
    ],
    skills: [
      { id: "js-core", level: 3, importance: 2 },
      { id: "node", level: 3, importance: 3 },
      { id: "api-design", level: 3, importance: 3 },
      { id: "databases", level: 3, importance: 3 },
      { id: "auth", level: 2, importance: 2 },
      { id: "testing", level: 2, importance: 2 },
      { id: "docker", level: 2, importance: 2 },
      { id: "git", level: 2, importance: 2 },
      { id: "dsa", level: 2, importance: 2 },
    ],
  },
  {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    emoji: "🧩",
    tagline: "Ship a whole product by yourself",
    description:
      "The highest-leverage role for students. You can take an idea to a live URL alone — which makes you dangerous in startups and unbeatable in hackathons.",
    category: "Engineering",
    interests: ["Web Development", "Building Things", "Problem Solving", "Product & Business"],
    salary: { entry: "₹6–12 LPA", mid: "₹18–32 LPA" },
    demand: "Very High",
    tools: ["React", "Node.js", "PostgreSQL", "Docker"],
    ladder: [
      { title: "Junior Full Stack", years: "0–1 yr" },
      { title: "Full Stack Engineer", years: "1–4 yrs" },
      { title: "Senior Full Stack", years: "4–7 yrs" },
      { title: "Founding Engineer", years: "5+ yrs" },
    ],
    dayInLife: [
      "Building a feature end to end",
      "Wiring an API to a new screen",
      "Fixing a deployment that broke",
      "Talking to users about what to build next",
    ],
    skills: [
      { id: "html-css", level: 3, importance: 2 },
      { id: "js-core", level: 3, importance: 3 },
      { id: "react", level: 3, importance: 3 },
      { id: "node", level: 2, importance: 2 },
      { id: "api-design", level: 2, importance: 2 },
      { id: "databases", level: 2, importance: 2 },
      { id: "git", level: 2, importance: 2 },
      { id: "typescript", level: 2, importance: 1 },
      { id: "cloud-platforms", level: 1, importance: 1 },
    ],
  },
  {
    id: "mobile-developer",
    title: "Mobile App Developer",
    emoji: "📱",
    tagline: "Put your product in someone's pocket",
    description:
      "You build native-feeling apps for Android and iOS, usually with Flutter or React Native, and care deeply about offline states and smooth gestures.",
    category: "Engineering",
    interests: ["Mobile Apps", "Building Things", "Design", "Web Development"],
    salary: { entry: "₹5–10 LPA", mid: "₹15–26 LPA" },
    demand: "High",
    tools: ["Flutter", "React Native", "Firebase", "Kotlin/Swift"],
    ladder: [
      { title: "Junior Mobile Dev", years: "0–1 yr" },
      { title: "Mobile Engineer", years: "1–3 yrs" },
      { title: "Senior Mobile", years: "3–6 yrs" },
    ],
    dayInLife: [
      "Building a screen from a design",
      "Handling offline data and sync",
      "Testing on a low-end Android device",
      "Publishing a release to the Play Store",
    ],
    skills: [
      { id: "js-core", level: 3, importance: 2 },
      { id: "ui-engineering", level: 3, importance: 3 },
      { id: "react", level: 2, importance: 2 },
      { id: "api-design", level: 2, importance: 2 },
      { id: "state-management", level: 2, importance: 2 },
      { id: "git", level: 2, importance: 2 },
      { id: "testing", level: 1, importance: 1 },
    ],
  },
  {
    id: "devops-engineer",
    title: "DevOps / Platform Engineer",
    emoji: "🚀",
    tagline: "Make shipping fast, safe and boring",
    description:
      "You own the pipeline between a developer's laptop and production. Automation, containers, monitoring and incident response.",
    category: "Infrastructure",
    interests: ["Cloud & Infrastructure", "Problem Solving", "Cybersecurity"],
    salary: { entry: "₹6–12 LPA", mid: "₹18–34 LPA" },
    demand: "High",
    tools: ["Linux", "Docker", "Kubernetes", "GitHub Actions", "AWS"],
    ladder: [
      { title: "Junior DevOps", years: "0–1 yr" },
      { title: "DevOps Engineer", years: "1–4 yrs" },
      { title: "Senior Platform Engineer", years: "4–7 yrs" },
    ],
    dayInLife: [
      "Fixing a failing deployment pipeline",
      "Writing infrastructure as code",
      "Adding alerts before an incident happens",
      "Reducing cloud spend",
    ],
    skills: [
      { id: "linux", level: 3, importance: 3 },
      { id: "git", level: 3, importance: 2 },
      { id: "docker", level: 3, importance: 3 },
      { id: "ci-cd", level: 3, importance: 3 },
      { id: "cloud-platforms", level: 3, importance: 3 },
      { id: "python", level: 2, importance: 2 },
      { id: "api-design", level: 1, importance: 1 },
    ],
  },
  {
    id: "cloud-engineer",
    title: "Cloud Engineer",
    emoji: "☁️",
    tagline: "Design the infrastructure everything runs on",
    description:
      "You architect networks, storage and compute on AWS/Azure/GCP. Certifications matter here more than almost any other role.",
    category: "Infrastructure",
    interests: ["Cloud & Infrastructure", "Cybersecurity", "Problem Solving"],
    salary: { entry: "₹5–10 LPA", mid: "₹16–28 LPA" },
    demand: "High",
    tools: ["AWS", "Terraform", "Linux", "Networking"],
    ladder: [
      { title: "Cloud Associate", years: "0–2 yrs" },
      { title: "Cloud Engineer", years: "2–4 yrs" },
      { title: "Cloud Architect", years: "5+ yrs" },
    ],
    dayInLife: [
      "Designing a cost-effective architecture",
      "Setting up IAM permissions safely",
      "Debugging a VPC connectivity issue",
      "Automating infrastructure with Terraform",
    ],
    skills: [
      { id: "linux", level: 3, importance: 3 },
      { id: "cloud-platforms", level: 3, importance: 3 },
      { id: "docker", level: 2, importance: 2 },
      { id: "ci-cd", level: 2, importance: 2 },
      { id: "auth", level: 2, importance: 2 },
      { id: "python", level: 1, importance: 1 },
    ],
  },
  {
    id: "security-analyst",
    title: "Cybersecurity Analyst",
    emoji: "🛡️",
    tagline: "Find the holes before someone else does",
    description:
      "Threat detection, secure defaults and incident response. A rapidly growing field where curiosity about how systems break is the main qualification.",
    category: "Infrastructure",
    interests: ["Cybersecurity", "Cloud & Infrastructure", "Problem Solving"],
    salary: { entry: "₹5–9 LPA", mid: "₹14–26 LPA" },
    demand: "High",
    tools: ["Linux", "Wireshark", "Burp Suite", "Nmap"],
    ladder: [
      { title: "SOC Analyst L1", years: "0–2 yrs" },
      { title: "Security Analyst", years: "2–4 yrs" },
      { title: "Security Engineer", years: "4–7 yrs" },
    ],
    dayInLife: [
      "Triaging alerts from a SIEM dashboard",
      "Reviewing access logs for anomalies",
      "Running a basic penetration test",
      "Writing up a vulnerability report",
    ],
    skills: [
      { id: "linux", level: 3, importance: 3 },
      { id: "auth", level: 3, importance: 3 },
      { id: "cloud-platforms", level: 2, importance: 2 },
      { id: "python", level: 2, importance: 2 },
      { id: "communication", level: 2, importance: 2 },
      { id: "docker", level: 1, importance: 1 },
    ],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    emoji: "🧭",
    tagline: "Decide what gets built and why",
    description:
      "You sit between users, design and engineering. Not a coding role, but technical fluency plus communication is the winning combination.",
    category: "Product & Design",
    interests: ["Product & Business", "Design", "Data & Analytics", "Teaching Others"],
    salary: { entry: "₹6–12 LPA", mid: "₹20–38 LPA" },
    demand: "High",
    tools: ["Figma", "Notion", "SQL", "Analytics tools"],
    ladder: [
      { title: "APM / Associate", years: "0–2 yrs" },
      { title: "Product Manager", years: "2–4 yrs" },
      { title: "Senior PM", years: "4–7 yrs" },
      { title: "Group PM", years: "7+ yrs" },
    ],
    dayInLife: [
      "Interviewing users about a pain point",
      "Writing a crisp one-page spec",
      "Prioritising the next sprint",
      "Reading a funnel chart to find drop-off",
    ],
    skills: [
      { id: "product-thinking", level: 3, importance: 3 },
      { id: "communication", level: 3, importance: 3 },
      { id: "ux-research", level: 2, importance: 2 },
      { id: "dataviz", level: 2, importance: 2 },
      { id: "sql", level: 2, importance: 2 },
      { id: "agile", level: 2, importance: 2 },
    ],
  },
  {
    id: "ui-ux-designer",
    title: "UI / UX Designer",
    emoji: "✏️",
    tagline: "Make products feel effortless",
    description:
      "Research, wireframes, prototypes and visual craft. Designers who can also write a little frontend code are extremely hireable.",
    category: "Product & Design",
    interests: ["Design", "Product & Business", "Teaching Others"],
    salary: { entry: "₹4–8 LPA", mid: "₹14–26 LPA" },
    demand: "High",
    tools: ["Figma", "Framer", "Maze", "Notion"],
    ladder: [
      { title: "Junior Designer", years: "0–2 yrs" },
      { title: "Product Designer", years: "2–4 yrs" },
      { title: "Senior Designer", years: "4–7 yrs" },
    ],
    dayInLife: [
      "Running a quick user interview",
      "Turning a flow into wireframes",
      "Refining a component library",
      "Handing off specs to engineers",
    ],
    skills: [
      { id: "ux-research", level: 3, importance: 3 },
      { id: "ui-engineering", level: 2, importance: 3 },
      { id: "communication", level: 3, importance: 2 },
      { id: "product-thinking", level: 2, importance: 2 },
      { id: "html-css", level: 1, importance: 1 },
    ],
  },
];

export const CAREER_MAP: Record<string, Career> = Object.fromEntries(CAREERS.map((c) => [c.id, c]));

export type Project = {
  id: string;
  title: string;
  roles: string[];
  difficulty: 1 | 2 | 3;
  description: string;
  features: string[];
  stack: string[];
  stretch: string;
  hours: string;
};

export const PROJECTS: Project[] = [
  {
    id: "p-recsys",
    title: "Movie Recommendation Engine",
    roles: ["ai-ml-engineer", "data-scientist"],
    difficulty: 1,
    description: "Recommend films from ratings with collaborative filtering, then compare against a simple popularity baseline.",
    features: ["Load and clean a ratings dataset", "Build item-item similarity", "Evaluate precision@k", "Expose a /recommend endpoint"],
    stack: ["Python", "Pandas", "scikit-learn", "FastAPI"],
    stretch: "Add a cold-start fallback using genre similarity.",
    hours: "12–16 hrs",
  },
  {
    id: "p-churn",
    title: "Customer Churn Predictor",
    roles: ["data-scientist", "ai-ml-engineer", "data-analyst"],
    difficulty: 2,
    description: "Predict which subscribers will leave and explain the top drivers in plain English.",
    features: ["Exploratory analysis with charts", "Feature engineering", "Model comparison with cross-validation", "SHAP-style feature importance writeup"],
    stack: ["Python", "Pandas", "scikit-learn", "Matplotlib"],
    stretch: "Turn it into a one-page decision memo for a non-technical manager.",
    hours: "15–20 hrs",
  },
  {
    id: "p-chatbot",
    title: "RAG Study Assistant",
    roles: ["ai-ml-engineer", "full-stack-developer"],
    difficulty: 3,
    description: "Chat with your own lecture notes using embeddings and retrieval-augmented generation.",
    features: ["Upload and chunk PDFs", "Embed chunks into a vector store", "Retrieve top-k context", "Answer with citations"],
    stack: ["Python", "LangChain", "FAISS", "React"],
    stretch: "Add an evaluation set to measure answer accuracy.",
    hours: "20–25 hrs",
  },
  {
    id: "p-dashboard",
    title: "Sales Analytics Dashboard",
    roles: ["data-analyst", "product-manager"],
    difficulty: 1,
    description: "A live dashboard that answers three specific business questions — not just a wall of charts.",
    features: ["Clean a messy CSV", "Write 8 core SQL queries", "Build KPI cards and one trend chart", "Add a written insight summary"],
    stack: ["SQL", "Power BI or Streamlit", "Pandas"],
    stretch: "Add a forecast for next month with a confidence band.",
    hours: "10–14 hrs",
  },
  {
    id: "p-portfolio",
    title: "Personal Portfolio with a Case Study",
    roles: ["frontend-developer", "ui-ux-designer", "full-stack-developer"],
    difficulty: 1,
    description: "Not a template — one real project written up as a problem → process → result story.",
    features: ["Responsive layout", "One detailed case study", "Working contact form", "Lighthouse score above 90"],
    stack: ["React", "Tailwind", "Vercel"],
    stretch: "Add a dark mode and a custom 404 page.",
    hours: "10–14 hrs",
  },
  {
    id: "p-kanban",
    title: "Team Kanban Board",
    roles: ["frontend-developer", "full-stack-developer", "mobile-developer"],
    difficulty: 2,
    description: "Drag-and-drop task board with persistence and optimistic updates.",
    features: ["Drag & drop columns", "Create, edit, delete tasks", "Persist to a database", "Keyboard accessible"],
    stack: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    stretch: "Add realtime sync between two browser tabs.",
    hours: "16–22 hrs",
  },
  {
    id: "p-urlshort",
    title: "URL Shortener with Analytics",
    roles: ["backend-developer", "full-stack-developer"],
    difficulty: 2,
    description: "Short links, click tracking and a rate limiter — the classic backend interview project.",
    features: ["Base62 encoding", "Redirect endpoint", "Click count per link", "Rate limiting and input validation"],
    stack: ["Node.js", "Express", "Redis", "PostgreSQL"],
    stretch: "Add expiry and a simple admin view.",
    hours: "12–16 hrs",
  },
  {
    id: "p-restapi",
    title: "Production-Grade REST API",
    roles: ["backend-developer", "cloud-engineer"],
    difficulty: 2,
    description: "A small but properly built API: auth, validation, tests and docs.",
    features: ["JWT auth with refresh", "Zod-style validation", "Pagination and filtering", "80% test coverage", "OpenAPI docs"],
    stack: ["Node.js", "PostgreSQL", "Jest", "Swagger"],
    stretch: "Add a Dockerfile and a GitHub Actions pipeline.",
    hours: "18–24 hrs",
  },
  {
    id: "p-expense",
    title: "Expense Tracker Mobile App",
    roles: ["mobile-developer", "full-stack-developer"],
    difficulty: 2,
    description: "Offline-first expense logging with charts and category budgets.",
    features: ["Add/edit expenses offline", "Local persistence", "Monthly category chart", "Budget alerts"],
    stack: ["Flutter or React Native", "SQLite", "Firebase"],
    stretch: "Add CSV export and a shareable monthly report.",
    hours: "16–22 hrs",
  },
  {
    id: "p-pipeline",
    title: "CI/CD Pipeline for an Existing Repo",
    roles: ["devops-engineer", "cloud-engineer"],
    difficulty: 2,
    description: "Take any of your old projects and make it deploy itself on every merge.",
    features: ["Dockerise the app", "Lint + test on pull request", "Build and push an image", "Auto-deploy to a cloud host", "A rollback step"],
    stack: ["Docker", "GitHub Actions", "AWS or Fly.io"],
    stretch: "Add uptime monitoring and an alert to Slack.",
    hours: "12–18 hrs",
  },
  {
    id: "p-homelab",
    title: "Multi-Service Deployment on a VM",
    roles: ["cloud-engineer", "devops-engineer"],
    difficulty: 3,
    description: "Run a real stack (app + database + reverse proxy) on a free-tier VM with TLS.",
    features: ["Provision a VM", "Configure Nginx reverse proxy", "Free TLS certificates", "Automated backups", "Cost breakdown"],
    stack: ["Linux", "Nginx", "Docker Compose", "Cloud VM"],
    stretch: "Add an infrastructure-as-code setup with Terraform.",
    hours: "20–26 hrs",
  },
  {
    id: "p-vulnscan",
    title: "Vulnerability Report on a Lab Target",
    roles: ["security-analyst"],
    difficulty: 2,
    description: "Break into a deliberately vulnerable app (DVWA) and document it like a real pentest.",
    features: ["Set up the lab in Docker", "Find 5+ vulnerabilities", "Capture evidence", "Write severity-rated findings with fixes"],
    stack: ["Linux", "Docker", "Burp Suite", "Nmap"],
    stretch: "Automate the scan and produce a JSON report.",
    hours: "14–20 hrs",
  },
  {
    id: "p-case-study",
    title: "Product Teardown & Redesign",
    roles: ["product-manager", "ui-ux-designer"],
    difficulty: 1,
    description: "Pick an app you use daily, find one real friction point and propose a measurable fix.",
    features: ["5 user interviews", "Journey map", "Prioritised opportunity list", "Before/after prototype", "Success metric definition"],
    stack: ["Figma", "Notion", "Google Forms"],
    stretch: "Run a 5-second test on the prototype and report results.",
    hours: "10–14 hrs",
  },
  {
    id: "p-designsystem",
    title: "Reusable Design System",
    roles: ["ui-ux-designer", "frontend-developer"],
    difficulty: 3,
    description: "Tokens, components and docs — a design system that another developer could actually use.",
    features: ["Colour and type tokens", "12 core components", "Dark mode", "Accessibility notes", "Published documentation"],
    stack: ["Figma", "React", "Storybook"],
    stretch: "Publish it as an npm package.",
    hours: "20–28 hrs",
  },
  {
    id: "p-studyapp",
    title: "Study Planner with Streaks",
    roles: ["full-stack-developer", "mobile-developer", "product-manager"],
    difficulty: 2,
    description: "A habit app that solves your own problem: plan sessions, track streaks, show weekly consistency.",
    features: ["Create a weekly plan", "Mark sessions complete", "Streak and XP system", "Weekly consistency chart"],
    stack: ["React", "TypeScript", "LocalStorage or Postgres"],
    stretch: "Add shared plans with a friend.",
    hours: "14–20 hrs",
  },
];

export type InterviewQuestion = { q: string; hint: string };

export const INTERVIEW_PREP: Record<
  string,
  { rounds: { name: string; focus: string }[]; questions: InterviewQuestion[]; resources: { title: string; url: string }[] }
> = {
  "ai-ml-engineer": {
    rounds: [
      { name: "Online assessment", focus: "Python + basic statistics + one ML coding task" },
      { name: "Technical round", focus: "Model selection, evaluation metrics, overfitting" },
      { name: "ML system design", focus: "Design a recommendation or ranking system end to end" },
      { name: "Behavioural", focus: "Explaining trade-offs to non-ML stakeholders" },
    ],
    questions: [
      { q: "Explain bias vs variance and how you'd detect each.", hint: "Learning curves: high bias = both train and val error high. High variance = gap between them." },
      { q: "When would you use precision over recall?", hint: "Precision when false positives are costly (spam filter). Recall when misses are costly (cancer screening)." },
      { q: "How do you handle a heavily imbalanced dataset?", hint: "Resampling, class weights, threshold tuning — and always report per-class metrics, not just accuracy." },
      { q: "Walk me through training a model from raw data to deployed API.", hint: "Ingest → clean → split → baseline → train → evaluate → package → serve → monitor." },
      { q: "What's data leakage? Give an example.", hint: "Scaling before the train/test split, or using future information as a feature." },
    ],
    resources: [
      { title: "StatQuest (YouTube)", url: "https://www.youtube.com/@statquest" },
      { title: "Kaggle Learn — Intro to ML", url: "https://www.kaggle.com/learn/intro-to-machine-learning" },
      { title: "Made With ML", url: "https://madewithml.com/" },
    ],
  },
  "data-scientist": {
    rounds: [
      { name: "SQL + analytics case", focus: "Joins, window functions, funnel analysis" },
      { name: "Statistics round", focus: "A/B tests, p-values, confidence intervals" },
      { name: "Take-home project", focus: "A messy dataset and a business question" },
      { name: "Stakeholder round", focus: "Presenting insights to a non-technical audience" },
    ],
    questions: [
      { q: "How would you design an A/B test for a new checkout flow?", hint: "Metric, unit of randomisation, power analysis, duration, guardrail metrics." },
      { q: "What does a p-value actually mean?", hint: "Probability of seeing data this extreme if the null were true — not the probability the hypothesis is true." },
      { q: "Write a query to find the second-highest salary per department.", hint: "DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)." },
      { q: "A metric dropped 20% overnight. How do you investigate?", hint: "Check instrumentation first, then segment by platform/geo/version before assuming the cause." },
    ],
    resources: [
      { title: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial" },
      { title: "Kaggle — Data Science courses", url: "https://www.kaggle.com/learn" },
      { title: "Trustworthy Online Controlled Experiments (book)", url: "https://experimentguide.com/" },
    ],
  },
  "data-analyst": {
    rounds: [
      { name: "SQL screening", focus: "GROUP BY, joins, window functions" },
      { name: "Case study", focus: "Diagnose a metric change" },
      { name: "Tool round", focus: "Excel / dashboard build" },
      { name: "Behavioural", focus: "Stakeholder pushback and prioritisation" },
    ],
    questions: [
      { q: "Difference between INNER, LEFT and FULL joins?", hint: "Keep only matches / keep all left rows / keep everything." },
      { q: "How do you check a dashboard is trustworthy?", hint: "Reconcile with source of truth, check row counts, confirm definitions." },
      { q: "Explain a metric you'd use to measure feature adoption.", hint: "Adoption rate = weekly active users of feature / eligible active users." },
      { q: "Two teams report conflicting numbers for the same metric. What do you do?", hint: "Compare definitions, denominators, filters and time windows before assuming either is wrong." },
    ],
    resources: [
      { title: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial" },
      { title: "Google Data Analytics Foundations", url: "https://www.coursera.org/professional-certificates/google-data-analytics" },
    ],
  },
  "frontend-developer": {
    rounds: [
      { name: "JS fundamentals", focus: "Closures, event loop, DOM, async" },
      { name: "Machine coding", focus: "Build a component in 60 minutes" },
      { name: "React deep dive", focus: "Rendering, keys, hooks rules, memoisation" },
      { name: "UI/CSS round", focus: "Layout, responsiveness, accessibility" },
    ],
    questions: [
      { q: "Explain the event loop and microtasks vs macrotasks.", hint: "Sync → microtasks (promises) → macrotasks (timers)." },
      { q: "Why are React keys needed?", hint: "Stable identity across renders so the reconciler can diff efficiently." },
      { q: "How would you make a page load faster?", hint: "Code splitting, image optimisation, caching, fewer blocking scripts, measure with Lighthouse." },
      { q: "What is a closure?", hint: "A function retaining access to its lexical scope after the outer function returns." },
    ],
    resources: [
      { title: "MDN Web Docs", url: "https://developer.mozilla.org/" },
      { title: "web.dev Learn Performance", url: "https://web.dev/learn/performance" },
      { title: "React docs — Learn", url: "https://react.dev/learn" },
    ],
  },
  "backend-developer": {
    rounds: [
      { name: "DSA round", focus: "Arrays, hashmaps, two pointers" },
      { name: "API design", focus: "Design a resource model and endpoints" },
      { name: "Databases", focus: "Indexes, transactions, N+1 queries" },
      { name: "System design (light)", focus: "Design a rate limiter or URL shortener" },
    ],
    questions: [
      { q: "How does a database index work?", hint: "Usually a B-tree: fewer pages to scan, at the cost of write speed and storage." },
      { q: "What is the N+1 query problem?", hint: "One query for a list plus one per item — fix with joins or eager loading." },
      { q: "How do you secure a public API?", hint: "Authn, authz, validation, rate limits, HTTPS, least privilege." },
      { q: "When would you use a message queue?", hint: "Decoupling slow work, retries, spikes, async jobs." },
    ],
    resources: [
      { title: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
      { title: "PostgreSQL Tutorial", url: "https://www.postgresqltutorial.com/" },
    ],
  },
  "full-stack-developer": {
    rounds: [
      { name: "JS + fundamentals", focus: "Language, HTTP, browser basics" },
      { name: "Machine coding", focus: "Full feature: UI + API + storage" },
      { name: "System design", focus: "Scale a simple app, caching, auth" },
      { name: "Behavioural", focus: "Ownership, debugging stories, collaboration" },
    ],
    questions: [
      { q: "Design a to-do app for 100k users — walk me through it.", hint: "Client, API layer, database schema, caching, auth, deploy." },
      { q: "How do you keep frontend and backend types in sync?", hint: "Shared types or generated clients from an OpenAPI schema." },
      { q: "What breaks first when traffic spikes?", hint: "Usually the database. Connection pooling, caching, indexes." },
      { q: "A user reports a bug you cannot reproduce. What do you do?", hint: "Get their environment and exact steps, check error tracking and logs, reproduce with their data, then narrow it with instrumentation." },
    ],
    resources: [
      { title: "fullstackopen.com", url: "https://fullstackopen.com/en/" },
      { title: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
    ],
  },
  "mobile-developer": {
    rounds: [
      { name: "Dart/JS fundamentals", focus: "Language + async" },
      { name: "App build round", focus: "Screen with state and API call" },
      { name: "Platform knowledge", focus: "Lifecycle, permissions, store release" },
      { name: "Behavioural", focus: "Shipping under constraints and ownership" },
    ],
    questions: [
      { q: "How do you handle offline mode?", hint: "Local cache as source of truth, queued mutations, conflict resolution." },
      { q: "Explain the widget/element tree in Flutter.", hint: "Immutable config describing elements that manage render objects." },
      { q: "How do you reduce app size?", hint: "Tree-shaking icons, splitting ABIs, removing unused assets." },
      { q: "A release deadline slips. How do you decide what to cut?", hint: "Protect the core flow, cut polish and non-essential scope, ship behind a flag, and tell stakeholders early." },
    ],
    resources: [
      { title: "Flutter Docs", url: "https://docs.flutter.dev/" },
      { title: "React Native Docs", url: "https://reactnative.dev/docs/getting-started" },
    ],
  },
  "devops-engineer": {
    rounds: [
      { name: "Linux troubleshooting", focus: "Processes, networking, logs" },
      { name: "CI/CD design", focus: "Build a pipeline for a given app" },
      { name: "Cloud + IaC", focus: "Terraform basics, cost and security" },
      { name: "Incident review", focus: "Postmortems, on-call judgement, ownership" },
    ],
    questions: [
      { q: "A service is down. Walk me through your first ten minutes.", hint: "Check status page, recent deploys, logs, metrics, then roll back if needed." },
      { q: "Difference between a container and a VM?", hint: "Shared kernel vs full OS; containers start faster and are more portable." },
      { q: "How do you keep secrets out of a pipeline?", hint: "Secret manager, OIDC to the cloud, never committed files." },
      { q: "What makes a postmortem useful rather than a blame session?", hint: "A timeline, impact, contributing causes, and owned action items — with no individual blamed." },
    ],
    resources: [
      { title: "Docker — Get started", url: "https://docs.docker.com/get-started/" },
      { title: "GitHub Actions Docs", url: "https://docs.github.com/en/actions" },
    ],
  },
  "cloud-engineer": {
    rounds: [
      { name: "Cloud fundamentals", focus: "Compute, storage, networking, IAM" },
      { name: "Architecture case", focus: "Design a cost-aware scalable setup" },
      { name: "Hands-on lab", focus: "Deploy something live" },
      { name: "Security & cost", focus: "IAM boundaries and budget guardrails" },
    ],
    questions: [
      { q: "S3 vs EBS vs EFS?", hint: "Object storage / block volume attached to one instance / shared network filesystem." },
      { q: "How do you design for high availability?", hint: "Multiple AZs, health checks, stateless app tier, managed DB failover." },
      { q: "How would you cut cloud costs by 30%?", hint: "Right-sizing, reserved capacity, storage lifecycle, killing idle resources." },
      { q: "How do you give an application least-privilege access to one bucket?", hint: "A dedicated role scoped to that resource, no wildcard actions, short-lived credentials via instance roles or OIDC." },
    ],
    resources: [
      { title: "AWS Skill Builder (free)", url: "https://skillbuilder.aws/" },
      { title: "Cloud Resume Challenge", url: "https://cloudresumechallenge.dev/" },
    ],
  },
  "security-analyst": {
    rounds: [
      { name: "Networking & OS basics", focus: "TCP/IP, DNS, Linux permissions" },
      { name: "Threat analysis", focus: "Read logs, identify an attack" },
      { name: "Report writing", focus: "Explain a finding and its fix" },
      { name: "Behavioural", focus: "Ethics, escalation and communicating risk" },
    ],
    questions: [
      { q: "Difference between IDS and IPS?", hint: "Detection only vs detection plus blocking." },
      { q: "What is SQL injection and how do you prevent it?", hint: "Parameterised queries, least-privilege DB users, input validation." },
      { q: "How would you respond to a suspected breach?", hint: "Contain, preserve evidence, eradicate, recover, then document lessons." },
      { q: "You find a critical vulnerability in production. What are your first three actions?", hint: "Assess exposure, contain and notify per policy, preserve evidence — then fix and verify." },
    ],
    resources: [
      { title: "TryHackMe", url: "https://tryhackme.com/" },
      { title: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/" },
    ],
  },
  "product-manager": {
    rounds: [
      { name: "Product sense", focus: "Improve a product for a user segment" },
      { name: "Analytics case", focus: "Metric dropped — diagnose" },
      { name: "Prioritisation", focus: "Pick what to build next with constraints" },
      { name: "Behavioural", focus: "Conflict, influence, ambiguity" },
      { name: "Execution", focus: "Specs, trade-offs, working with engineering" },
    ],
    questions: [
      { q: "How would you improve WhatsApp for students?", hint: "Pick a segment, name a pain, propose a scoped solution, define success metric." },
      { q: "How do you prioritise a roadmap?", hint: "Impact vs effort, alignment to strategy, and explicit trade-off reasoning." },
      { q: "North Star metric for a study app?", hint: "Something like weekly active study sessions completed." },
      { q: "How do you write a spec engineers can actually build?", hint: "Problem, user, scope, explicit non-goals, success metric, edge cases, open questions." },
    ],
    resources: [
      { title: "Lenny's Newsletter (free posts)", url: "https://www.lennysnewsletter.com/" },
      { title: "Reforge — Product Sense essays", url: "https://www.reforge.com/blog" },
    ],
  },
  "ui-ux-designer": {
    rounds: [
      { name: "Portfolio review", focus: "Process, not just pretty screens" },
      { name: "Design challenge", focus: "Improve a flow in 45 minutes" },
      { name: "Collaboration", focus: "How you work with engineers" },
      { name: "Behavioural", focus: "Feedback, iteration, cross-functional work" },
    ],
    questions: [
      { q: "Walk me through your favourite project.", hint: "Problem → research → options → decision → outcome." },
      { q: "How do you know a design is good?", hint: "It solves the stated problem and you can point to evidence." },
      { q: "How do you handle engineering pushback on a design?", hint: "Separate intent from implementation, propose the cheapest way to preserve intent." },
      { q: "How do you test a design before anyone builds it?", hint: "A cheap prototype, five users, task-based prompts — fix the biggest hesitation first." },
    ],
    resources: [
      { title: "Laws of UX", url: "https://lawsofux.com/" },
      { title: "Refactoring UI", url: "https://www.refactoringui.com/" },
    ],
  },
};
