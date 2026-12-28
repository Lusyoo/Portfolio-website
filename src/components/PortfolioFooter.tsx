"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import type { PortfolioData, SlimeId } from "@/types/portfolio";
import { SLIME_ORDER } from "@/lib/slimes";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";

interface PortfolioFooterProps {
  data: PortfolioData;
}

const FAREWELL_LINES: Record<SlimeId, string[]> = {
  recruiter: ["Come back soon!", "Thanks for visiting!", "See you next time!"],
  engineer: ["Zero console errors.", "Clean exit.", "Check the repos."],
  client: ["Always open to talk.", "Let's build something.", "Reach out anytime."],
  curious: ["Bye-bye!!", "Don't forget to email!", "Wait, poke me again!"],
};

const SECTION_LINKS = [
  { label: "Experience", href: "#pip" },
  { label: "Projects", href: "#hex" },
  { label: "Services", href: "#sol" },
  { label: "About", href: "#moss" },
];

export function PortfolioFooter({ data }: PortfolioFooterProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeSlime, setActiveSlime] = useState<SlimeId>("curious");
  const [farewell, setFarewell] = useState<string>("Thanks for scrolling all the way down!");

  useEffect(() => {
    const contactEl = document.getElementById("contact");
    if (!contactEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowBackToTop(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(contactEl);
    return () => observer.disconnect();
  }, []);

  const handleSlimePoke = (id: SlimeId) => {
    const pool = FAREWELL_LINES[id];
    const nextLine = pool[Math.floor(Math.random() * pool.length)];
    setActiveSlime(id);
    setFarewell(nextLine);
  };

  return (
    <>
      <footer className="border-t border-stone-200/80 bg-[#f3f1ec] text-zinc-700 transition-colors duration-300 dark:border-white/10 dark:bg-[#0e0e10] dark:text-zinc-400">
        <div className="mx-auto max-w-5xl px-6 pb-10 pt-14 sm:px-8 sm:pt-20 lg:px-10">
          {/* Top Editorial Row: Statement + Interactive Slimes | Link Directory */}
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Left (centered on mobile, left-aligned on sm+): Statement + Slimes */}
            <div className="flex flex-col items-center space-y-5 text-center sm:items-start sm:text-left lg:col-span-5">
              <h2 className="text-2xl font-black uppercase leading-[1.06] tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                Let&apos;s build
                <br />
                something good.
              </h2>

              {/* Playful interactive slime farewell bar */}
              <div className="pt-10">
                <div className="flex items-end gap-1">
                  {SLIME_ORDER.map((id, idx) => {
                    const isActive = activeSlime === id;
                    return (
                      <div key={id} className="relative flex flex-col items-center">
                        <AnimatePresence>
                          {isActive && (
                            <motion.div
                              key={`${id}-${farewell}`}
                              initial={{ opacity: 0, y: 4, scale: 0.92 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -3, scale: 0.94 }}
                              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                              className={`pointer-events-none absolute bottom-full z-20 mb-2 w-max max-w-[220px] rounded-xl border-2 border-zinc-900 bg-white px-3 py-1.5 font-mono text-[11px] font-bold leading-snug text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)] ${
                                idx === 0
                                  ? "left-0 sm:left-0"
                                  : idx === SLIME_ORDER.length - 1
                                  ? "right-0 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
                                  : "left-1/2 -translate-x-1/2"
                              }`}
                            >
                              {farewell}
                              <span
                                aria-hidden="true"
                                className={`absolute -bottom-[6px] h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900 ${
                                  idx === 0
                                    ? "left-5"
                                    : idx === SLIME_ORDER.length - 1
                                    ? "right-5 sm:left-1/2 sm:right-auto sm:-translate-x-1/2"
                                    : "left-1/2 -translate-x-1/2"
                                }`}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div
                          className={`transition-transform duration-300 ease-out ${
                            isActive
                              ? "-translate-y-1"
                              : "opacity-85 hover:opacity-100"
                          }`}
                        >
                          <SlimeAvatar
                            slimeId={id}
                            size={48}
                            hovered={isActive}
                            onPoke={() => handleSlimePoke(id)}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Clean multi-column link grid */}
            <div className="grid grid-cols-2 gap-8 border-t border-stone-300/60 pt-8 dark:border-white/10 sm:grid-cols-3 sm:border-t-0 sm:pt-0 lg:col-span-7 lg:pl-6">
              {/* Column 1: Explore */}
              <div className="space-y-3">
                <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-950 dark:text-white">
                  Explore
                </div>
                <ul className="space-y-2.5 text-sm">
                  {SECTION_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="transition-colors duration-200 hover:text-zinc-950 dark:hover:text-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 2: Projects */}
              <div className="space-y-3">
                <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-950 dark:text-white">
                  Projects
                </div>
                <ul className="space-y-2.5 text-sm">
                  {data.projects.map((project) => (
                    <li key={project.id}>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 transition-colors duration-200 hover:text-zinc-950 dark:hover:text-white"
                      >
                        <span>{project.title}</span>
                        <ArrowUpRight className="h-3 w-3 opacity-50" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Connect (clean pill row on mobile, vertical list on sm+) */}
              <div className="col-span-2 space-y-3 sm:col-span-1">
                <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-950 dark:text-white">
                  Connect
                </div>
                <div className="flex flex-wrap gap-2 sm:hidden">
                  <a
                    href={`mailto:${data.owner.email}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 bg-white/70 px-3.5 py-2 text-xs font-semibold text-zinc-900 dark:border-white/15 dark:bg-white/[0.05] dark:text-white"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </a>
                  <a
                    href={data.owner.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-900/15 bg-white/70 px-3.5 py-2 text-xs font-semibold text-zinc-900 dark:border-white/15 dark:bg-white/[0.05] dark:text-white"
                  >
                    GitHub <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </a>
                  <a
                    href={data.owner.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-900/15 bg-white/70 px-3.5 py-2 text-xs font-semibold text-zinc-900 dark:border-white/15 dark:bg-white/[0.05] dark:text-white"
                  >
                    LinkedIn <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </a>
                </div>
                <ul className="hidden space-y-2.5 text-sm sm:block">
                  <li>
                    <a
                      href={`mailto:${data.owner.email}`}
                      className="transition-colors duration-200 hover:text-zinc-950 dark:hover:text-white"
                    >
                      Email
                    </a>
                  </li>
                  <li>
                    <a
                      href={data.owner.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors duration-200 hover:text-zinc-950 dark:hover:text-white"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3 w-3 opacity-50" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={data.owner.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors duration-200 hover:text-zinc-950 dark:hover:text-white"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="h-3 w-3 opacity-50" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Desktop/Tablet Middle Brand & CTA Bar (hidden on mobile to avoid duplicate buttons) */}
          <div className="mt-14 hidden items-center justify-between gap-5 sm:flex">
            <a
              href="#top"
              className="inline-flex items-center gap-3 transition hover:opacity-85"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-900/20 bg-white/80 font-mono text-xs font-black tracking-tight text-zinc-950 dark:border-white/20 dark:bg-white/[0.06] dark:text-white">
                JL
              </span>
              <span className="text-sm font-bold tracking-tight text-zinc-950 dark:text-white">
                {data.owner.name}
              </span>
            </a>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`mailto:${data.owner.email}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/20 px-4 py-2 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-900 hover:text-white dark:border-white/20 dark:text-white dark:hover:bg-white dark:hover:text-zinc-950"
              >
                <Mail className="h-3.5 w-3.5" />
                Email Me
              </a>
              <a
                href={data.owner.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/20 px-4 py-2 text-xs font-semibold text-zinc-900 transition hover:bg-zinc-900 hover:text-white dark:border-white/20 dark:text-white dark:hover:bg-white dark:hover:text-zinc-950"
              >
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Bottom Hairline Meta Row */}
          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-stone-300/70 pt-6 text-center text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-500 sm:flex-row sm:text-left">
            <div className="flex items-center gap-2.5 sm:hidden">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-900/20 bg-white/80 font-mono text-[10px] font-black text-zinc-950 dark:border-white/20 dark:bg-white/[0.06] dark:text-white">
                JL
              </span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                {data.owner.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>{data.owner.location}</span>
            </div>
            <span className="hidden sm:inline">{data.owner.location}</span>
            <span>© {new Date().getFullYear()} {data.owner.name}.</span>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Left Back-to-Top Button (appears at the last section) */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.a
            key="back-to-top-btn"
            href="#top"
            aria-label="Back to top"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 bg-[#faf9f6]/92 px-4 py-2.5 text-xs font-semibold text-zinc-900 shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white dark:border-white/15 dark:bg-[#1e1e23]/90 dark:text-white dark:hover:bg-[#27272d]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Top</span>
          </motion.a>
        )}
      </AnimatePresence>
    </>
  );
}
