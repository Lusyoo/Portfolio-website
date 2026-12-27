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
    <div ref={containerRef} className="w-full sm:w-auto">
      {/* Mobile (<sm): fixed min-height inline chat strip so text swaps never shift layout */}
      <div className="flex items-center gap-3.5 sm:hidden">
        <div className="shrink-0">
          <SlimeAvatar
            slimeId={slimeId}
            size={50}
            expression="idle"
            hovered={Boolean(activeLine)}
            onPoke={() => setReplayCount((c) => c + 1)}
          />
        </div>
        <div className="relative flex min-h-[72px] min-w-0 flex-1 items-center rounded-xl border-2 border-zinc-900 bg-white px-3.5 py-2.5 font-mono text-[11px] font-bold leading-relaxed text-zinc-950 shadow-[2px_2px_0_#111114] transition-colors duration-300 dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)]">
          {/* Left-pointing comic tail aimed at the slime */}
          <span
            aria-hidden="true"
            className="absolute -left-[6px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-zinc-900 bg-white transition-colors duration-300 dark:border-white/80 dark:bg-zinc-900"
          />
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={displayedLine}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="block"
            >
              {displayedLine}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {/* Tablet & Desktop (sm+): floating comic speech bubble above the slime's head */}
      <div className="relative hidden flex-col items-end pt-14 sm:flex">
        <div className="relative flex flex-col items-center">
          <AnimatePresence>
            {isVisible && (
              <motion.div
                key={`${slimeId}-${replayCount}`}
                initial={{ opacity: 0, y: 6, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.94 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 w-72 rounded-xl border-2 border-zinc-900 bg-white px-3.5 py-2.5 font-mono text-[11px] font-bold leading-snug text-zinc-950 shadow-[2px_2px_0_#111114] transition-colors duration-300 dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)]"
              >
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
                {/* Pointer tail aimed directly at the slime's head */}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[6px] right-7 h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white transition-colors duration-300 dark:border-white/80 dark:bg-zinc-900"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <SlimeAvatar
            slimeId={slimeId}
            size={68}
            expression="idle"
            hovered={Boolean(activeLine)}
            onPoke={() => setReplayCount((c) => c + 1)}
          />
        </div>
      </div>
    </div>
  );
}
