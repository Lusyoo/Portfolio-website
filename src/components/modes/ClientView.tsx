"use client";

import React from "react";
import { ArrowRight, Mail } from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";
import { PortfolioClosing } from "@/components/PortfolioClosing";

interface ClientViewProps {
  data: PortfolioData;
}

export function ClientView({ data }: ClientViewProps) {
  return (
    <div className="min-h-screen bg-white text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
      <main className="mx-auto max-w-5xl space-y-28 px-6 py-16 sm:px-10 sm:py-24">
        {/* Level 1: Gallery Studio Hero */}
        <section
          id="hero"
          className="grid gap-10 lg:grid-cols-12 lg:items-center"
        >
          <div className="space-y-6 lg:col-span-9">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
              Founder &amp; Studio Partner · {data.owner.availability}
            </p>

            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
              {data.owner.headlineByMode.client}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
              {data.owner.pitchByMode.client}
            </p>

            <div className="pt-2">
              <a
                href={`mailto:${data.owner.email}?subject=Project%20Inquiry`}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Mail className="h-4 w-4" />
                Start a Conversation
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="hidden justify-end lg:col-span-3 lg:flex">
            <SlimeAvatar slimeId="client" size={120} expression="idle" />
          </div>
        </section>

        {/* Level 2: Case Studies */}
        <section id="projects" className="scroll-mt-24 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
              Selected Outcomes
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Software built to move real metrics
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {data.projects.map((project) => {
              const v = project.variants.client;
              return (
                <article
                  key={project.id}
                  id={`project-${project.id}`}
                  className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-zinc-50/40 p-8 transition hover:border-zinc-400 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/25 sm:p-9"
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                        {v.badge}
                      </span>
                      <span>{project.year}</span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                        {project.title}
                      </h3>
                      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        {v.headline}
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {project.roiSummary}
                    </p>

                    <div className="grid grid-cols-3 gap-4 border-y border-zinc-200/80 py-5 dark:border-white/10">
                      {project.metrics.map((m) => (
                        <div key={m.label}>
                          <div className="text-lg font-bold text-zinc-950 dark:text-white">
                            {m.value}
                          </div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <ul className="space-y-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {v.highlights.slice(0, 2).map((h) => (
                        <li key={h}>— {h}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Level 2: Services & Sprints */}
        <section id="services" className="scroll-mt-24 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
              Engagements
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Clear scopes. Fast delivery.
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {data.services.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-zinc-50/40 p-8 dark:border-white/10 dark:bg-white/[0.02]"
              >
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    {service.timeline}
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                    {service.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {service.idealFor}
                  </p>
                  <ul className="space-y-2.5 pt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {service.deliverables.map((d) => (
                      <li key={d}>— {d}</li>
                    ))}
                  </ul>
                </div>

                <a
                  href={`mailto:${data.owner.email}?subject=${encodeURIComponent(
                    service.title
                  )}`}
                  className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950 hover:underline dark:text-white"
                >
                  Inquire <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            ))}
          </div>
        </section>

        <PortfolioClosing data={data} mode="client" />
      </main>
    </div>
  );
}
