export type SlimeId = "recruiter" | "engineer" | "client" | "curious";

export type SlimeExpression = "idle" | "talking" | "thinking" | "excited";

export interface SlimePersona {
  id: SlimeId;
  name: string;
  title: string;
  visitorLabel: string;
  archetypeName: string;
  shortTagline: string;
  greeting: string;
  handoffLine: string;
  primaryColor: string;
  secondaryColor: string;
  accentGlow: string;
  hoodStyle: "scalloped" | "tall" | "catears" | "clasp";
  specialtyDomains: string[];
  suggestedPrompts: string[];
  scrollQuips: Record<string, string>;
}

export interface ProjectVariantCopy {
  headline: string;
  summary: string;
  highlights: string[];
  badge: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  year: string;
  role: string;
  techStack: string[];
  liveUrl: string;
  repoUrl: string;
  metrics: { label: string; value: string }[];
  architectureNotes: string;
  tradeoffs: string;
  roiSummary: string;
  plainEnglishStory: string;
  variants: Record<SlimeId, ProjectVariantCopy>;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  impactBullets: string[];
  techUsed: string[];
  clientOutcome: string;
  storyNote: string;
}

export interface ServiceOffering {
  id: string;
  title: string;
  idealFor: string;
  timeline: string;
  deliverables: string[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  modes: SlimeId[];
}

export interface PortfolioData {
  owner: {
    name: string;
    handle: string;
    role: string;
    location: string;
    email: string;
    github: string;
    linkedin: string;
    availability: string;
    resumeUrl: string;
    pitchByMode: Record<SlimeId, string>;
    headlineByMode: Record<SlimeId, string>;
  };
  stats: { label: string; value: string; detail: string }[];
  skills: {
    category: string;
    items: { name: string; level: string; note: string }[];
  }[];
  projects: PortfolioProject[];
  experience: ExperienceItem[];
  services: ServiceOffering[];
  hobbies: { title: string; emoji: string; description: string }[];
  testimonials: Testimonial[];
}
