"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, Volume2, VolumeX, X } from "lucide-react";
import type { SlimeId } from "@/types/portfolio";
import { SLIMES, SLIME_ORDER } from "@/lib/slimes";
import { ThemeToggle, useTheme } from "@/components/ThemeProvider";
import {
  isSoundEnabled,
  playSlimeVoice,
  subscribeSound,
  toggleSound,
} from "@/lib/slimeVoice";

interface SlimeCouncilBarProps {
  ownerName: string;
}

const NAV_LINKS = [
  { id: "pip", label: "Experience", href: "#pip", dot: "#ff74b8" },
  { id: "hex", label: "Projects", href: "#hex", dot: "#7aa2f7" },
  { id: "sol", label: "Services", href: "#sol", dot: "#e4e4e7" },
  { id: "moss", label: "About", href: "#moss", dot: "#4ef0a8" },
  { id: "contact", label: "Contact", href: "#contact", dot: null },
];

export function SlimeCouncilBar({ ownerName }: SlimeCouncilBarProps) {
  const [soundOn, setSoundOn] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [dotOrder, setDotOrder] = useState<SlimeId[]>(SLIME_ORDER);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  // Smoothly shuffle the 4 slime dots in the navbar on tablet & desktop
  useEffect(() => {
    const id = setInterval(() => {
      setDotOrder((prev) => {
        const next = [...prev];
        const i = Math.floor(Math.random() * (next.length - 1));
        [next[i], next[i + 1]] = [next[i + 1], next[i]];
        return next;
      });
    }, 2800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
    return subscribeSound(() => setSoundOn(isSoundEnabled()));
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Track active section in view
  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleToggleSound = () => {
    const next = toggleSound();
    if (next) {
      playSlimeVoice("recruiter", 2, "soft");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf9f6]/85 text-zinc-900 backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-[#141416]/85 dark:text-zinc-100">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-6 py-4 sm:px-8 lg:px-10">
        {/* Left: Mobile JL monogram with 4-slime colored border | Desktop dots + name */}
        <a
          href="#top"
          onClick={() => {
            setActiveId("");
            setMenuOpen(false);
          }}
          aria-label={ownerName}
          className="flex min-w-0 items-center gap-4 transition hover:opacity-85 md:gap-5"
        >
          {/* Mobile JL logo */}
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-900/20 bg-white/80 font-mono text-sm font-black tracking-tight text-zinc-950 backdrop-blur-sm dark:border-white/20 dark:bg-white/[0.06] dark:text-white md:hidden">
            JL
          </span>

          {/* Desktop/Tablet brand */}
          <div className="hidden items-center gap-1.5 md:flex" aria-hidden="true">
            {dotOrder.map((id) => (
              <motion.span
                key={id}
                layout
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 24,
                  mass: 0.7,
                }}
                className={`h-2.5 w-2.5 rounded-full ${
                  id === "client"
                    ? "ring-1 ring-zinc-900/25 dark:ring-white/30"
                    : ""
                }`}
                style={{ backgroundColor: SLIMES[id].primaryColor }}
              />
            ))}
          </div>
          <span className="hidden truncate text-base font-bold tracking-tight md:inline">
            {ownerName}
          </span>
        </a>

        {/* Center: Desktop / Tablet landscape section navigation */}
        <nav
          aria-label="Page sections"
          className="hidden items-center gap-6 md:flex lg:gap-7"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition ${
                  isActive
                    ? "text-zinc-950 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right: Desktop sound + theme | Mobile burger only */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundOn ? "Mute slime voices" : "Unmute slime voices"}
              title={soundOn ? "Mute slime voices" : "Unmute slime voices"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-900/15 bg-white/80 text-zinc-700 backdrop-blur-sm transition hover:bg-zinc-900/5 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200 dark:hover:bg-white/15"
            >
              {soundOn ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 opacity-60" />
              )}
            </button>
            <ThemeToggle />
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-900/15 bg-white/80 text-zinc-700 backdrop-blur-sm transition hover:bg-zinc-900/5 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200 dark:hover:bg-white/15 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Burger Menu Dropdown (positioned absolutely so it never shifts header height or cancels anchor scroll) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            key="mobile-burger-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full z-50 border-b border-stone-200/80 bg-[#faf9f6]/98 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-[#141416]/98 md:hidden"
          >
            <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-3 sm:px-6">
              {NAV_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveId(item.id);
                      setMenuOpen(false);
                      const target = document.getElementById(item.id);
                      if (target) {
                        target.scrollIntoView({ behavior: "smooth", block: "start" });
                        window.history.replaceState(null, "", item.href);
                      }
                    }}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                        : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    }`}
                  >
                    {item.dot ? (
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${
                          item.id === "sol"
                            ? "ring-1 ring-zinc-900/25 dark:ring-white/30"
                            : ""
                        }`}
                        style={{
                          backgroundColor:
                            isActive && item.id === "sol" ? "#71717a" : item.dot,
                        }}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500"
                      />
                    )}
                    <span>{item.label}</span>
                  </a>
                );
              })}

              {/* Theme & Sound controls inside burger menu */}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-zinc-200/70 pt-3 dark:border-white/10">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3 py-2.5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:bg-white/10"
                >
                  {soundOn ? (
                    <>
                      <Volume2 className="h-4 w-4" />
                      <span>Sound: On</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-4 w-4 opacity-60" />
                      <span>Sound: Off</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3 py-2.5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:bg-white/10"
                >
                  {isDark ? (
                    <>
                      <Sun className="h-4 w-4 text-amber-300" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-4 w-4 text-indigo-600" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
