"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";

export function ContactSlimeLineup() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pitchBeat, setPitchBeat] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "100px 0px 100px 0px", threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => {
      setPitchBeat((b) => (b + 1) % 4);
    }, 2800);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center self-center pt-6 lg:items-end lg:self-end lg:pt-12"
    >
      <div className="flex origin-bottom scale-[0.82] items-end gap-1 sm:scale-100 sm:gap-2">
        {/* Sol */}
        <div className="relative flex flex-col items-center">
          <AnimatePresence>
            {pitchBeat === 0 && (
              <motion.div
                key="bubble-sol"
                initial={{ opacity: 0, y: 4, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -3, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)] sm:left-1/2 sm:-translate-x-1/2"
              >
                Act normal. Very professional.
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[6px] left-7 h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900 sm:left-1/2 sm:-translate-x-1/2"
                />
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            animate={inView ? { y: [0, 2, 0] } : { y: 0 }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <SlimeAvatar
              slimeId="client"
              size={72}
              mood="client_pitch"
              onPoke={() => setPitchBeat(0)}
            />
          </motion.div>
        </div>

        {/* Prep */}
        <div className="relative flex flex-col items-center">
          <AnimatePresence>
            {pitchBeat === 1 && (
              <motion.div
                key="bubble-prep"
                initial={{ opacity: 0, y: 4, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -3, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)]"
              >
                HI!! WE&apos;RE SO READY!! :D
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[6px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900"
                />
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            animate={
              inView ? { y: [0, -4.5, 0], rotate: [-1.8, 1.8, -1.8] } : { y: 0, rotate: 0 }
            }
            transition={{ duration: 0.85, repeat: Infinity, ease: "easeInOut" }}
          >
            <SlimeAvatar
              slimeId="recruiter"
              size={72}
              mood="client_pitch"
              onPoke={() => setPitchBeat(1)}
            />
          </motion.div>
        </div>

        {/* Hex */}
        <div className="relative flex flex-col items-center">
          <AnimatePresence>
            {pitchBeat === 2 && (
              <motion.div
                key="bubble-hex"
                initial={{ opacity: 0, y: 4, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -3, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)]"
              >
                Moss... please stop.
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[6px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900"
                />
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            animate={inView ? { x: [-1, 1, -1, 0], y: [0, -1, 0] } : { x: 0, y: 0 }}
            transition={{ duration: 0.48, repeat: Infinity, repeatDelay: 1.2 }}
          >
            <SlimeAvatar
              slimeId="engineer"
              size={72}
              mood="client_pitch"
              onPoke={() => setPitchBeat(2)}
            />
          </motion.div>
        </div>

        {/* Moss */}
        <div className="relative flex flex-col items-center">
          <AnimatePresence>
            {pitchBeat === 3 && (
              <motion.div
                key="bubble-moss"
                initial={{ opacity: 0, y: 4, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -3, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 whitespace-nowrap rounded-lg border-2 border-zinc-900 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)]"
              >
                wheeee!!
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[6px] right-7 h-2.5 w-2.5 rotate-45 border-b-2 border-r-2 border-zinc-900 bg-white dark:border-white/80 dark:bg-zinc-900"
                />
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            animate={
              inView
                ? { y: [0, -15, 0, -9, 0], rotate: [0, -11, 11, -7, 0] }
                : { y: 0, rotate: 0 }
            }
            transition={{ duration: 1.95, repeat: Infinity, ease: "easeInOut" }}
          >
            <SlimeAvatar
              slimeId="curious"
              size={72}
              mood="client_pitch"
              onPoke={() => setPitchBeat(3)}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
