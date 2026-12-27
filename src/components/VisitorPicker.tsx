"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { SlimeId } from "@/types/portfolio";
import { SLIMES, SLIME_ORDER } from "@/lib/slimes";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";
import { ThemeToggle, useTheme } from "@/components/ThemeProvider";

export function VisitorPicker() {
  const [hoveredId, setHoveredId] = useState<SlimeId | null>(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const activeAccent = hoveredId ? SLIMES[hoveredId].primaryColor : "#ec4899";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white px-6 py-20 text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      {/* Top-right Dark/Light Mode Toggle */}
      <div className="absolute right-6 top-6 z-20 sm:right-8 sm:top-8">
        <ThemeToggle />
      </div>

      {/* Subtle ambient glow responding to hovered slime */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{
          background: `radial-gradient(560px circle at 50% 35%, ${activeAccent}${
            isDark ? "14" : "0f"
          }, transparent 72%)`,
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl space-y-16">
        <header className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
            Who&apos;s Visiting?
          </h1>
        </header>

        <section
          aria-label="Choose your visitor role"
          className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4"
        >
          {SLIME_ORDER.map((id) => {
            const slime = SLIMES[id];
            const isHovered = hoveredId === id;
            const isWhiteSlime = id === "client";

            return (
              <Link
                key={id}
                href={`/portfolio?mode=${id}`}
                onMouseEnter={() => setHoveredId(id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === id ? null : prev))
                }
                onFocus={() => setHoveredId(id)}
                onBlur={() =>
                  setHoveredId((prev) => (prev === id ? null : prev))
                }
                className={`group relative flex flex-col items-center justify-center rounded-3xl border px-6 py-10 text-center transition-all duration-200 focus:outline-none ${
                  isHovered
                    ? "-translate-y-1.5 border-zinc-900/20 bg-zinc-50/80 dark:border-white/25 dark:bg-white/[0.04]"
                    : "border-zinc-200/80 bg-transparent hover:border-zinc-300 dark:border-white/10 dark:hover:border-white/20"
                }`}
                style={
                  isHovered
                    ? {
                        boxShadow:
                          isWhiteSlime && !isDark
                            ? "0 0 0 1.5px #18181b, 0 20px 40px -18px rgba(24,24,27,0.16)"
                            : `0 0 0 1.5px ${slime.primaryColor}, 0 20px 40px -18px ${slime.accentGlow}`,
                      }
                    : undefined
                }
              >
                <div className="mb-5">
                  <SlimeAvatar
                    slimeId={id}
                    size={112}
                    expression="idle"
                    hovered={isHovered}
                    interactive={false}
                  />
                </div>

                <span className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                  {slime.name}
                </span>

                <span className="mt-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {slime.visitorLabel}
                </span>
              </Link>
            );
          })}
        </section>
      </div>
    </main>
  );
}
