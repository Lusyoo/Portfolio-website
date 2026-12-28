"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SlimeId } from "@/types/portfolio";
import { SLIME_ORDER } from "@/lib/slimes";
import { playBlackVoice, playSlimeVoice } from "@/lib/slimeVoice";
import { SlimeAvatar, type SlimeAction } from "@/components/slimes/SlimeAvatar";
import { BlackSlime } from "@/components/slimes/BlackSlime";
import { BattleFxCanvas, type BattleForces } from "@/components/slimes/BattleFxCanvas";

type PlaygroundPhase =
  | "roam"
  | "clash"
  | "tar_tie"
  | "dragging"
  | "captured"
  | "moss_eating";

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
  const blackRef = useRef<HTMLDivElement | null>(null);
  const tarRopeRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<PlaygroundPhase>("roam");
  const phaseRef = useRef<PlaygroundPhase>("roam");
  const phaseTimerRef = useRef<number>(0);
  const blackXRef = useRef<number>(92);
  const startLoopRef = useRef<(() => void) | null>(null);
  const forcesRef = useRef<BattleForces>({
    offsetX: { recruiter: 0, engineer: 0, client: 0, curious: 0 },
    offsetY: { recruiter: 0, engineer: 0, client: 0, curious: 0 },
    boosts: { recruiter: 0, engineer: 0, client: 0, curious: 0 },
  });
  const [blackHovered, setBlackHovered] = useState(false);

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
      let minX = 100;
      const forces = forcesRef.current;
      for (const id of SLIME_ORDER) {
        const el = elRefs.current[id];
        const x = actorsRef.current[id].x;
        if (x < minX) minX = x;
        if (el) {
          const ox = phaseRef.current === "clash" ? forces.offsetX[id] : 0;
          const oy = phaseRef.current === "clash" ? forces.offsetY[id] : 0;
          el.style.transform = `translate3d(calc(${x}vw - 50% + ${ox}px), ${oy}px, 0)`;
        }
      }
      if (blackRef.current) {
        blackRef.current.style.transform = `translate3d(calc(${blackXRef.current}vw - 50%), 0, 0)`;
      }
      if (tarRopeRef.current) {
        const startX = Math.max(-10, minX);
        const endX = Math.min(118, blackXRef.current);
        const width = Math.max(0, endX - startX);
        tarRopeRef.current.style.left = `${startX}vw`;
        tarRopeRef.current.style.width = `${width}vw`;
      }
    };

    applyPositions();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      interactCooldownRef.current = Math.max(0, interactCooldownRef.current - dt);

      const next = actorsRef.current;
      let uiChanged = false;
      const currentPhase = phaseRef.current;

      // Snapshot discrete UI fields before updating
      const prevUi: Record<SlimeId, { action: SlimeAction; facing: 1 | -1; pop: string | null }> = {
        recruiter: { action: next.recruiter.action, facing: next.recruiter.facing, pop: next.recruiter.pop },
        engineer: { action: next.engineer.action, facing: next.engineer.facing, pop: next.engineer.pop },
        client: { action: next.client.action, facing: next.client.facing, pop: next.client.pop },
        curious: { action: next.curious.action, facing: next.curious.facing, pop: next.curious.pop },
      };

      // Handle Black clash, symbiote web tie-up, drag & Moss-eating scripted phases
      if (currentPhase === "clash") {
        phaseTimerRef.current -= dt;
        // Black glides smoothly into menacing position at x=87%
        blackXRef.current += (87 - blackXRef.current) * Math.min(1, dt * 7);
        applyPositions();
        if (phaseTimerRef.current <= 0) {
          phaseRef.current = "tar_tie";
          phaseTimerRef.current = 1.05;
          setPhase("tar_tie");
          playBlackVoice(2);
          setUiActors({
            recruiter: { action: "stumble", facing: 1, pop: "MY SHIELD!!" },
            engineer: { action: "mad", facing: 1, pop: "TOO STRONG!!" },
            client: { action: "stumble", facing: 1, pop: "OVERWHELMED!!" },
            curious: { action: "play", facing: 1, pop: "OOOOH STICKY!!" },
          });
        }
        if (isVisible && !document.hidden) rafId = requestAnimationFrame(tick);
        else rafId = 0;
        return;
      }

      if (currentPhase === "tar_tie") {
        phaseTimerRef.current -= dt;
        blackXRef.current += (88 - blackXRef.current) * Math.min(1, dt * 8);
        if (phaseTimerRef.current <= 0) {
          phaseRef.current = "dragging";
          setPhase("dragging");
          playBlackVoice(1);
        }
        applyPositions();
        if (isVisible && !document.hidden) rafId = requestAnimationFrame(tick);
        else rafId = 0;
        return;
      }

      if (currentPhase === "dragging") {
        const dragSpeed = 48; // vw/sec pulling everyone off to the right
        blackXRef.current += dragSpeed * dt;
        let allOffscreen = blackXRef.current > 114;
        for (const id of SLIME_ORDER) {
          next[id].x += dragSpeed * dt;
          if (next[id].x < 112) allOffscreen = false;
        }
        applyPositions();
        if (allOffscreen) {
          phaseRef.current = "captured";
          setPhase("captured");
        }
        if (isVisible && !document.hidden) rafId = requestAnimationFrame(tick);
        else rafId = 0;
        return;
      }

      if (currentPhase === "captured") {
        if (isVisible && !document.hidden) rafId = requestAnimationFrame(tick);
        else rafId = 0;
        return;
      }

      if (currentPhase === "moss_eating") {
        phaseTimerRef.current -= dt;
        // Moss hops in from right edge chewing tar; others follow behind
        next.curious.x += (62 - next.curious.x) * Math.min(1, dt * 4.5);
        if (phaseTimerRef.current < 0.85) {
          next.recruiter.x += (22 - next.recruiter.x) * Math.min(1, dt * 4);
          next.engineer.x += (42 - next.engineer.x) * Math.min(1, dt * 4);
          next.client.x += (80 - next.client.x) * Math.min(1, dt * 4);
        }
        applyPositions();
        if (phaseTimerRef.current <= 0) {
          phaseRef.current = "roam";
          setPhase("roam");
          for (const id of SLIME_ORDER) {
            next[id].action = "run";
            const dir = Math.random() > 0.5 ? 1 : -1;
            next[id].vx = dir * SPEED_BY_SLIME[id];
            next[id].facing = dir;
            next[id].timer = 2.0 + Math.random() * 1.5;
            next[id].pop = null;
          }
          setUiActors({
            recruiter: { action: next.recruiter.action, facing: next.recruiter.facing, pop: "FREE!!" },
            engineer: { action: next.engineer.action, facing: next.engineer.facing, pop: "NEVER AGAIN." },
            client: { action: next.client.action, facing: next.client.facing, pop: "BACK TO WORK." },
            curious: { action: next.curious.action, facing: next.curious.facing, pop: "YUMMY!" },
          });
        }
        if (isVisible && !document.hidden) rafId = requestAnimationFrame(tick);
        else rafId = 0;
        return;
      }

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
    startLoopRef.current = start;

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

  const handleCallBlack = () => {
    if (phaseRef.current !== "roam") return;
    playBlackVoice(2);
    playSlimeVoice("engineer", 2, "soft");
    setBlackHovered(false);

    // Line the 4 slimes up cleanly on the left/center so they visibly fight back together
    const slots = [14, 30, 46, 62];
    SLIME_ORDER.forEach((id, i) => {
      const a = actorsRef.current[id];
      a.x = slots[i];
      a.vx = 0;
      a.targetId = null;
      a.facing = 1;
      a.action = id === "engineer" ? "mad" : "cheer";
    });

    blackXRef.current = 98;
    phaseTimerRef.current = 2.65;
    phaseRef.current = "clash";
    setPhase("clash");
    startLoopRef.current?.();

    setUiActors({
      recruiter: { action: "cheer", facing: 1, pop: "CURLY SHIELD!!" },
      engineer: { action: "mad", facing: 1, pop: "IT REGENERATES?!" },
      client: { action: "cheer", facing: 1, pop: "STICKY BARRIER!!" },
      curious: { action: "play", facing: 1, pop: "TENTACLE FIGHT!!" },
    });
  };

  const handleMossEatTar = () => {
    if (phaseRef.current !== "captured") return;
    playSlimeVoice("curious", 4);

    // Position Moss at the right edge ready to chomp in, others right behind
    actorsRef.current.curious.x = 96;
    actorsRef.current.recruiter.x = 112;
    actorsRef.current.engineer.x = 116;
    actorsRef.current.client.x = 120;

    phaseTimerRef.current = 1.55;
    phaseRef.current = "moss_eating";
    setPhase("moss_eating");
    startLoopRef.current?.();

    setUiActors({
      recruiter: { action: "cheer", facing: -1, pop: "GO MOSS!!" },
      engineer: { action: "run", facing: -1, pop: "FINALLY..." },
      client: { action: "run", facing: -1, pop: "RESUMING..." },
      curious: { action: "play", facing: -1, pop: "NOM NOM NOM!!" },
    });
  };

  const handleMeddle = (id: SlimeId) => {
    // Interactive clash boost: clicking a slime during clash supercharges their defense!
    if (phaseRef.current === "clash") {
      playSlimeVoice(id, 2);
      forcesRef.current.boosts[id] = 1;
      return;
    }
    if (phaseRef.current !== "roam") return;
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

  const isTarred = phase === "tar_tie" || phase === "dragging";
  const isBattle = phase === "clash" || isTarred;
  const showFxCanvas = isBattle || phase === "moss_eating";

  return (
    <motion.div
      ref={stageRef}
      aria-label="Playful Slime Council roaming strip"
      animate={
        phase === "tar_tie"
          ? { x: [0, -5, 5, -3, 3, 0], y: [0, 2, -2, 1, 0] }
          : { x: 0, y: 0 }
      }
      transition={{ duration: 0.36 }}
      className="relative left-1/2 isolate z-0 h-28 w-screen -ml-[50vw] overflow-x-clip overflow-y-visible select-none sm:h-32"
    >
      {/* Live 60fps Canvas Battle FX: Kraken tentacles, Hex katana chops, Prep curly dome, Sol sticky shield, Moss tentacles */}
      {phase !== "roam" && phase !== "captured" && (
        <BattleFxCanvas
          phase={phase}
          forcesRef={forcesRef}
          getPositions={() => ({
            slimes: {
              recruiter: actorsRef.current.recruiter.x,
              engineer: actorsRef.current.engineer.x,
              client: actorsRef.current.client.x,
              curious: actorsRef.current.curious.x,
            },
            blackX: blackXRef.current,
          })}
        />
      )}

      {/* Hidden ref anchor kept for tarRopeRef compatibility */}
      <div ref={tarRopeRef} className="hidden" aria-hidden="true" />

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
            className={`absolute flex flex-col items-center ${
              phase === "captured" ? "opacity-0 pointer-events-none" : ""
            }`}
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

            <div className="relative scale-[0.78] origin-bottom sm:scale-100">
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

      {/* Black peeking from the right edge during roam */}
      <AnimatePresence>
        {phase === "roam" && (
          <motion.button
            key="black-peeker"
            type="button"
            onClick={handleCallBlack}
            onMouseEnter={() => setBlackHovered(true)}
            onMouseLeave={() => setBlackHovered(false)}
            aria-label="Call Black to tie up the slimes in tar"
            initial={{ x: 40, opacity: 0 }}
            animate={{
              x: blackHovered ? -2 : 12,
              opacity: 1,
              rotate: blackHovered ? -4 : -9,
            }}
            exit={{ x: 48, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="group absolute bottom-1 right-2 z-[50] flex cursor-pointer flex-col items-end p-1 focus:outline-none sm:right-3"
          >
            <AnimatePresence>
              {blackHovered && (
                <motion.span
                  initial={{ opacity: 0, y: 4, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 2, scale: 0.9 }}
                  transition={{ duration: 0.14 }}
                  className="pointer-events-none mr-5 mb-0.5 whitespace-nowrap rounded-md border-2 border-zinc-900 bg-zinc-950 px-2 py-0.5 font-mono text-[10px] font-black text-zinc-100 shadow-[2px_2px_0_#111114] dark:border-zinc-200/70"
                >
                  Call Black?
                </motion.span>
              )}
            </AnimatePresence>
            <div className="scale-[0.82] origin-bottom-right sm:scale-100">
              <BlackSlime size={68} pose="peek" />
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Black levitating during clash, Kraken constriction, and dragging off right */}
      {isBattle && (
        <div
          ref={blackRef}
          style={{
            left: 0,
            bottom: "4px",
            zIndex: 48,
            willChange: "transform",
            transform: `translate3d(calc(${blackXRef.current}vw - 50%), 0, 0)`,
          }}
          className="pointer-events-none absolute flex flex-col items-center"
        >
          <span className="mb-0.5 whitespace-nowrap rounded-md border-2 border-zinc-900 bg-zinc-950 px-2 py-0.5 font-mono text-[10px] font-black text-zinc-100 shadow-[2px_2px_0_#111114] dark:border-zinc-200/70">
            {phase === "clash"
              ? "FUTILE."
              : phase === "tar_tie"
              ? "GOTCHA."
              : "COMING WITH ME."}
          </span>
          <div className="scale-[0.82] origin-bottom sm:scale-100">
            <BlackSlime size={74} pose={phase === "dragging" ? "drag" : "grab"} />
          </div>
        </div>
      )}

      {/* Captured state: Moss peeking & struggling on the right edge in Black's spot — click Moss to chomp free! */}
      <AnimatePresence>
        {phase === "captured" && (
          <motion.button
            key="moss-struggling-peeker"
            type="button"
            onClick={handleMossEatTar}
            aria-label="Help Moss chomp through the black tar to free the slimes"
            initial={{ x: 44, opacity: 0 }}
            animate={{
              x: [14, 6, 16, 8, 14],
              y: [0, -3, 1, -2, 0],
              rotate: [-6, -13, -4, -11, -6],
              opacity: 1,
            }}
            exit={{ x: 48, opacity: 0 }}
            transition={{
              x: { duration: 0.9, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 0.65, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 0.9, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 0.25 },
            }}
            className="group absolute bottom-1 right-2 z-[50] flex cursor-pointer flex-col items-end p-1 focus:outline-none sm:right-3"
          >
            <span className="pointer-events-none mr-5 mb-0.5 whitespace-nowrap rounded-md border-2 border-zinc-900 bg-white px-2 py-0.5 font-mono text-[10px] font-black text-emerald-700 shadow-[2px_2px_0_#111114] transition group-hover:scale-105 dark:border-emerald-400/80 dark:bg-zinc-900 dark:text-[#4ef0a8]">
              <span className="group-hover:hidden">HELP!! (TAP ME!)</span>
              <span className="hidden group-hover:inline">CHOMP THE TAR!!</span>
            </span>

            <div className="relative scale-[0.82] origin-bottom-right sm:scale-100">
              <SlimeAvatar
                slimeId="curious"
                size={70}
                action="stumble"
                facing={-1}
                interactive={false}
              />
              {/* Pure-black Kraken tentacle coiled around Moss pulling him right */}
              <svg
                viewBox="0 0 84 72"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M16 44 Q36 52 56 42 Q70 36 86 44 L86 52 Q68 46 54 51 Q34 59 14 51 Z"
                  fill="#050507"
                  stroke="#222228"
                  strokeWidth="1.2"
                />
                <path
                  d="M20 55 Q38 49 58 56 Q72 60 86 56 L86 63 Q70 67 54 62 Q36 57 18 61 Z"
                  fill="#050507"
                  stroke="#222228"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
