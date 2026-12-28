"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SlimeId } from "@/types/portfolio";
import { SLIME_ORDER } from "@/lib/slimes";
import { playSlimeVoice } from "@/lib/slimeVoice";
import { SlimeAvatar, type SlimeAction } from "@/components/slimes/SlimeAvatar";

interface ActorState {
  id: SlimeId;
  x: number; // -8..108 percentage of full viewport width
  vx: number;
  facing: 1 | -1;
  action: SlimeAction;
  timer: number;
  pop: string | null;
  targetId: SlimeId | null;
}

const SPEED_BY_SLIME: Record<SlimeId, number> = {
  recruiter: 12, // Pip: graceful ballerina dance
  engineer: 6.5, // Hex: cold, unhurried walk
  client: 14,    // Sol: crisp professional jog
  curious: 23,   // Moss: turbo Naruto sprint
};

// Subtle depth lanes so faster slimes cleanly overtake slower ones
const DEPTH_LANE: Record<SlimeId, { bottom: number; zIndex: number }> = {
  engineer: { bottom: 10, zIndex: 10 },
  client: { bottom: 6, zIndex: 20 },
  recruiter: { bottom: 3, zIndex: 30 },
  curious: { bottom: 0, zIndex: 40 },
};

const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

const INITIAL_ACTORS: Record<SlimeId, ActorState> = {
  recruiter: {
    id: "recruiter",
    x: 20,
    vx: 0,
    facing: 1,
    action: "spin",
    timer: 2.6,
    pop: "TRA-LA!",
    targetId: null,
  },
  engineer: {
    id: "engineer",
    x: 44,
    vx: 0,
    facing: 1,
    action: "inspect",
    timer: 3.2,
    pop: "FIXING CSS...",
    targetId: null,
  },
  client: {
    id: "client",
    x: 68,
    vx: 0,
    facing: -1,
    action: "supervise",
    timer: 3.0,
    pop: "NOTED.",
    targetId: null,
  },
  curious: {
    id: "curious",
    x: 84,
    vx: 0,
    facing: -1,
    action: "play",
    timer: 2.2,
    pop: "BOING!",
    targetId: null,
  },
};

const PREP_SPIN_LINES = ["TRA-LA!", "SPIN!", "LOOK SHARP!", "WE GOT THIS!"];
const PREP_RUN_LINES = ["WAIT UP!", "ON MY WAY!", "COMING THROUGH!"];
const PREP_COMFORT_LINES = ["THERE THERE!", "YOU'RE OKAY!", "DEEP BREATH!"];
const HEX_INSPECT_LINES = ["FIXING CSS...", "LINTING...", "REFACTORING...", "CHECKS PASS.", "ONE MORE FIX..."];
const HEX_MAD_LINES = ["MOSS!!", "WATCH IT!!", "NOT THE LAYOUT!!"];
const HEX_REPLY_LINES = ["SHIPPED.", "DONE.", "WORKS ON MY MACHINE."];
const SOL_SUPERVISE_LINES = ["NOTED.", "ON SCHEDULE.", "GOOD PACE.", "LOOKING SOLID.", "LOGGING..."];
const SOL_CHECKIN_LINES = ["CHECKING IN.", "HOW'S THE BUILD?", "STATUS CHECK."];
const SOL_SCOLD_LINES = ["MOSS, FOCUS.", "BEHAVE.", "CALM DOWN, MOSS."];
const MOSS_PLAY_LINES = ["BOING!", "HEHE!", "WOO!", "SQUISH!"];
const MOSS_RUN_LINES = ["NYOOM!", "WHEEE!", "CATCH ME!"];

const POP_LINES: Record<SlimeAction, Record<SlimeId, string>> = {
  idle: { recruiter: "", engineer: "", client: "", curious: "" },
  run: { recruiter: "TRA-LA!", engineer: "...", client: "ON IT!", curious: "NYOOM!" },
  spin: { recruiter: "SPIN!", engineer: "", client: "", curious: "" },
  inspect: { recruiter: "", engineer: "FIXING CSS...", client: "", curious: "" },
  supervise: { recruiter: "", engineer: "", client: "NOTED.", curious: "" },
  play: { recruiter: "YAY!", engineer: "", client: "", curious: "BOING!" },
  stumble: { recruiter: "OOPS!", engineer: "TCH!", client: "WHOA!", curious: "BONK!" },
  cry: { recruiter: "SNIFF!", engineer: "...", client: "SIGH...", curious: "WAAH!" },
  mad: { recruiter: "HEY!", engineer: "MOSS!!", client: "BEHAVE!", curious: "GRR!" },
  cheer: { recruiter: "THERE THERE!", engineer: "FINE.", client: "APPROVED.", curious: "HEHE!" },
};

export function HeroSlimePlayground() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const elRefs = useRef<Record<SlimeId, HTMLDivElement | null>>({
    recruiter: null,
    engineer: null,
    client: null,
    curious: null,
  });

  // React state ONLY stores discrete UI props (action, facing, pop) — never 60fps x position!
  const [uiActors, setUiActors] = useState<
    Record<SlimeId, { action: SlimeAction; facing: 1 | -1; pop: string | null }>
  >(() => ({
    recruiter: { action: INITIAL_ACTORS.recruiter.action, facing: INITIAL_ACTORS.recruiter.facing, pop: INITIAL_ACTORS.recruiter.pop },
    engineer: { action: INITIAL_ACTORS.engineer.action, facing: INITIAL_ACTORS.engineer.facing, pop: INITIAL_ACTORS.engineer.pop },
    client: { action: INITIAL_ACTORS.client.action, facing: INITIAL_ACTORS.client.facing, pop: INITIAL_ACTORS.client.pop },
    curious: { action: INITIAL_ACTORS.curious.action, facing: INITIAL_ACTORS.curious.facing, pop: INITIAL_ACTORS.curious.pop },
  }));

  const actorsRef = useRef<Record<SlimeId, ActorState>>({
    recruiter: { ...INITIAL_ACTORS.recruiter },
    engineer: { ...INITIAL_ACTORS.engineer },
    client: { ...INITIAL_ACTORS.client },
    curious: { ...INITIAL_ACTORS.curious },
  });
  const interactCooldownRef = useRef(0);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    let rafId = 0;
    let isVisible = true;
    let last = performance.now();

    const applyPositions = () => {
      for (const id of SLIME_ORDER) {
        const el = elRefs.current[id];
        if (el) {
          el.style.transform = `translate3d(calc(${actorsRef.current[id].x}vw - 50%), 0, 0)`;
        }
      }
    };

    applyPositions();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      interactCooldownRef.current = Math.max(0, interactCooldownRef.current - dt);

      const next = actorsRef.current;
      let uiChanged = false;

      // Snapshot discrete UI fields before updating
      const prevUi: Record<SlimeId, { action: SlimeAction; facing: 1 | -1; pop: string | null }> = {
        recruiter: { action: next.recruiter.action, facing: next.recruiter.facing, pop: next.recruiter.pop },
        engineer: { action: next.engineer.action, facing: next.engineer.facing, pop: next.engineer.pop },
        client: { action: next.client.action, facing: next.client.facing, pop: next.client.pop },
        curious: { action: next.curious.action, facing: next.curious.facing, pop: next.curious.pop },
      };

      for (const id of SLIME_ORDER) {
        const a = next[id];
        a.timer -= dt;

        if (a.action === "run") {
          if (a.targetId) {
            const target = next[a.targetId];
            const dx = target.x - a.x;
            if (Math.abs(dx) > 10) {
              const dir = dx > 0 ? 1 : -1;
              a.vx = dir * SPEED_BY_SLIME[id];
              a.facing = dir;
            } else {
              // Arrived near target! Trigger a slime-to-slime interaction!
              if (id === "recruiter" && target.id === "curious" && target.action === "cry") {
                // Prep comforts crying Moss!
                a.action = "cheer";
                a.vx = 0;
                a.timer = 2.0;
                a.pop = pick(PREP_COMFORT_LINES);
                a.targetId = null;

                target.action = "play";
                target.timer = 2.4;
                target.pop = "HEHE!";
              } else if (id === "client" && target.id === "engineer") {
                // Sol checks in on Hex and documents progress!
                a.action = "supervise";
                a.vx = 0;
                a.facing = target.x >= a.x ? 1 : -1;
                a.timer = 2.4;
                a.pop = "APPROVED.";
                a.targetId = null;

                if (target.action === "inspect") {
                  target.pop = pick(HEX_REPLY_LINES);
                }
              } else {
                // Otherwise overtake smoothly past the target
                a.targetId = null;
              }
            }
          }

          a.x += a.vx * dt;

          // Pass cleanly through device edges and wrap around!
          if (a.x > 108) {
            a.x = -8;
          } else if (a.x < -8) {
            a.x = 108;
          }
        }

        // State transitions when timer expires
        if (a.timer <= 0) {
          const onScreen = a.x > 12 && a.x < 88;

          if (a.action === "stumble") {
            if (id === "curious") {
              a.action = "cry";
              a.timer = 2.6;
              a.pop = "WAAH!";
              // Pip notices Moss crying and rushes over to comfort him!
              if (next.recruiter.action !== "stumble") {
                next.recruiter.action = "run";
                next.recruiter.targetId = "curious";
                next.recruiter.timer = 3.2;
                next.recruiter.pop = "MOSS?!";
              }
            } else if (id === "engineer") {
              a.action = "mad";
              a.timer = 1.9;
              a.pop = "MOSS!!";
            } else {
              a.action = "run";
              a.vx = (Math.random() > 0.5 ? 1 : -1) * SPEED_BY_SLIME[id];
              a.facing = a.vx >= 0 ? 1 : -1;
              a.timer = 2.8;
              a.pop = null;
            }
          } else if (a.action === "cry" || a.action === "mad" || a.action === "cheer") {
            a.action = "run";
            const dir = Math.random() > 0.5 ? 1 : -1;
            a.vx = dir * SPEED_BY_SLIME[id];
            a.facing = dir;
            a.targetId = null;
            a.timer = 2.8 + Math.random() * 1.8;
            a.pop = null;
          } else {
            // Personality-specific next activity!
            const roll = Math.random();

            if (id === "recruiter") {
              // Prep: ballerina spin, dance-run, or cheer
              if (onScreen && roll < 0.45) {
                a.action = "spin";
                a.vx = 0;
                a.targetId = null;
                a.timer = 2.2 + Math.random() * 1.2;
                a.pop = pick(PREP_SPIN_LINES);
              } else {
                a.action = "run";
                a.targetId = null;
                const dir = Math.random() > 0.5 ? 1 : -1;
                a.vx = dir * SPEED_BY_SLIME.recruiter;
                a.facing = dir;
                a.timer = 2.8 + Math.random() * 1.8;
                a.pop = Math.random() < 0.35 ? pick(PREP_RUN_LINES) : null;
              }
            } else if (id === "engineer") {
              // Hex: stops to inspect/fix random website spots, or walks coldly to next spot
              if (onScreen && roll < 0.52) {
                a.action = "inspect";
                a.vx = 0;
                a.targetId = null;
                a.timer = 2.8 + Math.random() * 1.6;
                a.pop = pick(HEX_INSPECT_LINES);
              } else {
                a.action = "run";
                a.targetId = null;
                const dir = Math.random() > 0.5 ? 1 : -1;
                a.vx = dir * SPEED_BY_SLIME.engineer;
                a.facing = dir;
                a.timer = 3.2 + Math.random() * 2.0;
                a.pop = null;
              }
            } else if (id === "client") {
              // Sol: supervises with clipboard, walks over to check on Hex, or jogs professionally
              if (onScreen && roll < 0.45) {
                a.action = "supervise";
                a.vx = 0;
                a.targetId = null;
                a.facing = next.curious.x >= a.x ? 1 : -1;
                a.timer = 2.6 + Math.random() * 1.5;
                a.pop = pick(SOL_SUPERVISE_LINES);
              } else if (roll < 0.72) {
                a.action = "run";
                a.targetId = "engineer";
                a.timer = 3.0;
                a.pop = pick(SOL_CHECKIN_LINES);
              } else {
                a.action = "run";
                a.targetId = null;
                const dir = Math.random() > 0.5 ? 1 : -1;
                a.vx = dir * SPEED_BY_SLIME.client;
                a.facing = dir;
                a.timer = 2.6 + Math.random() * 1.6;
                a.pop = null;
              }
            } else {
              // Moss: mixes playing with his orb, Naruto bursts, and occasionally tripping!
              if (onScreen && roll < 0.42) {
                a.action = "play";
                a.vx = 0;
                a.targetId = null;
                a.timer = 2.4 + Math.random() * 1.4;
                a.pop = pick(MOSS_PLAY_LINES);
              } else if (onScreen && roll < 0.58) {
                a.action = "stumble";
                a.vx = 0;
                a.targetId = null;
                a.timer = 0.85;
                a.pop = "BONK!";
              } else {
                a.action = "run";
                a.targetId = null;
                const dir = Math.random() > 0.5 ? 1 : -1;
                a.vx = dir * SPEED_BY_SLIME.curious;
                a.facing = dir;
                a.timer = 2.2 + Math.random() * 1.4;
                a.pop = Math.random() < 0.5 ? pick(MOSS_RUN_LINES) : null;
              }
            }
          }
        }
      }

      // Live slime-to-slime pass-by interactions (while still overtaking cleanly!)
      if (interactCooldownRef.current <= 0) {
        const moss = next.curious;
        const hex = next.engineer;
        const pip = next.recruiter;
        const sol = next.client;

        // 1. Moss Naruto-sprints right past Hex while Hex is inspecting -> Hex gets mad!
        if (
          moss.action === "run" &&
          moss.x > 10 &&
          moss.x < 90 &&
          Math.abs(moss.x - hex.x) < 5 &&
          (hex.action === "inspect" || hex.action === "run")
        ) {
          interactCooldownRef.current = 4.0;
          hex.action = "mad";
          hex.vx = 0;
          hex.timer = 1.9;
          hex.pop = pick(HEX_MAD_LINES);
          if (Math.random() < 0.5) {
            moss.action = "stumble";
            moss.vx = 0;
            moss.timer = 0.85;
            moss.pop = "OOPS!";
          }
        }
        // 2. Pip spins right next to Moss -> Moss joins in happily!
        else if (
          pip.action === "spin" &&
          Math.abs(pip.x - moss.x) < 12 &&
          moss.action !== "cry" &&
          moss.action !== "stumble"
        ) {
          interactCooldownRef.current = 4.0;
          moss.action = "play";
          moss.vx = 0;
          moss.timer = 2.0;
          moss.pop = "WOO!";
        }
        // 3. Sol supervises right near Moss when Moss is running wild -> Sol scolds politely!
        else if (
          sol.action === "supervise" &&
          moss.action === "run" &&
          Math.abs(sol.x - moss.x) < 8
        ) {
          interactCooldownRef.current = 4.0;
          sol.facing = moss.x >= sol.x ? 1 : -1;
          sol.pop = pick(SOL_SCOLD_LINES);
        }
      }

      // Apply GPU transform directly (zero React re-renders for movement!)
      applyPositions();

      // Only trigger a React update when action, facing, or speech bubble actually changed
      for (const id of SLIME_ORDER) {
        if (
          prevUi[id].action !== next[id].action ||
          prevUi[id].facing !== next[id].facing ||
          prevUi[id].pop !== next[id].pop
        ) {
          uiChanged = true;
          break;
        }
      }

      if (uiChanged) {
        setUiActors({
          recruiter: { action: next.recruiter.action, facing: next.recruiter.facing, pop: next.recruiter.pop },
          engineer: { action: next.engineer.action, facing: next.engineer.facing, pop: next.engineer.pop },
          client: { action: next.client.action, facing: next.client.facing, pop: next.client.pop },
          curious: { action: next.curious.action, facing: next.curious.facing, pop: next.curious.pop },
        });
      }

      if (isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const start = () => {
      if (rafId === 0 && isVisible && !document.hidden) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) start();
        else stop();
      },
      { rootMargin: "100px 0px 100px 0px", threshold: 0.01 }
    );
    observer.observe(stageEl);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    start();

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const handleMeddle = (id: SlimeId) => {
    playSlimeVoice(id, 3);
    const clicked = actorsRef.current[id];

    if (clicked.action === "stumble" || clicked.action === "cry") {
      clicked.action = "mad";
      clicked.vx = 0;
      clicked.targetId = null;
      clicked.timer = 1.8;
      clicked.pop = POP_LINES.mad[id];
    } else {
      clicked.action = "stumble";
      clicked.vx = 0;
      clicked.targetId = null;
      clicked.timer = 0.9;
      clicked.pop = POP_LINES.stumble[id];
    }

    setUiActors((prev) => ({
      ...prev,
      [id]: { action: clicked.action, facing: clicked.facing, pop: clicked.pop },
    }));
  };

  return (
    <div
      ref={stageRef}
      aria-label="Playful Slime Council roaming strip"
      className="relative left-1/2 isolate z-0 h-28 w-screen -ml-[50vw] overflow-x-clip overflow-y-visible select-none sm:h-32"
    >
      {SLIME_ORDER.map((id) => {
        const actor = uiActors[id];
        const lane = DEPTH_LANE[id];
        return (
          <div
            key={id}
            ref={(node) => {
              elRefs.current[id] = node;
            }}
            style={{
              left: 0,
              bottom: `${lane.bottom}px`,
              zIndex: lane.zIndex,
              willChange: "transform",
              transform: `translate3d(calc(${INITIAL_ACTORS[id].x}vw - 50%), 0, 0)`,
            }}
            className="absolute flex flex-col items-center"
          >
            <AnimatePresence>
              {actor.pop && (
                <motion.span
                  key={`${id}-${actor.pop}`}
                  initial={{ opacity: 0, y: 4, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.8 }}
                  transition={{ duration: 0.16 }}
                  className="pointer-events-none -mb-2 whitespace-nowrap rounded-md border-2 border-zinc-900 bg-white px-1.5 py-0.5 font-mono text-[9px] font-black text-zinc-950 shadow-[2px_2px_0_#111114] dark:border-white/80 dark:bg-zinc-900 dark:text-white dark:shadow-[2px_2px_0_rgba(255,255,255,0.2)] sm:mb-1 sm:text-[10px]"
                >
                  {actor.pop}
                </motion.span>
              )}
            </AnimatePresence>

            <div className="scale-[0.78] origin-bottom sm:scale-100">
              <SlimeAvatar
                slimeId={id}
                size={72}
                action={actor.action}
                facing={actor.facing}
                onPoke={() => handleMeddle(id)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
