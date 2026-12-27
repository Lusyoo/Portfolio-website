"use client";

import React, { useState } from "react";
import type { PortfolioData, SlimeId } from "@/types/portfolio";
import { SLIMES, SLIME_ORDER } from "@/lib/slimes";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";
import { PortfolioClosing } from "@/components/PortfolioClosing";

interface CuriousViewProps {
  data: PortfolioData;
  onSelectMode: (mode: SlimeId) => void;
}

const POKE_LINES: Record<SlimeId, string[]> = {
  recruiter: [
    "Hey! Don't squish my resume clipboard!",
    "Boop! Want to see the 64% latency drop?",
  ],
  engineer: [
    "...please refrain from poking the systems architect.",
    "Careful, you're perturbing my spring-damper physics.",
  ],
  client: [
    "Squishy, sure—but still shipping on schedule.",
    "Every poke is on the house!",
  ],
  curious: [
    "Hehe, squishy! Try poking the others too!",
    "Welcome to the Slime Council tavern!",
  ],
};

export function CuriousView({ data, onSelectMode }: CuriousViewProps) {
  const [pokeMessage, setPokeMessage] = useState<string>(
    "Click any slime to poke them."
  );

  const handlePoke = (id: SlimeId) => {
    const lines = POKE_LINES[id];
    const line = lines[Math.floor(Math.random() * lines.length)];
    setPokeMessage(`${SLIMES[id].name}: "${line}"`);
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 transition-colors duration-300 dark:bg-[#0b1210] dark:text-emerald-50">
      <main className="mx-auto max-w-5xl space-y-28 px-6 py-16 sm:px-10 sm:py-24">
        {/* Level 1: Airy Storybook Hero + Slime Playground */}
        <section
          id="hero"
          className="grid gap-12 lg:grid-cols-12 lg:items-center"
        >
          <div className="space-y-6 lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
              Plain-English Storybook
            </p>

            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
              {data.owner.headlineByMode.curious}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-600 dark:text-emerald-100/75 sm:text-lg">
              {data.owner.pitchByMode.curious}
            </p>
          </div>

          <div
            id="playground"
            className="space-y-5 rounded-3xl border border-emerald-200/70 bg-emerald-50/40 p-7 dark:border-emerald-500/20 dark:bg-white/[0.02] lg:col-span-5"
          >
            <div className="grid grid-cols-2 gap-4">
              {SLIME_ORDER.map((id) => (
                <div
                  key={id}
                  className="flex flex-col items-center rounded-2xl p-2 text-center"
                >
                  <SlimeAvatar
                    slimeId={id}
                    size={84}
                    expression={id === "curious" ? "excited" : "idle"}
                    onPoke={() => handlePoke(id)}
                  />
                  <button
                    type="button"
                    onClick={() => onSelectMode(id)}
                    className="mt-1.5 text-xs font-semibold text-zinc-900 hover:underline dark:text-white"
                  >
                    {SLIMES[id].name}
                  </button>
                </div>
              ))}
            </div>

            <p className="border-t border-emerald-200/70 pt-4 text-center text-xs leading-relaxed text-emerald-800 dark:border-white/10 dark:text-emerald-200/80">
              {pokeMessage}
            </p>
          </div>
        </section>

        {/* Level 2: Cleared Quests */}
        <section id="projects" className="scroll-mt-24 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
              Adventure Log
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Projects in Plain English
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {data.projects.map((project) => {
              const v = project.variants.curious;
              return (
                <article
                  key={project.id}
                  id={`project-${project.id}`}
                  className="space-y-5 rounded-3xl border border-zinc-200/80 bg-zinc-50/40 p-8 transition hover:border-emerald-400 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-emerald-400/40"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {v.badge}
                    </span>
                    <span>{project.year}</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                      {project.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {project.plainEnglishStory}
                    </p>
                  </div>

                  <ul className="space-y-2 border-t border-zinc-200/70 pt-4 text-sm leading-relaxed text-zinc-600 dark:border-white/10 dark:text-emerald-100/75">
                    {v.highlights.slice(0, 2).map((h) => (
                      <li key={h}>— {h}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* Level 2: Hobbies */}
        <section id="hobbies" className="scroll-mt-24 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
              Off the Clock
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Side Quests &amp; Hobbies
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {data.hobbies.map((hobby) => (
              <div key={hobby.title} className="space-y-2.5">
                <div className="text-2xl">{hobby.emoji}</div>
                <h3 className="text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                  {hobby.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {hobby.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <PortfolioClosing data={data} mode="curious" />
      </main>
    </div>
  );
}
