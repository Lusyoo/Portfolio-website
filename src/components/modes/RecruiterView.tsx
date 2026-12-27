"use client";

import React from "react";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";
import { PortfolioClosing } from "@/components/PortfolioClosing";

interface RecruiterViewProps {
  data: PortfolioData;
}

export function RecruiterView({ data }: RecruiterViewProps) {
  return (
    <div className="min-h-screen bg-white text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
      <main className="mx-auto max-w-5xl space-y-28 px-6 py-16 sm:px-10 sm:py-24">
        {/* Level 1: Open Editorial Hero */}
        <section id="hero" className="space-y-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-9">
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-2 font-semibold text-pink-600 dark:text-pink-400">
                  <span className="h-2 w-2 rounded-full bg-pink-500" />
                  {data.owner.availability}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {data.owner.location}
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
                  {data.owner.name} · {data.owner.role}
                </p>
                <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
                  {data.owner.headlineByMode.recruiter}
                </h1>
              </div>

              <p className="max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
                {data.owner.pitchByMode.recruiter}
              </p>

              <div className="pt-2">
                <a
                  href={`mailto:${data.owner.email}`}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-pink-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-pink-400 dark:hover:text-zinc-950"
                >
                  <Mail className="h-4 w-4" />
                  Schedule an Intro
                </a>
              </div>
            </div>

            <div className="hidden justify-end lg:col-span-3 lg:flex">
              <SlimeAvatar slimeId="recruiter" size={120} expression="idle" />
            </div>
          </div>

          {/* Clean Minimalist Stat Strip */}
          <div className="grid grid-cols-2 gap-8 border-y border-zinc-200/80 py-10 dark:border-white/10 sm:grid-cols-4">
            {data.stats.map((stat) => (
              <div key={stat.label} className="space-y-1">
                <div className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {stat.value}
                </div>
                <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  {stat.label}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-500">
                  {stat.detail}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Level 2: Highlighted Projects */}
        <section id="projects" className="scroll-mt-24 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-pink-600 dark:text-pink-400">
              Selected Impact
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Shipped Work
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {data.projects.map((project) => {
              const v = project.variants.recruiter;
              return (
                <article
                  key={project.id}
                  id={`project-${project.id}`}
                  className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-zinc-50/40 p-8 transition hover:border-pink-300 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-pink-500/40"
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-semibold text-pink-600 dark:text-pink-400">
                        {v.badge}
                      </span>
                      <span>
                        {project.year} · {project.role}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                        {project.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {v.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 border-y border-zinc-200/70 py-4 dark:border-white/10">
                      {project.metrics.map((m) => (
                        <div key={m.label}>
                          <span className="text-sm font-bold text-zinc-950 dark:text-white">
                            {m.value}
                          </span>{" "}
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            {m.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <ul className="space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {v.highlights.slice(0, 2).map((bullet) => (
                        <li key={bullet}>— {bullet}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex items-center justify-between pt-2">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {project.techStack.slice(0, 3).join(" · ")}
                    </span>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:text-pink-600 dark:text-zinc-200 dark:hover:text-pink-400"
                    >
                      View Repo <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Level 2: Experience Timeline */}
        <section id="experience" className="scroll-mt-24 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-pink-600 dark:text-pink-400">
              Career Track
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Experience
            </h2>
          </div>

          <div className="divide-y divide-zinc-200/80 border-t border-zinc-200/80 dark:divide-white/10 dark:border-white/10">
            {data.experience.map((exp) => (
              <div
                key={exp.id}
                className="grid gap-6 py-10 lg:grid-cols-12"
              >
                <div className="space-y-1 lg:col-span-4">
                  <div className="text-xs font-semibold text-zinc-400 dark:text-zinc-500">
                    {exp.period}
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                    {exp.role}
                  </h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {exp.company} · {exp.location}
                  </p>
                </div>

                <ul className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 lg:col-span-8">
                  {exp.impactBullets.map((b) => (
                    <li key={b}>— {b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Level 2: Verified Technical Stack */}
        <section id="skills" className="scroll-mt-24 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-pink-600 dark:text-pink-400">
              Capabilities
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Technical Stack
            </h2>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {data.skills.map((group) => (
              <div key={group.category} className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
                  {group.category}
                </h3>
                <ul className="space-y-3">
                  {group.items.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex items-baseline justify-between gap-4 border-b border-zinc-100 pb-2.5 dark:border-white/5"
                    >
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {skill.name}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {skill.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <PortfolioClosing data={data} mode="recruiter" />
      </main>
    </div>
  );
}
