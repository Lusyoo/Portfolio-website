"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import type { PortfolioProject } from "@/types/portfolio";
import { playSlimeVoice } from "@/lib/slimeVoice";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";

interface ProjectWalkthroughModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

const STEP_LABELS = [
  { id: "architecture", label: "Architecture" },
  { id: "tradeoffs", label: "Trade-offs" },
  { id: "highlights", label: "Highlights" },
] as const;

const HEX_LINES_BY_PROJECT: Record<string, [string, string, string]> = {
  alumnity: [
    "Alumnity had to work even when school venue Wi-Fi dies, so we wired IndexedDB caching right under Ionic and Supabase.",
    "Going offline-first meant accepting eventual sync when volunteers reconnect, which beats holding up a line at the door.",
    "The star-schema analytics and daily automated pg_dump backups are my favorite parts of this one.",
  ],
  kitafix: [
    "Four student teams on one repo gets chaotic fast, so we split KitaFix into separate Angular libraries with a shared DB contract.",
    "Forcing teams to talk only through the database and generated types slowed setup a bit, but saved us from endless merge conflicts.",
    "Generated TypeScript contracts, per-table RLS, and Vitest running on every PR kept the whole thing from breaking.",
  ],
  scholarch: [
    "Scholarch splits into a plain JS client and an Express 5 API talking to MongoDB for proposals, accounts, and CSV imports.",
    "Keeping the client and server decoupled made the routes easy to test, and Mongoose gave us room for flexible proposal fields.",
    "Streaming file uploads with Multer and batch CSV parsing did most of the heavy lifting here.",
  ],
  urlshorty: [
    "UrlShorty is a clean Spring Boot 4 API: controller, service, repository, DTOs, and a global exception handler.",
    "I started with H2 in-memory so anyone can run it right away, while keeping JPA ready to swap straight into PostgreSQL.",
    "Duplicate URL checks, collision handling, and clean 200/201/400 status codes keep the API predictable.",
  ],
};

const DEFAULT_HEX_LINES: [string, string, string] = [
  "Here's how the system is set up.",
  "Every build has trade-offs. Here's what we picked.",
  "A few technical bits worth noting.",
];

export function ProjectWalkthroughModal({
  project,
  onClose,
}: ProjectWalkthroughModalProps) {
  const [step, setStep] = useState(0);
  const [showStack, setShowStack] = useState(false);

  useEffect(() => {
    if (project) {
      setStep(0);
      setShowStack(false);
      playSlimeVoice("engineer", 2, "soft");
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") handleStep(Math.min(STEP_LABELS.length - 1, step + 1));
      if (e.key === "ArrowLeft") handleStep(Math.max(0, step - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, step, onClose]);

  const handleStep = (next: number) => {
    if (next === step) return;
    setStep(next);
    playSlimeVoice("engineer", 1, "soft");
  };

  const hexLines = project
    ? HEX_LINES_BY_PROJECT[project.id] || DEFAULT_HEX_LINES
    : DEFAULT_HEX_LINES;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-2 backdrop-blur-sm sm:items-center sm:p-6"
        >
          <motion.div
            key="project-modal-card"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#faf9f6] text-zinc-900 shadow-2xl dark:border-white/12 dark:bg-[#141416] dark:text-zinc-100 sm:max-h-[88vh] sm:rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 px-6 py-5 dark:border-white/10 sm:px-8 sm:py-6">
              <div className="min-w-0 space-y-2">
                <h3 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                  {project.title}
                </h3>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowStack((v) => !v)}
                    aria-expanded={showStack}
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                  >
                    <span>
                      {showStack
                        ? "Hide stack"
                        : `Tech stack (${project.techStack.length})`}
                    </span>
                    <span aria-hidden="true">{showStack ? "▴" : "▾"}</span>
                  </button>

                  <AnimatePresence initial={false}>
                    {showStack && (
                      <motion.div
                        key="tech-stack-pills"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-wrap gap-1.5 pt-1.5">
                          {project.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-zinc-200/80 bg-zinc-100/70 px-2.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/12 dark:bg-white/[0.06] dark:text-zinc-200"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project walkthrough"
                className="shrink-0 rounded-full p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body: Clean Hex Walkthrough + Minimal Underline Tabs */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 sm:px-8">
              {/* Hex commentary */}
              <div className="flex items-start gap-3.5 rounded-2xl bg-zinc-100/80 px-4 py-3.5 dark:bg-white/[0.04] sm:items-center">
                <div className="shrink-0">
                  <SlimeAvatar
                    slimeId="engineer"
                    size={50}
                    action={step === 0 ? "inspect" : "idle"}
                    onPoke={() => playSlimeVoice("engineer", 2)}
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Hex
                  </div>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={`${project.id}-hex-${step}`}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="text-xs font-medium leading-relaxed text-zinc-800 dark:text-zinc-200 sm:text-sm"
                    >
                      &ldquo;{hexLines[step]}&rdquo;
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              {/* Clean Single-Line Underline Tabs */}
              <div
                role="tablist"
                aria-label="Project walkthrough steps"
                className="flex border-b border-zinc-200/80 dark:border-white/10"
              >
                {STEP_LABELS.map((s, idx) => {
                  const isActive = step === idx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleStep(idx)}
                      className={`relative flex-1 whitespace-nowrap pb-3 text-center text-xs font-semibold transition sm:text-sm ${
                        isActive
                          ? "text-zinc-950 dark:text-white"
                          : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                      }`}
                    >
                      {s.label}
                      {isActive && (
                        <motion.span
                          layoutId="walkthrough-tab-underline"
                          className="absolute inset-x-0 -bottom-px h-0.5 bg-zinc-950 dark:bg-white"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Open, Breathable Step Content (no extra nested box) */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${project.id}-${step}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-[100px] text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                >
                  {step === 0 && <p>{project.architectureNotes}</p>}
                  {step === 1 && <p>{project.tradeoffs}</p>}
                  {step === 2 && (
                    <ul className="space-y-3">
                      {project.variants.engineer.highlights.map((h) => (
                        <li key={h}>• {h}</li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Compact Metrics Row */}
              <div className="grid grid-cols-3 gap-4 border-t border-zinc-200/80 pt-5 dark:border-white/10">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-sm font-bold text-zinc-950 dark:text-white sm:text-base">
                      {m.value}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clean Single-Row Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200/80 px-6 py-4 dark:border-white/10 sm:px-8">
              {project.liveUrl && project.liveUrl !== project.repoUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-100 dark:border-white/15 dark:text-zinc-100 dark:hover:bg-white/10"
                >
                  Live Demo <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2 text-xs font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-zinc-950"
              >
                View Repo <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
