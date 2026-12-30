export const EMAIL = "kshitizraj.dev@gmail.com";

export const LINKS = [
  { label: "GitHub", href: "https://github.com/kraj2503" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/kshitiz-raj-2503" },
  { label: "X", href: "https://x.com/_kshitiz_raj" },
];

export type Layer = { id: string; name: string; text: string; figure?: string; tools: string[] };

/** Top to bottom, in the same order as the slabs in scene.ts. */
export const LAYERS: Layer[] = [
  {
    id: "agents",
    name: "Agents",
    text: "I build systems where several agents share the work: one plans, others research, one writes the answer. Their order is fixed, their limits are written down, and high-stakes steps wait for a person.",
    tools: ["LangGraph", "Google ADK", "LangChain", "MCP", "Agent2Agent"],
  },
  {
    id: "memory",
    name: "Memory",
    text: "Good answers need the right context. My agents search a vector index for trusted documents, remember what matters about each user, and see only the memory they are allowed to.",
    tools: ["RAG", "Pinecone", "pgvector", "Embeddings", "Semantic search"],
  },
  {
    id: "models",
    name: "Models",
    text: "At work I trained classifiers that warn when a project is heading for trouble, with 91% precision and fewer false alarms.",
    figure: "Accuracy rose from 82% to 96%. Training time fell from 4 hours to 1.5.",
    tools: ["XGBoost", "LightGBM", "Local LLMs with Ollama", "Feature engineering", "Python"],
  },
  {
    id: "interface",
    name: "Interface",
    text: "AI is only useful if people can work with it. I architected a React micro-frontend from an empty repository and own it in production, down to bundle size and runtime speed.",
    tools: ["React", "Next.js", "TypeScript"],
  },
  {
    id: "services",
    name: "Services",
    text: "The APIs, queues and pipelines that feed everything above. I own a Spring Boot service that turns client feedback and risk profiles into personal investment recommendations.",
    tools: ["FastAPI", "Node.js", "GraphQL", "Spring Boot", "Kafka", "PostgreSQL", "MongoDB", "Redis"],
  },
  {
    id: "platform",
    name: "Platform",
    text: "What it all stands on. I moved about ten repositories to GitLab CI/CD and AWS, and turned one-off scripts into templates that other teams now use.",
    tools: ["AWS", "CloudFormation", "GitLab CI/CD", "Docker", "OpenShift", "Linux"],
  },
];

export type Stage = { name: string; text: string }[];
export type Route = { id: string; label: string; question: string; stages: Stage[]; result: string };

const RESEARCH = (source: string): Stage => [
  { name: "Web search agent", text: "Uses Google Search only. It may not touch the internal documents." },
  { name: "Knowledge agent", text: `Uses the ${source} index only. It may not add anything the documents don’t say.` },
];
const ROOT = (next: string): Stage => [
  { name: "Root agent", text: `Reads what it remembers about you, then hands the question to ${next}.` },
];

/** Mirrors the agent graph in github.com/kraj2503/jarvis. */
export const ROUTES: Route[] = [
  {
    id: "finance",
    label: "Finance",
    question: "How do analysts measure portfolio risk?",
    stages: [
      ROOT("the finance team"),
      [{ name: "Intent router", text: "Sorts the question into one of six intents. Here, risk analysis. It may not answer." }],
      RESEARCH("financial"),
      [{ name: "Aggregator", text: "Merges both, separates recent news from textbook knowledge, and flags disagreement." }],
    ],
    result: "One educational answer that never gives personal financial advice.",
  },
  {
    id: "health",
    label: "Health",
    question: "What can cause frequent headaches?",
    stages: [
      ROOT("the health team"),
      RESEARCH("healthcare"),
      [{ name: "Aggregator", text: "Merges both, removes repeats, and saves only what is worth remembering." }],
    ],
    result: "One informational answer that never diagnoses and points to a professional.",
  },
  {
    id: "home",
    label: "Home",
    question: "Turn off the living room lights.",
    stages: [
      ROOT("a separate home agent"),
      [{ name: "Home agent", text: "Runs as its own service and is called over the Agent2Agent protocol. It can act, but it sees none of the other agents’ context." }],
    ],
    result: "A confirmation that the task is done. This agent is a prototype.",
  },
];

export const MORE_WORK = [
  { name: "Muzly", text: "Watch YouTube together and vote on what plays next", href: "https://muzly.kshitizraj.com/" },
  { name: "Blog-It", text: "A blogging platform on Cloudflare Workers", href: "https://medium.projects.kshitizraj.com/" },
  { name: "Payments", text: "A wallet app with transactional transfers", href: "https://paytm.projects.kshitizraj.com" },
  { name: "Stream Server", text: "A Node.js file server for the home network", href: "https://github.com/kraj2503/StreamServer" },
];

export const JOBS = [
  {
    title: "Software Engineer",
    dates: "March 2025 to now",
    points: [
      "Own a Java Spring Boot service and React micro-frontends for an investment advisory platform that turns yearly client feedback into personal recommendations.",
      "Built SQL reporting pipelines and Node.js and GraphQL APIs that deliver project health and risk analytics automatically.",
      "Moved CI/CD for about ten repositories to GitLab and AWS, with reusable templates in place of one-off scripts.",
    ],
  },
  {
    title: "Technical Graduate Developer",
    dates: "July 2024 to February 2025",
    points: [
      "Built XGBoost and LightGBM models that forecast project health, raising accuracy from 82% to 96%.",
      "Cut model training time by 63% by reworking feature pipelines and stratified k-fold cross-validation.",
    ],
  },
];

export const LEARNING = [
  { name: "B.Tech, Computer Science and Engineering", detail: "SRM Institute of Science & Technology, 2020 to 2024. CGPA 9.05 out of 10." },
  { name: "Build Intelligent Agents with ADK", detail: "Google" },
  { name: "Agentic AI and Gen AI", detail: "Digital credentials" },
  { name: "Data Science for Engineers", detail: "NPTEL" },
  { name: "Enterprise Linux Fundamentals", detail: "Red Hat" },
];

/** Rules from app/memory/policy.py in github.com/kraj2503/local-ai-server. */
export const MEMORY_CHECKS = [
  { said: "I prefer short answers", verdict: "Saved", why: "An ordinary, lasting preference. It is kept for later chats." },
  { said: "My salary went up", verdict: "Asks you first", why: "Money is sensitive, so the memory waits until you approve or reject it." },
  { said: "My password: tulip-42", verdict: "Never stored", why: "It looks like a credential, so it is blocked before it reaches memory." },
  { said: "Remind me tomorrow at 9", verdict: "Not a memory", why: "It is a one-time action, so it belongs with reminders." },
];

export const HOME_AI = [
  { name: "Acts with limits", text: "A LangGraph agent picks from a set of tools and stops after a fixed number of calls. If it gets stuck, it answers from what it has and says what is uncertain." },
  { name: "Runs the house", text: "It can find smart devices, check their status and control them. This part is still growing." },
  { name: "Makes videos", text: "Give it a script and it plans the shots, voices the characters, adds captions and renders a short cartoon." },
];
