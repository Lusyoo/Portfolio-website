"use client";

import React, { useState } from "react";
import { FileCode2, GitBranch } from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";
import { PortfolioClosing } from "@/components/PortfolioClosing";

interface EngineerViewProps {
  data: PortfolioData;
}

export function EngineerView({ data }: EngineerViewProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    data.projects[0].id
  );

  const activeProject =
    data.projects.find((p) => p.id === selectedProjectId) || data.projects[0];

  return (
    <div className="min-h-screen bg-white text-zinc-900 transition-colors duration-300 dark:bg-[#0b0e14] dark:text-zinc-200">
      <main className="mx-auto max-w-5xl space-y-24 px-6 py-16 sm:px-10 sm:py-24">
        {/* Level 1: Minimal Terminal Hero */}
        <section
          id="hero"
          className="grid gap-10 lg:grid-cols-12 lg:items-center"
        >
          <div className="space-y-6 lg:col-span-9">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-indigo-600 dark:text-indigo-400">
              <span>$ cat ./README.md</span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <GitBranch className="h-3.5 w-3.5" /> main
              </span>
            </div>

            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
              {data.owner.headlineByMode.engineer}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
              {data.owner.pitchByMode.engineer}
            </p>
          </div>

          <div className="hidden justify-end lg:col-span-3 lg:flex">
            <SlimeAvatar slimeId="engineer" size={120} expression="idle" />
          </div>
        </section>

        {/* Level 2: Clean Spacious Workbench */}
        <section id="projects" className="scroll-mt-24 space-y-10">
          <div className="space-y-2">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
              System Architecture
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Projects &amp; Trade-offs
            </h2>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left File List */}
            <aside className="space-y-2 lg:col-span-4">
              {data.projects.map((project) => {
                const isSelected = activeProject.id === project.id;
                return (
                  <button
                    key={project.id}
                    id={`project-${project.id}`}
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    className={`flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-left font-mono text-xs transition ${
                      isSelected
                        ? "bg-indigo-50 text-indigo-900 ring-1 ring-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-400/40"
                        : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-100"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <FileCode2 className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
                      <span className="truncate font-semibold">
                        {project.id}.ts
                      </span>
                    </span>
                    <span className="text-[11px] opacity-60">
                      {project.year}
                    </span>
                  </button>
                );
              })}
            </aside>

            {/* Right Architecture Details */}
            <div className="space-y-8 rounded-3xl border border-zinc-200/80 bg-zinc-50/50 p-8 dark:border-white/10 dark:bg-white/[0.02] sm:p-10 lg:col-span-8">
              <div className="space-y-3 border-b border-zinc-200/80 pb-6 dark:border-white/10">
                <div className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {activeProject.variants.engineer.badge}
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {activeProject.title}
                </h3>
                <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {activeProject.techStack.join(" · ")}
                </div>
              </div>

              <div className="space-y-8">
                <div className="space-y-2">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    01. Architecture
                  </h4>
                  <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
                    {activeProject.architectureNotes}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    02. Trade-offs
                  </h4>
                  <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
                    {activeProject.tradeoffs}
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    03. Key Details
                  </h4>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {activeProject.variants.engineer.highlights.map((h) => (
                      <li key={h}>→ {h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Level 2: Stack Matrix */}
        <section id="skills" className="scroll-mt-24 space-y-8 border-t border-zinc-200/80 pt-16 dark:border-white/10">
          <div className="space-y-2">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
              Tooling
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Stack Matrix
            </h2>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {data.skills
              .flatMap((g) => g.items)
              .map((s) => (
                <span
                  key={s.name}
                  className="rounded-full border border-zinc-200 px-4 py-1.5 font-mono text-xs text-zinc-700 dark:border-white/10 dark:text-zinc-300"
                >
                  {s.name}
                </span>
              ))}
          </div>
        </section>

        <PortfolioClosing data={data} mode="engineer" />
      </main>
    </div>
  );
}
