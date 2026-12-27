"use client";

import React from "react";
import Link from "next/link";
import { Home } from "lucide-react";
import type { SlimeId } from "@/types/portfolio";
import { SLIMES } from "@/lib/slimes";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";
import { ThemeToggle } from "@/components/ThemeProvider";

interface SlimeCouncilBarProps {
  activeMode: SlimeId;
}

const NAV_LINKS_BY_MODE: Record<SlimeId, { label: string; href: string }[]> = {
  recruiter: [
    { label: "Work", href: "#projects" },
    { label: "Experience", href: "#experience" },
    { label: "Stack", href: "#skills" },
    { label: "Contact", href: "#contact" },
  ],
  engineer: [
    { label: "Projects", href: "#projects" },
    { label: "Stack", href: "#skills" },
    { label: "Contact", href: "#contact" },
  ],
  client: [
    { label: "Outcomes", href: "#projects" },
    { label: "Services", href: "#services" },
    { label: "Contact", href: "#contact" },
  ],
  curious: [
    { label: "Projects", href: "#projects" },
    { label: "Hobbies", href: "#hobbies" },
    { label: "Contact", href: "#contact" },
  ],
};

export function SlimeCouncilBar({ activeMode }: SlimeCouncilBarProps) {
  const slime = SLIMES[activeMode];
  const navLinks = NAV_LINKS_BY_MODE[activeMode];

  return (
    <header
      id="top"
      className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 text-zinc-900 backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3.5 sm:px-10">
        {/* Left: Home button + Active Slime Guide */}
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-1.5 text-xs font-semibold transition hover:bg-zinc-100 dark:border-white/15 dark:hover:bg-white/10"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>

          <div
            aria-hidden="true"
            className="hidden h-4 w-px bg-zinc-200 dark:bg-white/10 sm:block"
          />

          <div className="flex min-w-0 items-center gap-2.5">
            <SlimeAvatar
              slimeId={activeMode}
              size={32}
              expression="idle"
              interactive={false}
            />
            <span className="truncate text-sm font-semibold">{slime.name}</span>
            <span className="hidden truncate text-xs text-zinc-400 dark:text-zinc-500 lg:inline">
              · {slime.visitorLabel}
            </span>
          </div>
        </div>

        {/* Center: Descriptive Section Navigation */}
        <nav
          aria-label="Page sections"
          className="hidden items-center gap-6 md:flex"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium text-zinc-500 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Dark/Light toggle */}
        <ThemeToggle />
      </div>
    </header>
  );
}
