"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlimeAvatar } from "@/components/slimes/SlimeAvatar";

type SkitId = "tower" | "pushers" | "parade" | "sleepy";

const SKITS: SkitId[] = ["tower", "pushers", "parade", "sleepy"];
const LAST_SKIT_KEY = "slime-loader-last-skit";
const SEEN_SESSION_KEY = "slime-loader-seen";

function pickNextSkit(): SkitId {
  try {
    const last = window.sessionStorage.getItem(LAST_SKIT_KEY);
    const pool = SKITS.filter((s) => s !== last);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || "tower";
    window.sessionStorage.setItem(LAST_SKIT_KEY, chosen);
    return chosen;
  } catch {
    return "tower";
  }
}

function ComicPop({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <motion.span
      initial={{ scale: 0.4, opacity: 0, y: 6 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.6, opacity: 0, y: -6 }}
      transition={{ type: "spring", stiffness: 420, damping: 18 }}
      className={`pointer-events-none select-none rounded-lg border-2 border-zinc-900 bg-white px-2 py-0.5 font-mono text-[11px] font-black tracking-tight text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_#ffffff] ${className}`}
    >
      {text}
    </motion.span>
  );
}

export function SlimeLoader() {
  const [visible, setVisible] = useState(true);
  const [scattering, setScattering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [skit, setSkit] = useState<SkitId>("tower");

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SEEN_SESSION_KEY) === "1") {
        setVisible(false);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    setSkit(pickNextSkit());

    let pageReady = document.readyState === "complete";
    let finished = false;
    const startTime = performance.now();
    const minDurationMs = 1400;

    const handleLoad = () => {
      pageReady = true;
    };

    if (!pageReady) {
      window.addEventListener("load", handleLoad);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (document.readyState === "complete") {
          pageReady = true;
        }
      });
    }

    let rafId = 0;
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const frac = Math.min(elapsed / minDurationMs, 1);

      const targetProgress = pageReady
        ? Math.round(frac * 100)
        : Math.round(frac * 92);

      setProgress(targetProgress);

      if (pageReady && elapsed >= minDurationMs && !finished) {
        finished = true;
        setProgress(100);
        setScattering(true);
        try {
          window.sessionStorage.setItem(SEEN_SESSION_KEY, "1");
        } catch {
          // Ignore storage errors
        }
        setTimeout(() => setVisible(false), 320);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  const triggerSkip = React.useCallback(() => {
    if (scattering) return;
    setScattering(true);
    try {
      window.sessionStorage.setItem(SEEN_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setTimeout(() => setVisible(false), 260);
  }, [scattering]);

  useEffect(() => {
    if (!visible) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        triggerSkip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, triggerSkip]);
  const scatterFor = (dx: number, dy: number) =>
    scattering
      ? { x: dx, y: dy, scale: 1.12, opacity: 0, transition: { duration: 0.34, ease: "easeIn" as const } }
      : undefined;

  const caption =
    skit === "tower"
      ? progress < 65
        ? "Stacking the Slime Council..."
        : "Whoa, don't wobble!"
      : skit === "pushers"
      ? progress < 75
        ? "Moss & Prep are pushing the bar..."
        : "Almost at 100%!"
      : skit === "parade"
      ? progress < 55
        ? "Dungeon squad incoming..."
        : "Moss tripped, still going!"
      : progress < 70
      ? "Zzz... catching a quick nap..."
      : "WAIT! Visitors are here!";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="slime-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#faf9f6] px-6 text-zinc-900 dark:bg-[#141416] dark:text-zinc-100"
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
        >
          <div className="relative z-10 flex w-full max-w-md flex-col items-center space-y-8">
            {/* =======================================================
                SKIT 1: SLIME TOWER STACK
               ======================================================= */}
            {skit === "tower" && (
              <div className="relative flex h-64 w-full items-end justify-center">
                {/* Comic wobble pop near 100% */}
                <AnimatePresence>
                  {progress >= 60 && !scattering && (
                    <div className="absolute right-10 top-6 z-40">
                      <ComicPop text="WHOA!" />
                    </div>
                  )}
                </AnimatePresence>

                <motion.div
                  className="relative flex flex-col items-center"
                  animate={
                    scattering
                      ? { rotate: 0 }
                      : progress >= 55
                      ? { rotate: [-6, 6, -7, 7, -4, 4] }
                      : { rotate: [-2, 2, -2] }
                  }
                  transition={{
                    duration: progress >= 55 ? 0.9 : 1.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{ transformOrigin: "bottom center" }}
                >
                  {/* Top: Pip */}
                  <motion.div
                    className="relative z-40 -mb-7"
                    initial={{ y: -90, opacity: 0 }}
                    animate={scatterFor(-95, -55) || { y: 0, opacity: 1 }}
                    transition={{ delay: 0.72, type: "spring", stiffness: 280, damping: 16 }}
                  >
                    <SlimeAvatar
                      slimeId="recruiter"
                      size={74}
                      expression={progress >= 65 ? "excited" : "idle"}
                      hovered={progress >= 65}
                      interactive={false}
                    />
                  </motion.div>

                  {/* 3rd: Hex */}
                  <motion.div
                    className="relative z-30 -mb-7"
                    initial={{ y: -80, opacity: 0 }}
                    animate={scatterFor(95, -45) || { y: 0, opacity: 1 }}
                    transition={{ delay: 0.48, type: "spring", stiffness: 280, damping: 17 }}
                  >
                    <SlimeAvatar
                      slimeId="engineer"
                      size={74}
                      expression="idle"
                      hovered={progress >= 75}
                      interactive={false}
                    />
                  </motion.div>

                  {/* 2nd: Sol */}
                  <motion.div
                    className="relative z-20 -mb-7"
                    initial={{ y: -70, opacity: 0 }}
                    animate={scatterFor(-85, 20) || { y: 0, opacity: 1 }}
                    transition={{ delay: 0.24, type: "spring", stiffness: 280, damping: 17 }}
                  >
                    <SlimeAvatar
                      slimeId="client"
                      size={74}
                      expression="idle"
                      hovered={progress >= 65}
                      interactive={false}
                    />
                  </motion.div>

                  {/* Base: Moss (holding everyone!) */}
                  <motion.div
                    className="relative z-10"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={
                      scatterFor(85, 25) || {
                        scaleX: progress >= 55 ? [1.06, 1.12, 1.06] : 1.04,
                        scaleY: progress >= 55 ? [0.94, 0.88, 0.94] : 0.96,
                        opacity: 1,
                      }
                    }
                    transition={{ duration: 0.45 }}
                  >
                    <SlimeAvatar
                      slimeId="curious"
                      size={78}
                      expression={progress >= 60 ? "excited" : "idle"}
                      hovered={progress >= 60}
                      interactive={false}
                    />
                  </motion.div>
                </motion.div>
              </div>
            )}

            {/* =======================================================
                SKIT 2: PROGRESS BAR PUSHERS
               ======================================================= */}
            {skit === "pushers" && (
              <div className="relative h-48 w-full">
                {/* Hex hovering & supervising */}
                <motion.div
                  className="absolute left-1/2 top-0 -ml-10"
                  animate={
                    scatterFor(0, -70) || {
                      y: [0, -8, 0],
                    }
                  }
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <SlimeAvatar
                    slimeId="engineer"
                    size={76}
                    expression="thinking"
                    hovered
                    interactive={false}
                  />
                </motion.div>

                {/* Sol directing on the right */}
                <motion.div
                  className="absolute bottom-2 right-2"
                  animate={scatterFor(90, -25) || { y: [0, -4, 0] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                >
                  <SlimeAvatar
                    slimeId="client"
                    size={76}
                    expression="idle"
                    hovered={progress >= 60}
                    interactive={false}
                  />
                </motion.div>

                {/* Pip & Moss physically pushing the bar from left to right */}
                <motion.div
                  className="absolute bottom-2 left-0 flex items-end"
                  animate={
                    scatterFor(-90, -30) || {
                      x: `${Math.min(progress * 1.45, 145)}px`,
                    }
                  }
                  transition={{ ease: "linear", duration: 0.08 }}
                >
                  <div className="relative flex items-end">
                    <div className="absolute -top-6 left-2">
                      <ComicPop text="PUSH!" />
                    </div>
                    <motion.div
                      animate={{ rotate: [6, 12, 6], y: [0, -4, 0] }}
                      transition={{ duration: 0.35, repeat: Infinity }}
                    >
                      <SlimeAvatar
                        slimeId="curious"
                        size={76}
                        expression="excited"
                        hovered
                        interactive={false}
                      />
                    </motion.div>
                    <motion.div
                      className="-ml-5"
                      animate={{ rotate: [4, 10, 4], y: [0, -5, 0] }}
                      transition={{ duration: 0.35, delay: 0.12, repeat: Infinity }}
                    >
                      <SlimeAvatar
                        slimeId="recruiter"
                        size={74}
                        expression="excited"
                        interactive={false}
                      />
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* =======================================================
                SKIT 3: CHAOTIC DUNGEON PARADE
               ======================================================= */}
            {skit === "parade" && (
              <div className="relative flex h-48 w-full items-end justify-center overflow-visible">
                <AnimatePresence>
                  {progress >= 45 && progress < 85 && !scattering && (
                    <div className="absolute left-8 top-4 z-40">
                      <ComicPop text="OOPS!" />
                    </div>
                  )}
                </AnimatePresence>

                <div className="flex items-end gap-2 sm:gap-4">
                  {/* Moss trailing behind — tumbles mid-run and bounces right back up! */}
                  <motion.div
                    animate={
                      scatterFor(-95, -40) ||
                      (progress >= 45 && progress < 72
                        ? { rotate: 360, y: [-2, -22, 0] }
                        : { rotate: 0, y: [0, -14, 0] })
                    }
                    transition={{
                      duration: progress >= 45 && progress < 72 ? 0.65 : 0.42,
                      repeat: progress >= 45 && progress < 72 ? 0 : Infinity,
                    }}
                  >
                    <SlimeAvatar
                      slimeId="curious"
                      size={78}
                      expression="excited"
                      hovered={progress >= 45}
                      interactive={false}
                    />
                  </motion.div>

                  {/* Pip hopping enthusiastically */}
                  <motion.div
                    animate={scatterFor(-35, -65) || { y: [0, -18, 0] }}
                    transition={{ duration: 0.4, delay: 0.1, repeat: Infinity }}
                  >
                    <SlimeAvatar
                      slimeId="recruiter"
                      size={78}
                      expression="excited"
                      hovered
                      interactive={false}
                    />
                  </motion.div>

                  {/* Hex gliding smoothly */}
                  <motion.div
                    animate={scatterFor(35, -65) || { y: [-8, -14, -8] }}
                    transition={{ duration: 1.0, repeat: Infinity }}
                  >
                    <SlimeAvatar
                      slimeId="engineer"
                      size={78}
                      expression="idle"
                      hovered
                      interactive={false}
                    />
                  </motion.div>

                  {/* Sol leading confidently */}
                  <motion.div
                    animate={scatterFor(95, -40) || { y: [0, -10, 0] }}
                    transition={{ duration: 0.48, delay: 0.18, repeat: Infinity }}
                  >
                    <SlimeAvatar
                      slimeId="client"
                      size={78}
                      expression="idle"
                      hovered
                      interactive={false}
                    />
                  </motion.div>
                </div>
              </div>
            )}

            {/* =======================================================
                SKIT 4: SLEEPY WAKE-UP
               ======================================================= */}
            {skit === "sleepy" && (
              <div className="relative flex h-48 w-full items-end justify-center">
                <AnimatePresence mode="wait">
                  {progress < 68 && !scattering ? (
                    <motion.div
                      key="zzz"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: [0.4, 1, 0.4], y: [4, -10, 4] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute top-2 font-mono text-xs font-bold tracking-widest text-zinc-400"
                    >
                      Z z z . . .
                    </motion.div>
                  ) : !scattering ? (
                    <div key="wake" className="absolute top-0 z-40">
                      <ComicPop text="WAIT!" />
                    </div>
                  ) : null}
                </AnimatePresence>

                <div className="flex items-end gap-2 sm:gap-4">
                  {(
                    [
                      { id: "recruiter", dx: -95, dy: -45 },
                      { id: "engineer", dx: -35, dy: -65 },
                      { id: "client", dx: 35, dy: -65 },
                      { id: "curious", dx: 95, dy: -45 },
                    ] as const
                  ).map((item, idx) => {
                    const awake = progress >= 68;
                    return (
                      <motion.div
                        key={item.id}
                        animate={
                          scatterFor(item.dx, item.dy) ||
                          (awake
                            ? { y: [0, -24, 0], scaleY: [1, 1.08, 1] }
                            : { y: 4, scaleY: [0.92, 0.96, 0.92], scaleX: [1.05, 1.02, 1.05] })
                        }
                        transition={{
                          duration: awake ? 0.38 : 1.6,
                          delay: awake ? idx * 0.05 : idx * 0.15,
                          repeat: awake ? 1 : Infinity,
                        }}
                      >
                        <SlimeAvatar
                          slimeId={item.id}
                          size={78}
                          expression={awake ? "excited" : "idle"}
                          hovered={awake}
                          interactive={false}
                        />
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Minimalist Pixel RPG Stamina Bar + Caption + Press Enter Hint */}
            <div className="w-full max-w-xs space-y-3 text-center">
              <div className="relative h-4 w-full overflow-hidden rounded-[3px] border-2 border-zinc-900 bg-zinc-100 p-0.5 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:shadow-[2px_2px_0_rgba(255,255,255,0.22)]">
                <motion.div
                  className="relative h-full overflow-hidden bg-emerald-500"
                  style={{ width: `${progress}%` }}
                >
                  {/* Glossy pixel highlight streak */}
                  <div className="absolute inset-x-0.5 top-0.5 h-1 bg-white/40" />
                  {/* Subtle cel bottom shade */}
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-emerald-700/35" />
                </motion.div>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span className="truncate">{caption}</span>
                <span className="ml-3 shrink-0 font-mono text-[11px] font-semibold tabular-nums">
                  {progress}%
                </span>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={triggerSkip}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                >
                  <span className="sm:hidden">Tap to skip</span>
                  <span className="hidden sm:inline">Press</span>
                  <kbd className="hidden rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-800 shadow-[0_1px_0_rgba(0,0,0,0.12)] dark:border-white/25 dark:bg-white/10 dark:text-zinc-100 sm:inline">
                    Enter
                  </kbd>
                  <span className="hidden sm:inline">to skip</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
