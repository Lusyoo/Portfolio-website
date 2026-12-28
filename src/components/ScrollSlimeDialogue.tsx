"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SlimeId } from "@/types/portfolio";
import { playSlimeVoice } from "@/lib/slimeVoice";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";

interface SectionSlimeBubbleProps {
  slimeId: SlimeId;
  line: string;
  activeLine?: string | null;
}

export function SectionSlimeBubble({
  slimeId,
  line,
  activeLine,
}: SectionSlimeBubbleProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastChirpRef = useRef<number>(0);
  const [inView, setInView] = useState(false);
  const [replayCount, setReplayCount] = useState(0);

  const displayedLine = activeLine || line;
  const isVisible = inView || Boolean(activeLine);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      {
        rootMargin: "-10% 0px -15% 0px",
        threshold: 0.2,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    playSlimeVoice(slimeId, 2, "soft");
  }, [inView, slimeId, replayCount]);

  useEffect(() => {
    if (!activeLine) return;
    const now = Date.now();
    if (now - lastChirpRef.current > 240) {
      lastChirpRef.current = now;
      playSlimeVoice(slimeId, 1, "soft");
    }
  }, [activeLine, slimeId]);

  return (
    <div
      ref={containerRef}
      className="relative flex w-full items-center gap-3.5 sm:w-auto sm:flex-col sm:items-end sm:gap-0 sm:pt-20"
    >
      {/* Single SlimeAvatar shared across mobile & desktop (no duplicate hidden canvas!) */}
      <div className="relative shrink-0 sm:order-2">
        <div className="origin-center scale-[0.78] sm:scale-100">
          <SlimeAvatar
            slimeId={slimeId}
            size={64}
            expression="idle"
            hovered={Boolean(activeLine)}
            onPoke={() => setReplayCount((c) => c + 1)}
          />
        </div>
      </div>

      {/* Responsive comic speech bubble: inline on mobile, auto-sized floating bubble above head on sm+ */}
      <div
        className={`relative flex min-h-[72px] min-w-0 flex-1 items-center rounded-xl border-2 border-zinc-900 bg-white px-3.5 py-2.5 font-mono text-[11px] font-bold leading-relaxed text-zinc-950 shadow-[2px_2px_0_#111114] transition-all duration-200 dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)] sm:pointer-events-none sm:absolute sm:bottom-[72px] sm:right-0 sm:z-20 sm:min-h-0 sm:w-max sm:max-w-[18rem] sm:flex-none sm:leading-snug ${
          isVisible
            ? "sm:translate-y-0 sm:scale-100 sm:opacity-100"
            : "sm:translate-y-1.5 sm:scale-95 sm:opacity-0"
        }`}
      >
        {/* Mobile left-pointing tail */}
        <span
          aria-hidden="true"
          className="absolute -left-[6px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-zinc-900 bg-white transition-colors duration-300 dark:border-white/80 dark:bg-zinc-900 sm:hidden"
        />
        {/* Desktop bottom-pointing tail */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -bottom-[6px] right-7 h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white transition-colors duration-300 dark:border-white/80 dark:bg-zinc-900"
        />
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={displayedLine}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="block"
          >
            {displayedLine}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
