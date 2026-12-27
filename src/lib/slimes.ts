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
    name: "Prep",
    title: "HR & Career Side",
    visitorLabel: "HR / Recruiter",
    archetypeName: "Career & Experience",
    shortTagline: "Credentials, internship, and interview-ready highlights",
    greeting:
      "Hi! I'm Prep, the HR-focused side of James. Everything is organized for a quick, clear look at experience, impact, and role fit!",
    handoffLine:
      "Career track or role fit? That's my department. Let me jump in!",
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
      hero: "Everything above the fold, zero fluff!",
      projects: "Check out those bolded impact numbers!",
      experience: "Consistent progression & shipped systems.",
      skills: "Battle-tested in production, not just tutorials.",
    },
  },
  engineer: {
    id: "engineer",
    name: "Hex",
    title: "Engineer & Tech Side",
    visitorLabel: "Engineer / Tech Lead",
    archetypeName: "Projects & Architecture",
    shortTagline: "Tech stack, system architecture, and engineering trade-offs",
    greeting:
      "Hey. I'm Hex, the tech-focused side of James. Click any project to inspect the stack, architecture, and real trade-offs.",
    handoffLine:
      "Wait, that's a systems question. Step aside, I'll walk through the architecture.",
    primaryColor: "#7aa2f7",
    secondaryColor: "#bfdbfe",
    accentGlow: "rgba(122, 162, 247, 0.32)",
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
    title: "Systems & Client Side",
    visitorLabel: "Client / Founder",
    archetypeName: "Services & Delivery",
    shortTagline: "Systems thinking, clear scope, and reliable client delivery",
    greeting:
      "Welcome. I'm Sol, the professional and systems-thinking side of James. Clear scope, structured delivery, and measurable outcomes.",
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
    title: "Casual & Off-Clock Side",
    visitorLabel: "Casual / Personal",
    archetypeName: "Outside of Code",
    shortTagline: "Nature trips, dungeon manhwa, coding contests, and good vibes",
    greeting:
      "Yo! I'm Moss, the casual side of James. Outside the IDE it's nature trips, dungeon manhwa, and learning new things at our own pace. Padayon!",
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
      playground: "Try moving your cursor around, we're watching!",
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
