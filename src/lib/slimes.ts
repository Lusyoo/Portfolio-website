import type { SlimeId, SlimePersona } from "@/types/portfolio";

export const SLIME_ORDER: SlimeId[] = [
  "recruiter",
  "engineer",
  "client",
  "curious",
];

export const SLIMES: Record<SlimeId, SlimePersona> = {
  recruiter: {
    id: "recruiter",
    name: "Pip",
    title: "Hiring & Impact Guide",
    visitorLabel: "Recruiter / HR",
    archetypeName: "Executive Bento Dossier",
    shortTagline: "Fast highlights, verified metrics & 30-second resume view",
    greeting:
      "Hi! I'm Pip! I packed everything you need into a super-scannable dossier—impact metrics, career timeline, and role fit. Ask me anything about experience or availability!",
    handoffLine:
      "Ooh, hiring & impact numbers? That's my specialty—let me jump in!",
    primaryColor: "#ec4899",
    secondaryColor: "#f9a8d4",
    accentGlow: "rgba(236, 72, 153, 0.35)",
    hoodStyle: "scalloped",
    specialtyDomains: [
      "resume",
      "hiring",
      "experience",
      "role",
      "impact",
      "metrics",
      "salary",
      "availability",
      "interview",
      "team",
      "leadership",
    ],
    suggestedPrompts: [
      "Give me the 30-second pitch for a Senior Full-Stack role",
      "What are the biggest measurable achievements?",
      "Are they open to full-time remote roles right now?",
      "How does the RAG architecture on this site work?",
    ],
    scrollQuips: {
      hero: "Everything above the fold—zero fluff!",
      projects: "Check out those bolded impact numbers!",
      experience: "Consistent progression & shipped systems.",
      skills: "Battle-tested in production, not just tutorials.",
    },
  },
  engineer: {
    id: "engineer",
    name: "Hex",
    title: "Architecture & Systems Guide",
    visitorLabel: "Engineer / Tech Lead",
    archetypeName: "IDE / Terminal Workbench",
    shortTagline: "System design, trade-offs, code quality & live RAG inspector",
    greeting:
      "Hey. I'm Hex. I stripped out the marketing fluff and opened the workbench. Inspect the architecture notes, trade-offs, or watch the hybrid RAG retrieval scores live.",
    handoffLine:
      "Wait—that's a systems question. Step aside, I'll walk through the architecture.",
    primaryColor: "#6366f1",
    secondaryColor: "#a5b4fc",
    accentGlow: "rgba(99, 102, 241, 0.35)",
    hoodStyle: "tall",
    specialtyDomains: [
      "architecture",
      "rag",
      "code",
      "stack",
      "typescript",
      "nextjs",
      "database",
      "vector",
      "embedding",
      "performance",
      "latency",
      "tradeoff",
      "api",
      "testing",
    ],
    suggestedPrompts: [
      "How does this portfolio's hybrid RAG pipeline work?",
      "What architectural trade-offs were made in the top project?",
      "Walk me through the core tech stack and testing approach",
      "What kind of freelance engagements do they take on?",
    ],
    scrollQuips: {
      hero: "Strict TypeScript. Zero external vector DB overhead.",
      projects: "Click any file tab to inspect architecture & trade-offs.",
      inspector: "Live cosine + BM25/TF-IDF hybrid scores right here.",
      experience: "Production incidents survived: plenty.",
    },
  },
  client: {
    id: "client",
    name: "Sol",
    title: "Business & Delivery Guide",
    visitorLabel: "Client / Founder",
    archetypeName: "Studio / Agency Showcase",
    shortTagline: "Problem → Solution → ROI, services & clear delivery timelines",
    greeting:
      "Welcome. I'm Sol. You care about shipping real products that move revenue and delight users—not jargon. Let's look at outcomes, timelines, and how we can build together.",
    handoffLine:
      "Talking business outcomes and timelines? Let me take the lead on this one.",
    primaryColor: "#ffffff",
    secondaryColor: "#e2e8f0",
    accentGlow: "rgba(255, 255, 255, 0.38)",
    hoodStyle: "catears",
    specialtyDomains: [
      "client",
      "business",
      "roi",
      "service",
      "freelance",
      "cost",
      "pricing",
      "timeline",
      "mvp",
      "startup",
      "founder",
      "contact",
      "book",
      "hire",
    ],
    suggestedPrompts: [
      "How fast can we ship an AI-powered MVP?",
      "Show me case studies with measurable business ROI",
      "What services are offered for startups?",
      "What hobbies or fun side projects do they have?",
    ],
    scrollQuips: {
      hero: "Clear scope, fast iteration, measurable ROI.",
      projects: "Every case study starts with the business bottleneck.",
      services: "Fixed-scope sprints or embedded product engineering.",
      contact: "Let's turn your roadmap into shipped software.",
    },
  },
  curious: {
    id: "curious",
    name: "Moss",
    title: "Story & Vibe Guide",
    visitorLabel: "Curious / Non-Tech",
    archetypeName: "Cozy RPG Storybook",
    shortTagline: "Plain-English project quests, hobbies & interactive slime lore",
    greeting:
      "Yo! I'm Moss. No scary tech acronyms here—just cool things built from scratch, the stories behind them, and a little slime playground. Poke us if you want!",
    handoffLine:
      "Ooh, story time! Let me translate that into plain English for you.",
    primaryColor: "#10b981",
    secondaryColor: "#6ee7b7",
    accentGlow: "rgba(16, 185, 129, 0.35)",
    hoodStyle: "clasp",
    specialtyDomains: [
      "story",
      "hobby",
      "hobbies",
      "fun",
      "game",
      "games",
      "anime",
      "manhwa",
      "about",
      "who",
      "personality",
      "slime",
      "slimes",
      "plain",
      "simple",
    ],
    suggestedPrompts: [
      "Explain what they actually do in plain English!",
      "Why are there four slimes running this website?",
      "What do they do for fun outside of coding?",
      "What's their strongest technical skill?",
    ],
    scrollQuips: {
      hero: "Welcome to the Slime Council tavern!",
      projects: "Each project is a quest we cleared together.",
      hobbies: "Yes, the slimes were inspired by dungeon manhwa.",
      playground: "Try moving your cursor around—we're watching!",
    },
  },
};

export function isValidSlimeId(value: string | null | undefined): value is SlimeId {
  return (
    value === "recruiter" ||
    value === "engineer" ||
    value === "client" ||
    value === "curious"
  );
}
