"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import type { PortfolioData, PortfolioProject } from "@/types/portfolio";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";
import { SlimeCouncilBar } from "@/components/slimes/SlimeCouncilBar";
import { PortfolioFooter } from "@/components/PortfolioFooter";
import { SlimeLoader } from "@/components/SlimeLoader";
import { SectionSlimeBubble } from "@/components/ScrollSlimeDialogue";
import { HobbyIcon, HOBBY_BADGE_STYLES } from "@/components/icons/HobbyIcons";
import { HeroSlimePlayground } from "@/components/HeroSlimePlayground";
import { ProjectWalkthroughModal } from "@/components/ProjectWalkthroughModal";

interface UnifiedPortfolioProps {
  data: PortfolioData;
}

const PREP_STAT_LINES: Record<string, string> = {
  Internship:
    "James's first industry internship, working on backend AI services remotely.",
  "Public Repos":
    "13 public repos on GitHub covering TypeScript, Java, JS, and C#.",
  "ITLympics Java":
    "Placed 2nd in PLV's ITLympics Java programming competition!",
  "Core Stack":
    "His daily drivers: TypeScript on the web, Java and Spring Boot on the backend.",
};

const PREP_EXP_LINES: Record<string, string> = {
  "exp-flyrank":
    "Worked remotely with FlyRank AI's team on backend AI services and REST APIs.",
  "edu-plv":
    "Currently a BSIT junior at PLV, building projects and joining coding contests.",
};

const HEX_PROJECT_LINES: Record<string, string> = {
  alumnity:
    "Alumnity: Ionic + Angular event app with offline IndexedDB QR check-in and Postgres RLS.",
  kitafix:
    "KitaFix: 4-team Angular monorepo with strict Supabase type contracts and Vitest CI.",
  scholarch:
    "Scholarch: Express 5 + MongoDB portal with JWT auth, streaming uploads, and CSV imports.",
  urlshorty:
    "UrlShorty: Java 21 + Spring Boot 4 REST API with duplicate checks and clean error handling.",
};

const SOL_SERVICE_LINES: Record<string, string> = {
  "srv-web":
    "A fast, responsive website for your business so customers can find and contact you easily.",
  "srv-collab":
    "Need an extra developer on your team? James plugs right into Git, PRs, and your stack.",
  "srv-custom":
    "Got a specific tool or workflow in mind? We scope it clearly and build it around how you work.",
};

const MOSS_HOBBY_LINES: string[] = [
  "Touch grass time! Fresh air, trees, and hanging out with family and friends.",
  "Dungeon Odyssey is peak! That's literally why the four of us exist here.",
  "NeetCode grinds and campus Java contests for fun (and a 2nd place trophy!).",
  "Always poking at new stacks and random side projects when bored.",
];

export function UnifiedPortfolio({ data }: UnifiedPortfolioProps) {
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(
    null
  );
  const [pitchBeat, setPitchBeat] = useState(0);
  const [prepHoverLine, setPrepHoverLine] = useState<string | null>(null);
  const [hexHoverLine, setHexHoverLine] = useState<string | null>(null);
  const [solHoverLine, setSolHoverLine] = useState<string | null>(null);
  const [mossHoverLine, setMossHoverLine] = useState<string | null>(null);
  const [photoMissing, setPhotoMissing] = useState(false);
  const [mobileProjectIdx, setMobileProjectIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const selectMobileProject = (idx: number) => {
    const wrapped = (idx + data.projects.length) % data.projects.length;
    setMobileProjectIdx(wrapped);
    const proj = data.projects[wrapped];
    if (proj) {
      setHexHoverLine(HEX_PROJECT_LINES[proj.id] ?? proj.plainEnglishStory);
    }
  };

  useEffect(() => {
    const id = setInterval(() => {
      setPitchBeat((b) => (b + 1) % 4);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      id="top"
      className="min-h-screen bg-white text-zinc-900 transition-colors duration-300 dark:bg-[#141416] dark:text-zinc-100"
    >
      <SlimeLoader />
      <SlimeCouncilBar ownerName={data.owner.name} />

      <main className="mx-auto max-w-5xl space-y-28 px-6 pb-28 pt-6 sm:space-y-36 sm:px-8 sm:pb-32 lg:space-y-44 lg:px-10 lg:pb-36 lg:pt-8">
        {/* ============================================================
            HERO — Direct, Minimalist Above-the-Fold
           ============================================================ */}
        <section id="hero" className="space-y-8">
          {/* Open Full-Width Roaming Slime Playground */}
          <HeroSlimePlayground />

          <div className="grid gap-10 md:grid-cols-12 md:items-center">
            <div className="space-y-6 md:col-span-7 lg:col-span-8">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400 sm:text-sm">
                  {data.owner.name} | {data.owner.role}
                </p>
                <h1 className="max-w-2xl text-[30px] font-bold leading-[1.14] tracking-tight text-zinc-950 dark:text-white sm:text-4xl lg:text-5xl">
                  {data.owner.headlineByMode.recruiter}
                </h1>
              </div>

              <p className="max-w-xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                BSIT junior and former Backend AI Intern at FlyRank AI. I enjoy
                turning ideas into working web, mobile, and game projects.
              </p>

              <div className="flex items-center gap-3 pt-2 sm:gap-5">
                <a
                  href={`mailto:${data.owner.email}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-zinc-950 sm:px-6 sm:py-3 sm:text-sm"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  Get in Touch
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                </a>
                <a
                  href="#hex"
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-full border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 transition hover:text-zinc-950 dark:border-white/12 dark:text-zinc-300 dark:hover:text-white sm:border-0 sm:px-0 sm:py-0 sm:text-sm sm:text-zinc-500 dark:sm:text-zinc-400"
                >
                  View Projects ↓
                </a>
              </div>
            </div>

            {/* Tablet & Desktop (md+) tall 4:5 rounded portrait card */}
            <div className="hidden md:col-span-5 md:flex md:justify-end lg:col-span-4">
              <div className="relative aspect-[4/5] w-full max-w-[240px] overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-100/80 shadow-sm dark:border-white/10 dark:bg-white/[0.03] lg:max-w-[260px]">
                {!photoMissing ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/images/profile.jpg"
                    alt={data.owner.name}
                    onError={() => setPhotoMissing(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
                    <span className="text-2xl font-bold tracking-tight text-zinc-400 dark:text-zinc-500">
                      JP
                    </span>
                    <span className="font-mono text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
                      Add your photo at
                      <br />
                      public/images/profile.jpg
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 1: PIP (Pink) — Quick Stats & Experience
           ============================================================ */}
        <section id="pip" className="scroll-mt-24 space-y-9 sm:space-y-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-pink-600 dark:text-pink-400">
                Prep · HR &amp; Experience
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                Track Record
              </h2>
            </div>
            <SectionSlimeBubble
              slimeId="recruiter"
              line="Quick overview of my background and experience."
              activeLine={prepHoverLine}
            />
          </div>

          {/* Unified 2x2 / 4-Col Stat Strip (single clean surface with hairline dividers) */}
          <div className="grid grid-cols-2 divide-x divide-y divide-zinc-200/80 overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-50/40 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.02] sm:grid-cols-4 sm:divide-y-0">
            {data.stats.map((stat) => {
              const line =
                PREP_STAT_LINES[stat.label] ?? `${stat.label}: ${stat.detail}`;
              const isSelected = prepHoverLine === line;
              return (
                <div
                  key={stat.label}
                  onMouseEnter={() => setPrepHoverLine(line)}
                  onMouseLeave={() => setPrepHoverLine(null)}
                  onClick={() =>
                    setPrepHoverLine((prev) => (prev === line ? null : line))
                  }
                  className={`cursor-pointer space-y-1 p-5 transition-colors duration-300 ease-out sm:cursor-default sm:p-6 ${
                    isSelected
                      ? "bg-pink-500/[0.08]"
                      : "hover:bg-pink-500/[0.05]"
                  }`}
                >
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    {stat.label}
                  </div>
                  <div className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
                    {stat.value}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Experience Cards */}
          <div className="space-y-5 sm:space-y-6">
            {data.experience.map((exp) => {
              const line = PREP_EXP_LINES[exp.id] ?? exp.storyNote;
              const isSelected = prepHoverLine === line;
              return (
                <div
                  key={exp.id}
                  onMouseEnter={() => setPrepHoverLine(line)}
                  onMouseLeave={() => setPrepHoverLine(null)}
                  onClick={() =>
                    setPrepHoverLine((prev) => (prev === line ? null : line))
                  }
                  className={`cursor-pointer rounded-3xl border p-5 transition-all duration-300 ease-out sm:cursor-default sm:p-7 ${
                    isSelected
                      ? "border-pink-400/60 bg-pink-500/[0.05] dark:border-pink-400/45"
                      : "border-zinc-200/80 bg-zinc-50/40 hover:border-pink-400/40 dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-pink-400/35"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Header row: Role + Period Pill */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-0.5">
                        <h3 className="text-base font-bold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                          {exp.role}
                        </h3>
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
                          {exp.company}
                        </p>
                      </div>

                      <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-zinc-200/80 bg-white/80 px-2.5 py-0.5 font-mono text-[11px] font-medium text-zinc-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
                        {exp.period}
                      </span>
                    </div>

                    {/* Impact Bullets */}
                    <ul className="space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {exp.impactBullets.slice(0, 2).map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pink-500/70 dark:bg-pink-400/70"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            SECTION 2: HEX (Indigo) — Unified Projects (2x2 + Drawer) & Stack
           ============================================================ */}
        <section id="hex" className="scroll-mt-24 space-y-9 sm:space-y-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#4b6cb7] dark:text-[#7aa2f7]">
                Hex · Tech &amp; Projects
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                Selected Work
              </h2>
            </div>
            <SectionSlimeBubble
              slimeId="engineer"
              line="Click any project and I'll walk you through how it was built."
              activeLine={hexHoverLine}
            />
          </div>

          {/* Mobile-first (<md): Interactive Swipeable Project Deck */}
          {(() => {
            const currentProj = data.projects[mobileProjectIdx] ?? data.projects[0];
            if (!currentProj) return null;
            return (
              <div className="md:hidden">
                {/* Swipeable Minimalist Project Card */}
                <div
                  onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
                  onTouchEnd={(e) => {
                    if (touchStartX === null) return;
                    const endX = e.changedTouches[0]?.clientX ?? touchStartX;
                    const delta = endX - touchStartX;
                    setTouchStartX(null);
                    if (Math.abs(delta) > 45) {
                      selectMobileProject(
                        delta < 0 ? mobileProjectIdx + 1 : mobileProjectIdx - 1
                      );
                    }
                  }}
                  className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-50/40 dark:border-white/10 dark:bg-white/[0.025]"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentProj.id}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => setActiveProject(currentProj)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveProject(currentProj);
                        }
                      }}
                      className="cursor-pointer space-y-5 p-6"
                    >
                      {/* Top Meta */}
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="font-semibold text-[#4b6cb7] dark:text-[#7aa2f7]">
                          {currentProj.variants.engineer.badge}
                        </span>
                        <span className="shrink-0 text-zinc-400 dark:text-zinc-500">
                          0{mobileProjectIdx + 1} / 0{data.projects.length}
                        </span>
                      </div>

                      {/* Title + Concise Headline */}
                      <div className="space-y-2">
                        <h3 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                          {currentProj.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {currentProj.variants.recruiter.headline}
                        </p>
                      </div>

                      {/* Minimal Action Row */}
                      <div className="flex items-center justify-between pt-2 text-xs font-semibold">
                        <span className="inline-flex items-center gap-1 text-[#4b6cb7] dark:text-[#7aa2f7]">
                          Walkthrough <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                        <a
                          href={currentProj.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                        >
                          Repo <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Bottom Swipe / Prev-Next Bar */}
                  <div className="flex items-center justify-between border-t border-zinc-200/70 px-5 py-3.5 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => selectMobileProject(mobileProjectIdx - 1)}
                      aria-label="Previous project"
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-500 transition active:scale-95 dark:text-zinc-400"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>

                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      {data.projects.map((p, idx) => (
                        <span
                          key={p.id}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === mobileProjectIdx
                              ? "w-5 bg-[#4b6cb7] dark:bg-[#7aa2f7]"
                              : "w-1.5 bg-zinc-300 dark:bg-zinc-600"
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => selectMobileProject(mobileProjectIdx + 1)}
                      aria-label="Next project"
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-500 transition active:scale-95 dark:text-zinc-400"
                    >
                      Next
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Tablet & Desktop (md+): Clean 2x2 Minimal Cards */}
          <div className="hidden gap-6 md:grid md:grid-cols-2">
            {data.projects.map((project) => (
              <div
                key={project.id}
                onClick={() => setActiveProject(project)}
                onMouseEnter={() =>
                  setHexHoverLine(
                    HEX_PROJECT_LINES[project.id] ?? project.plainEnglishStory
                  )
                }
                onMouseLeave={() => setHexHoverLine(null)}
                onFocus={() =>
                  setHexHoverLine(
                    HEX_PROJECT_LINES[project.id] ?? project.plainEnglishStory
                  )
                }
                onBlur={() => setHexHoverLine(null)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveProject(project);
                  }
                }}
                className="group flex cursor-pointer flex-col justify-between rounded-3xl border border-zinc-200/80 bg-zinc-50/40 p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#4b6cb7]/60 dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-[#7aa2f7]/55 sm:p-7"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-zinc-400 dark:text-zinc-500">
                    <span className="font-mono font-semibold text-[#4b6cb7] dark:text-[#7aa2f7]">
                      {project.variants.engineer.badge}
                    </span>
                    <span>{project.year}</span>
                  </div>

                  <h3 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                    {project.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {project.variants.recruiter.headline}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/70 pt-4 dark:border-white/10">
                  <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {project.techStack.slice(0, 3).join(" · ")}
                  </span>

                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <span className="text-[#4b6cb7] transition group-hover:translate-x-0.5 dark:text-[#7aa2f7]">
                      Details →
                    </span>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-0.5 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                      aria-label={`View ${project.title} repository`}
                    >
                      Repo <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================
            SECTION 3: SOL (White) — Minimalist Services
           ============================================================ */}
        <section id="sol" className="scroll-mt-24 space-y-9 sm:space-y-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                Sol · Systems &amp; Client Focus
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                How I Can Help
              </h2>
            </div>
            <SectionSlimeBubble
              slimeId="client"
              line="Straightforward scope, clear timelines, clean handoff."
              activeLine={solHoverLine}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {data.services.map((service) => {
              const line = SOL_SERVICE_LINES[service.id] ?? service.idealFor;
              return (
                <div
                  key={service.id}
                  onMouseEnter={() => setSolHoverLine(line)}
                  onMouseLeave={() => setSolHoverLine(null)}
                  onClick={() =>
                    setSolHoverLine((prev) => (prev === line ? null : line))
                  }
                  className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-zinc-50/40 p-6 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-zinc-400/70 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/30 sm:p-7"
                >
                <div className="space-y-3">
                  <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                    {service.timeline}
                  </span>
                  <h3 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                    {service.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {service.idealFor}
                  </p>
                </div>

                <a
                  href={`mailto:${data.owner.email}?subject=${encodeURIComponent(
                    service.title
                  )}`}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-zinc-950 hover:underline dark:text-white"
                >
                  Inquire <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            SECTION 4: MOSS (Emerald) — Compact Off-the-Clock Strip
           ============================================================ */}
        <section id="moss" className="scroll-mt-24 space-y-9 sm:space-y-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
                Moss · Casual Side
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                Outside of Code
              </h2>
            </div>
            <SectionSlimeBubble
              slimeId="curious"
              line="All work and no moss makes a dull slime!"
              activeLine={mossHoverLine}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2 md:gap-6">
            {data.hobbies.map((hobby, index) => {
              const line = MOSS_HOBBY_LINES[index] ?? hobby.description;
              return (
                <div
                  key={hobby.title}
                  onMouseEnter={() => setMossHoverLine(line)}
                  onMouseLeave={() => setMossHoverLine(null)}
                  onClick={() =>
                    setMossHoverLine((prev) => (prev === line ? null : line))
                  }
                  className="flex cursor-pointer items-start gap-4 rounded-3xl border border-zinc-200/80 bg-zinc-50/40 p-6 transition-all duration-300 ease-out hover:border-emerald-400/50 dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-emerald-400/40 sm:cursor-default sm:p-7"
                >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                    HOBBY_BADGE_STYLES[index % HOBBY_BADGE_STYLES.length]
                  }`}
                >
                  <HobbyIcon index={index} className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                    {hobby.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {hobby.description}
                  </p>
                </div>
              </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================
            CLOSING CTA — "Act normal, we got a client!" Slime Lineup
           ============================================================ */}
        <section
          id="contact"
          className="relative scroll-mt-24 overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-50/60 p-7 dark:border-white/10 dark:bg-white/[0.02] sm:p-10 lg:p-14"
        >
          <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div className="max-w-lg space-y-4 sm:space-y-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                Contact
              </p>
              <h2 className="text-2xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white sm:text-3xl lg:text-4xl">
                Got a project, role, or idea?
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Drop me an email. I usually reply within a day.
              </p>
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <a
                  href={`mailto:${data.owner.email}`}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-zinc-950 sm:w-auto"
                >
                  <Mail className="h-4 w-4" />
                  Get in Touch
                  <ArrowRight className="h-4 w-4" />
                </a>
                <span className="break-all text-center text-xs text-zinc-500 dark:text-zinc-400 sm:text-left">
                  {data.owner.email}
                </span>
              </div>
            </div>

            {/* Bottom-right: Looping client-pitch slime lineup */}
            <div className="flex flex-col items-center self-center pt-10 lg:items-end lg:self-end">
              <div className="flex origin-bottom scale-[0.82] items-end gap-1 sm:scale-100 sm:gap-2">
                {/* Sol */}
                <div className="relative flex flex-col items-center">
                  <AnimatePresence>
                    {pitchBeat === 0 && (
                      <motion.div
                        key="bubble-sol"
                        initial={{ opacity: 0, y: 4, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -3, scale: 0.94 }}
                        transition={{ duration: 0.18 }}
                        className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)] sm:left-1/2 sm:-translate-x-1/2"
                      >
                        Act normal. Very professional.
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-[6px] left-7 h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900 sm:left-1/2 sm:-translate-x-1/2"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <motion.div
                    animate={{ y: [0, 2, 0] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <SlimeAvatar
                      slimeId="client"
                      size={72}
                      mood="client_pitch"
                      onPoke={() => setPitchBeat(0)}
                    />
                  </motion.div>
                </div>

                {/* Prep */}
                <div className="relative flex flex-col items-center">
                  <AnimatePresence>
                    {pitchBeat === 1 && (
                      <motion.div
                        key="bubble-prep"
                        initial={{ opacity: 0, y: 4, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -3, scale: 0.94 }}
                        transition={{ duration: 0.18 }}
                        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)]"
                      >
                        HI!! WE&apos;RE SO READY!! :D
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-[6px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <motion.div
                    animate={{ y: [0, -4.5, 0], rotate: [-1.8, 1.8, -1.8] }}
                    transition={{ duration: 0.85, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <SlimeAvatar
                      slimeId="recruiter"
                      size={72}
                      mood="client_pitch"
                      onPoke={() => setPitchBeat(1)}
                    />
                  </motion.div>
                </div>

                {/* Hex */}
                <div className="relative flex flex-col items-center">
                  <AnimatePresence>
                    {pitchBeat === 2 && (
                      <motion.div
                        key="bubble-hex"
                        initial={{ opacity: 0, y: 4, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -3, scale: 0.94 }}
                        transition={{ duration: 0.18 }}
                        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)]"
                      >
                        Moss... please stop.
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-[6px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <motion.div
                    animate={{ x: [-1, 1, -1, 0], y: [0, -1, 0] }}
                    transition={{ duration: 0.48, repeat: Infinity, repeatDelay: 1.2 }}
                  >
                    <SlimeAvatar
                      slimeId="engineer"
                      size={72}
                      mood="client_pitch"
                      onPoke={() => setPitchBeat(2)}
                    />
                  </motion.div>
                </div>

                {/* Moss */}
                <div className="relative flex flex-col items-center">
                  <AnimatePresence>
                    {pitchBeat === 3 && (
                      <motion.div
                        key="bubble-moss"
                        initial={{ opacity: 0, y: 4, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -3, scale: 0.94 }}
                        transition={{ duration: 0.18 }}
                        className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)]"
                      >
                        wheeee!!
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-[6px] right-7 h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <motion.div
                    animate={{
                      y: [0, -15, 0, -9, 0],
                      rotate: [0, -11, 11, -7, 0],
                    }}
                    transition={{ duration: 1.95, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <SlimeAvatar
                      slimeId="curious"
                      size={72}
                      mood="client_pitch"
                      onPoke={() => setPitchBeat(3)}
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PortfolioFooter data={data} />

      <ProjectWalkthroughModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </div>
  );
}
