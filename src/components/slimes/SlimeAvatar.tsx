"use client";

import React, { useEffect, useRef } from "react";
import type { SlimeExpression, SlimeId } from "@/types/portfolio";
import { SLIMES } from "@/lib/slimes";
import { playSlimeVoice } from "@/lib/slimeVoice";

export type SlimeAction =
  | "idle"
  | "run"
  | "stumble"
  | "cry"
  | "mad"
  | "cheer"
  | "spin"
  | "inspect"
  | "supervise"
  | "play";

interface SlimeAvatarProps {
  slimeId: SlimeId;
  size?: number;
  expression?: SlimeExpression;
  mood?: "default" | "client_pitch";
  action?: SlimeAction;
  facing?: 1 | -1;
  hovered?: boolean;
  interactive?: boolean;
  onPoke?: () => void;
  className?: string;
}

const GRAPHIC_PALETTE: Record<
  SlimeId,
  {
    hairMain: string;
    hairShade: string;
    hairHighlight: string;
    eyeFill: string;
    orbMain: string;
    orbHighlight: string;
    strap: string;
  }
> = {
  recruiter: {
    hairMain: "#ff74b8",
    hairShade: "#db2777",
    hairHighlight: "#fbcfe8",
    eyeFill: "#ffd6ea",
    orbMain: "#ff74b8",
    orbHighlight: "#fff0f7",
    strap: "#e6dcc5",
  },
  engineer: {
    hairMain: "#7aa2f7",
    hairShade: "#4b6cb7",
    hairHighlight: "#dbeafe",
    eyeFill: "#e0ecff",
    orbMain: "#7aa2f7",
    orbHighlight: "#eff6ff",
    strap: "#d6d3c9",
  },
  client: {
    hairMain: "#f8fafc",
    hairShade: "#cbd5e1",
    hairHighlight: "#ffffff",
    eyeFill: "#e2e8f0",
    orbMain: "#f8fafc",
    orbHighlight: "#ffffff",
    strap: "#d4c9b0",
  },
  curious: {
    hairMain: "#4ef0a8",
    hairShade: "#059669",
    hairHighlight: "#bbf7d0",
    eyeFill: "#c8ffe6",
    orbMain: "#4ef0a8",
    orbHighlight: "#e6fff4",
    strap: "#e0c882",
  },
};

// Single shared pointer tracker across all SlimeAvatar instances (avoids 16+ window listeners)
const sharedPointer = { x: 0, y: 0, active: false };
let pointerSubscribers = 0;

function onGlobalPointerMove(e: PointerEvent) {
  sharedPointer.x = e.clientX;
  sharedPointer.y = e.clientY;
  sharedPointer.active = true;
}

function subscribeGlobalPointer() {
  if (pointerSubscribers === 0 && typeof window !== "undefined") {
    window.addEventListener("pointermove", onGlobalPointerMove, { passive: true });
  }
  pointerSubscribers += 1;
  return () => {
    pointerSubscribers = Math.max(0, pointerSubscribers - 1);
    if (pointerSubscribers === 0 && typeof window !== "undefined") {
      window.removeEventListener("pointermove", onGlobalPointerMove);
    }
  };
}

export const SlimeAvatar = React.memo(function SlimeAvatar({
  slimeId,
  size = 96,
  expression = "idle",
  mood = "default",
  action = "idle",
  facing = 1,
  hovered = false,
  interactive = true,
  onPoke,
  className = "",
}: SlimeAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const springRef = useRef({
    scaleX: 1,
    scaleY: 1,
    vx: 0,
    vy: 0,
    blinkTimer: 2.4 + Math.random() * 2.2,
    blinkProgress: 0,
    hoverBlend: 0,
  });
  const expressionRef = useRef<SlimeExpression>(expression);
  expressionRef.current = expression;
  const moodRef = useRef<"default" | "client_pitch">(mood);
  moodRef.current = mood;
  const actionRef = useRef<SlimeAction>(action);
  actionRef.current = action;
  const facingRef = useRef<1 | -1>(facing);
  facingRef.current = facing;
  const hoveredRef = useRef<boolean>(hovered);
  hoveredRef.current = hovered;

  const triggerSquish = (strength = 0.24) => {
    springRef.current.vx += strength * 14;
    springRef.current.vy -= strength * 14;
  };

  useEffect(() => {
    if (hovered) {
      if (slimeId === "curious") triggerSquish(0.36);
      else if (slimeId === "recruiter") triggerSquish(0.28);
      else if (slimeId === "client") triggerSquish(0.18);
      else triggerSquish(0.08);
    }
  }, [hovered, slimeId]);

  useEffect(() => {
    if (expression === "excited") triggerSquish(0.28);
    else if (expression === "talking") triggerSquish(0.14);
  }, [expression]);

  useEffect(() => {
    return subscribeGlobalPointer();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.scale(dpr, dpr);

    const s = size;
    const persona = SLIMES[slimeId];
    const pal = GRAPHIC_PALETTE[slimeId];
    let animId = 0;
    let isVisible = true;
    let lastTime = performance.now();
    let cachedRect: DOMRect | null = null;
    let lastRectCheck = 0;

    const drawComicStar = (
      x: number,
      y: number,
      r: number,
      fill: string,
      ink: string,
      lw: number
    ) => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r * 0.28, y - r * 0.28);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x + r * 0.28, y + r * 0.28);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r * 0.28, y + r * 0.28);
      ctx.lineTo(x - r, y);
      ctx.lineTo(x - r * 0.28, y - r * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;
      const expr = expressionRef.current;
      const isPitch = moodRef.current === "client_pitch";
      const act = actionRef.current;
      const faceDir = facingRef.current;

      // Spring-damper jelly physics
      const sp = springRef.current;
      const isHovered = hoveredRef.current;
      sp.hoverBlend += ((isHovered ? 1 : 0) - sp.hoverBlend) * Math.min(1, dt * 10);
      const hb = sp.hoverBlend;

      const stiffness = slimeId === "curious" && hb > 0.2 ? 140 : 175;
      const damping = slimeId === "curious" && hb > 0.2 ? 7.5 : 10.5;
      let targetX = expr === "talking" ? 1 + Math.sin(t * 14) * 0.04 : 1;
      let targetY = expr === "talking" ? 1 - Math.sin(t * 14) * 0.04 : 1;

      if (hb > 0.01) {
        if (slimeId === "curious") {
          targetX += Math.sin(t * 9.5) * 0.08 * hb;
          targetY -= Math.sin(t * 9.5) * 0.08 * hb;
        } else if (slimeId === "recruiter") {
          const hop = Math.abs(Math.sin(t * 7.5));
          targetX -= (hop - 0.5) * 0.08 * hb;
          targetY += (hop - 0.5) * 0.08 * hb;
        } else if (slimeId === "client") {
          targetX += Math.sin(t * 4) * 0.025 * hb;
          targetY -= Math.sin(t * 4) * 0.025 * hb;
        }
      }

      const ax = (targetX - sp.scaleX) * stiffness - sp.vx * damping;
      const ay = (targetY - sp.scaleY) * stiffness - sp.vy * damping;
      sp.vx += ax * dt;
      sp.vy += ay * dt;
      sp.scaleX += sp.vx * dt;
      sp.scaleY += sp.vy * dt;

      // Blink timer
      sp.blinkTimer -= dt;
      if (sp.blinkTimer <= 0) {
        sp.blinkProgress += dt * 12;
        if (sp.blinkProgress >= Math.PI) {
          sp.blinkProgress = 0;
          sp.blinkTimer = 2.6 + Math.random() * 3.2;
        }
      }

      // Eye look offset
      let lookX = 0;
      let lookY = 0;
      if (isPitch && slimeId === "engineer") {
        // Hex side-eyes right toward Moss irritably!
        lookX = s * 0.032;
        lookY = s * 0.006;
      } else if (isPitch && slimeId === "curious") {
        // Moss looks around playfully
        lookX = Math.sin(t * 3) * s * 0.025;
        lookY = -s * 0.014;
      } else if (expr === "thinking") {
        lookX = Math.sin(t * 2.8) * s * 0.025;
        lookY = -s * 0.015;
      } else if (sharedPointer.active) {
        if (!cachedRect || now - lastRectCheck > 280) {
          cachedRect = canvas.getBoundingClientRect();
          lastRectCheck = now;
        }
        const rcx = cachedRect.left + cachedRect.width / 2;
        const rcy = cachedRect.top + cachedRect.height / 2;
        const dx = sharedPointer.x - rcx;
        const dy = sharedPointer.y - rcy;
        const dist = Math.hypot(dx, dy) || 1;
        const maxOffset = s * 0.028;
        const factor = Math.min(dist / 150, 1);
        lookX = (dx / dist) * maxOffset * factor;
        lookY = (dy / dist) * maxOffset * factor;
      }

      ctx.clearRect(0, 0, s, s);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      const ink = "#111114";
      const lw = Math.max(1.8, s * 0.026);
      const thinLw = Math.max(1.2, s * 0.017);
      const cx = s / 2;
      const baseY = s * 0.88;

      const baseFloatY =
        act === "run"
          ? slimeId === "engineer"
            ? Math.sin(t * 6) * s * 0.01 // Hex: cold, composed upright walk
            : slimeId === "recruiter"
            ? -Math.abs(Math.sin(t * 7.5)) * s * 0.095 // Pip: graceful ballerina leap/tiptoe
            : slimeId === "client"
            ? -Math.abs(Math.sin(t * 13)) * s * 0.045 // Sol: crisp professional jog
            : -Math.abs(Math.sin(t * 20)) * s * 0.04 // Moss: rapid Naruto sprint
          : act === "spin"
          ? -Math.abs(Math.sin(t * 9)) * s * 0.09 // Pip: graceful ballerina spin
          : act === "play"
          ? -Math.abs(Math.sin(t * 8)) * s * 0.065 // Moss: playful hopping
          : act === "inspect"
          ? s * 0.015 // Hex: crouched slightly inspecting
          : act === "supervise"
          ? Math.sin(t * 3) * s * 0.012 // Sol: calm composed supervising
          : act === "cheer"
          ? -Math.abs(Math.sin(t * 10)) * s * 0.085
          : act === "stumble"
          ? s * 0.04
          : act === "cry"
          ? s * 0.025 + Math.sin(t * 16) * s * 0.008
          : act === "mad"
          ? -Math.abs(Math.sin(t * 15)) * s * 0.035
          : Math.sin(t * (expr === "excited" ? 7 : 3)) *
            (expr === "excited" ? s * 0.032 : s * 0.016);

      let actionTilt = 0;
      if (act === "run") {
        if (slimeId === "engineer") actionTilt = 0; // Hex: cold upright posture
        else if (slimeId === "recruiter") actionTilt = Math.sin(t * 7.5) * 0.14; // Pip: ballerina sway
        else if (slimeId === "client") actionTilt = 0.08; // Sol: clean athletic lean
        else actionTilt = 0.36; // Moss: deep aerodynamic Naruto run lean!
      }
      else if (act === "spin") actionTilt = Math.sin(t * 9) * 0.16;
      else if (act === "inspect") actionTilt = 0.14;
      else if (act === "supervise") actionTilt = -0.03;
      else if (act === "play") actionTilt = Math.sin(t * 8) * 0.14;
      else if (act === "stumble") actionTilt = 0.42 + Math.sin(t * 20) * 0.06;
      else if (act === "cry") actionTilt = Math.sin(t * 14) * 0.06;
      else if (act === "mad") actionTilt = Math.sin(t * 18) * 0.07;
      else if (act === "cheer") actionTilt = Math.sin(t * 10) * 0.08;

      let hoverFloatY = 0;
      let hoverTilt = 0;
      if (hb > 0.01) {
        if (slimeId === "recruiter") {
          hoverFloatY = -Math.abs(Math.sin(t * 7.5)) * s * 0.08 * hb;
          hoverTilt = Math.sin(t * 7.5) * 0.07 * hb;
        } else if (slimeId === "engineer") {
          hoverFloatY = (-s * 0.065 + Math.sin(t * 2.5) * s * 0.012) * hb;
          hoverTilt = 0;
        } else if (slimeId === "client") {
          hoverFloatY = (-s * 0.03 + Math.sin(t * 3.8) * s * 0.014) * hb;
          hoverTilt = (-0.07 + Math.sin(t * 3.8) * 0.03) * hb;
        } else {
          hoverFloatY = -Math.abs(Math.sin(t * 5)) * s * 0.045 * hb;
          hoverTilt = Math.sin(t * 5) * 0.085 * hb;
        }
      }

      const floatY = baseFloatY * (1 - hb * 0.6) + hoverFloatY;

      // Crisp graphic ground shadow
      const shadowScale = Math.max(0.62, 1 + floatY / (s * 0.28));
      ctx.fillStyle = "rgba(17, 17, 20, 0.28)";
      ctx.beginPath();
      ctx.ellipse(
        cx,
        s * 0.91,
        s * 0.27 * sp.scaleX * shadowScale,
        s * 0.048 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Smooth ballerina horizontal pirouette squash when spinning
      const spinScaleX = act === "spin" ? Math.cos(t * 6.5) : 1;
      const clampedSpin = Math.abs(spinScaleX) < 0.25 ? (spinScaleX >= 0 ? 0.25 : -0.25) : spinScaleX;

      ctx.save();
      ctx.translate(cx, baseY + floatY);
      ctx.scale(faceDir * sp.scaleX * clampedSpin, sp.scaleY);
      ctx.rotate(hoverTilt + actionTilt);
      ctx.translate(-cx, -baseY);

      const wave = Math.sin(t * 4) * s * 0.016;

      // ================================================================
      // 1. SOLID BLACK HOOD INTERIOR SHADOW + BACK HAIR SILHOUETTE
      // ================================================================
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(cx, s * 0.49, s * 0.29, s * 0.21, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chunky cel-shaded back hair per personality
      ctx.fillStyle = pal.hairShade;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;

      if (slimeId === "recruiter") {
        // Pip: chunky graphic curly ringlet puffs
        const puffs = [
          { x: cx - s * 0.28, y: s * 0.56, r: s * 0.085 },
          { x: cx - s * 0.32 + wave * 0.4, y: s * 0.68, r: s * 0.085 },
          { x: cx + s * 0.28, y: s * 0.56, r: s * 0.085 },
          { x: cx + s * 0.32 - wave * 0.4, y: s * 0.68, r: s * 0.085 },
        ];
        for (const p of puffs) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (slimeId === "engineer") {
        // Hex: sharp angular geometric side-locks
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.25, s * 0.46);
        ctx.lineTo(cx - s * 0.31, s * 0.66);
        ctx.lineTo(cx - s * 0.2, s * 0.72);
        ctx.lineTo(cx + s * 0.2, s * 0.72);
        ctx.lineTo(cx + s * 0.31, s * 0.66);
        ctx.lineTo(cx + s * 0.25, s * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (slimeId === "client") {
        // Sol: clean angular formal nape
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.24, s * 0.46);
        ctx.lineTo(cx - s * 0.27, s * 0.63);
        ctx.lineTo(cx + s * 0.27, s * 0.63);
        ctx.lineTo(cx + s * 0.24, s * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Moss: chunky spiky-blobby slime locks flaring on sides
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.24, s * 0.46);
        ctx.lineTo(cx - s * 0.36, s * 0.54 + wave * 0.3);
        ctx.lineTo(cx - s * 0.28, s * 0.61);
        ctx.lineTo(cx - s * 0.34, s * 0.71 - wave * 0.3);
        ctx.lineTo(cx - s * 0.21, s * 0.72);
        ctx.lineTo(cx + s * 0.21, s * 0.72);
        ctx.lineTo(cx + s * 0.34, s * 0.71 + wave * 0.3);
        ctx.lineTo(cx + s * 0.28, s * 0.61);
        ctx.lineTo(cx + s * 0.36, s * 0.54 - wave * 0.3);
        ctx.lineTo(cx + s * 0.24, s * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // ================================================================
      // 2. CHIBI BOOTS / FEET (RUNNING, STUMBLING, STOMPING)
      // ================================================================
      const footCycle =
        act === "run"
          ? slimeId === "engineer"
            ? Math.sin(t * 7) * s * 0.025 // Hex: calm measured cold walk
            : slimeId === "recruiter"
            ? Math.sin(t * 7.5) * s * 0.05 // Pip: tiptoe ballerina step
            : slimeId === "client"
            ? Math.sin(t * 13) * s * 0.05 // Sol: steady athletic jog
            : Math.sin(t * 24) * s * 0.065 // Moss: turbo ninja legs!
          : act === "mad"
          ? Math.sin(t * 18) * s * 0.04
          : act === "stumble"
          ? Math.sin(t * 22) * s * 0.05
          : act === "cheer" || expr === "excited" || (hb > 0.2 && (slimeId === "recruiter" || slimeId === "curious"))
          ? Math.sin(t * 12) * s * 0.036
          : 0;
      const footSwingX =
        act === "run"
          ? slimeId === "engineer"
            ? Math.cos(t * 7) * s * 0.025
            : slimeId === "recruiter"
            ? Math.cos(t * 7.5) * s * 0.035
            : slimeId === "client"
            ? Math.cos(t * 13) * s * 0.045
            : Math.cos(t * 24) * s * 0.065
          : 0;
      ctx.fillStyle = "#2d2a30";
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;

      // Left chibi boot
      ctx.beginPath();
      ctx.roundRect(
        cx - s * 0.17 + footSwingX,
        s * 0.79 + footCycle,
        s * 0.12,
        s * 0.1,
        s * 0.048
      );
      ctx.fill();
      ctx.stroke();

      // Right chibi boot
      ctx.beginPath();
      ctx.roundRect(
        cx + s * 0.05 - footSwingX,
        s * 0.79 - footCycle,
        s * 0.12,
        s * 0.1,
        s * 0.048
      );
      ctx.fill();
      ctx.stroke();

      // ================================================================
      // 3. EXPRESSIVE CHIBI ARMS & HANDS (PUMPING, FLAILING, WAVING)
      // ================================================================
      const drawChibiArm = (side: -1 | 1, ax: number, ay: number, angle: number) => {
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle);
        // Little sleeve stub
        ctx.fillStyle = "#3f3b44";
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.roundRect(-s * 0.045, -s * 0.025, s * 0.09, s * 0.075, s * 0.035);
        ctx.fill();
        ctx.stroke();
        // Rounded chibi hand
        ctx.fillStyle = "#fff5ea";
        ctx.beginPath();
        ctx.arc(0, s * 0.055, s * 0.046, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      const cheerLift =
        isPitch && slimeId === "curious"
          ? -s * 0.11 + Math.sin(t * 9) * s * 0.038
          : isPitch && slimeId === "recruiter"
          ? -s * 0.045 + Math.sin(t * 6.5) * s * 0.019
          : expr === "excited" || (hb > 0.2 && (slimeId === "recruiter" || slimeId === "curious"))
          ? -s * 0.11 * Math.max(hb, expr === "excited" ? 0.9 : 0) + Math.sin(t * 11) * s * 0.02
          : 0;
      const solWave =
        slimeId === "client" && (hb > 0.2 || isPitch)
          ? isPitch
            ? -s * 0.03
            : -s * 0.12 * hb + Math.sin(t * 10) * s * 0.025
          : 0;

      let leftArmAngle = 0.45;
      let rightArmAngle = -0.45;
      let leftArmY = s * 0.71 + cheerLift;
      let rightArmY = s * 0.71 + (slimeId === "client" ? solWave : cheerLift);

      if (act === "run") {
        if (slimeId === "engineer") {
          // Hex: cold walk, arms neatly tucked still at his sides
          leftArmAngle = 0.14 + Math.sin(t * 7) * 0.08;
          rightArmAngle = -0.14 - Math.sin(t * 7) * 0.08;
        } else if (slimeId === "recruiter") {
          // Pip: ballerina dance — one arm arched high, other extended gracefully
          leftArmAngle = 2.65 + Math.sin(t * 7.5) * 0.25;
          rightArmAngle = -1.25 + Math.sin(t * 7.5) * 0.3;
          leftArmY = s * 0.65;
          rightArmY = s * 0.69;
        } else if (slimeId === "client") {
          // Sol: disciplined professional rhythmic arm pump
          leftArmAngle = 0.55 + Math.sin(t * 13) * 0.7;
          rightArmAngle = -0.55 - Math.sin(t * 13) * 0.7;
        } else {
          // Moss: classic Naruto run — BOTH arms swept straight back behind him!
          leftArmAngle = 1.28 + Math.sin(t * 18) * 0.08;
          rightArmAngle = 1.18 - Math.sin(t * 18) * 0.08;
          leftArmY = s * 0.7;
          rightArmY = s * 0.72;
        }
      } else if (act === "spin") {
        // Pip: both arms arched gracefully like a spinning ballerina!
        leftArmAngle = 2.7;
        rightArmAngle = -2.7;
        leftArmY = s * 0.64;
        rightArmY = s * 0.64;
      } else if (act === "inspect") {
        // Hex: one arm tinkering/fixing, other steady
        leftArmAngle = 0.25;
        rightArmAngle = -1.6 + Math.sin(t * 12) * 0.35;
        rightArmY = s * 0.68;
      } else if (act === "supervise") {
        // Sol: holding clipboard in left hand, writing notes with right hand
        leftArmAngle = 1.05;
        rightArmAngle = -1.1 + Math.sin(t * 10) * 0.22;
        leftArmY = s * 0.7;
        rightArmY = s * 0.7;
      } else if (act === "play") {
        // Moss: tossing/juggling his glowing green play orb!
        leftArmAngle = 1.8 + Math.sin(t * 10) * 0.45;
        rightArmAngle = -1.8 - Math.sin(t * 10) * 0.45;
        leftArmY = s * 0.67;
        rightArmY = s * 0.67;
      } else if (act === "stumble") {
        leftArmAngle = 2.1 + Math.sin(t * 22) * 0.4;
        rightArmAngle = -2.1 - Math.sin(t * 22) * 0.4;
        leftArmY = s * 0.66;
        rightArmY = s * 0.66;
      } else if (act === "cry") {
        leftArmAngle = 1.65 + Math.sin(t * 14) * 0.18;
        rightArmAngle = -1.65 - Math.sin(t * 14) * 0.18;
        leftArmY = s * 0.67;
        rightArmY = s * 0.67;
      } else if (act === "mad") {
        leftArmAngle = 2.25 + Math.sin(t * 18) * 0.3;
        rightArmAngle = -2.25 - Math.sin(t * 18) * 0.3;
        leftArmY = s * 0.68;
        rightArmY = s * 0.68;
      } else if (act === "cheer") {
        leftArmAngle = 2.45 + Math.sin(t * 11) * 0.25;
        rightArmAngle = -2.45 - Math.sin(t * 11) * 0.25;
        leftArmY = s * 0.66;
        rightArmY = s * 0.66;
      } else if (cheerLift < -s * 0.04) {
        leftArmAngle = 2.2;
        rightArmAngle = -2.2;
      }

      drawChibiArm(-1, cx - s * 0.23, leftArmY, leftArmAngle);
      drawChibiArm(1, cx + s * 0.23, rightArmY, rightArmAngle);

      // ================================================================
      // 4. OVERSIZED ANGULAR CLOAK (FLAT 2-TONE CEL SHADING)
      // ================================================================
      ctx.fillStyle = "#4b464d";
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.2, s * 0.64);
      ctx.lineTo(cx - s * 0.25, s * 0.83);
      ctx.lineTo(cx + s * 0.25, s * 0.83);
      ctx.lineTo(cx + s * 0.2, s * 0.64);
      ctx.closePath();
      ctx.fill();

      // Hard cel-shadow band on right & bottom of cloak
      ctx.fillStyle = "#343038";
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.06, s * 0.64);
      ctx.lineTo(cx + s * 0.2, s * 0.64);
      ctx.lineTo(cx + s * 0.25, s * 0.83);
      ctx.lineTo(cx - s * 0.25, s * 0.83);
      ctx.lineTo(cx - s * 0.23, s * 0.78);
      ctx.lineTo(cx + s * 0.1, s * 0.78);
      ctx.closePath();
      ctx.fill();

      // Re-stroke cloak outline crisply
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.2, s * 0.64);
      ctx.lineTo(cx - s * 0.25, s * 0.83);
      ctx.lineTo(cx + s * 0.25, s * 0.83);
      ctx.lineTo(cx + s * 0.2, s * 0.64);
      ctx.closePath();
      ctx.stroke();

      // Chunky graphic cross-body strap + colored core orb emblem
      ctx.fillStyle = pal.strap;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.19, s * 0.66);
      ctx.lineTo(cx - s * 0.13, s * 0.66);
      ctx.lineTo(cx + s * 0.21, s * 0.78);
      ctx.lineTo(cx + s * 0.19, s * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing flat-cel colored orb on chest
      const orbX = cx;
      const orbY = s * 0.745;
      const orbR = s * 0.068;
      ctx.fillStyle = pal.orbMain;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crisp white cel-highlight crescent on orb
      ctx.fillStyle = pal.orbHighlight;
      ctx.beginPath();
      ctx.arc(orbX - orbR * 0.28, orbY - orbR * 0.28, orbR * 0.3, 0, Math.PI * 2);
      ctx.fill();

      // ================================================================
      // 5. BOXY "MARSHMALLOW BLOCK" CHIBI FACE
      // ================================================================
      ctx.fillStyle = "#fff7ee";
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.roundRect(
        cx - s * 0.23,
        s * 0.43,
        s * 0.46,
        s * 0.24,
        [s * 0.06, s * 0.06, s * 0.075, s * 0.075]
      );
      ctx.fill();

      // Subtle flat cel-shadow along bottom jaw edge
      ctx.fillStyle = "#f2e2d2";
      ctx.beginPath();
      ctx.roundRect(
        cx - s * 0.22,
        s * 0.62,
        s * 0.44,
        s * 0.045,
        s * 0.03
      );
      ctx.fill();

      // Re-stroke face outline crisply
      ctx.beginPath();
      ctx.roundRect(
        cx - s * 0.23,
        s * 0.43,
        s * 0.46,
        s * 0.24,
        [s * 0.06, s * 0.06, s * 0.075, s * 0.075]
      );
      ctx.stroke();

      // Cute comic blush hatch marks (/// ///)
      ctx.strokeStyle = "rgba(219, 39, 119, 0.32)";
      ctx.lineWidth = Math.max(1, s * 0.013);
      for (const side of [-1, 1]) {
        const bx = cx + side * s * 0.165;
        const by = s * 0.625;
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(bx + k * s * 0.018, by - s * 0.012);
          ctx.lineTo(bx + k * s * 0.018 - s * 0.008, by + s * 0.012);
          ctx.stroke();
        }
      }

      // ================================================================
      // 6. BIG GRAPHIC DEADPAN-TO-CHAOTIC EYES & MOUTH
      // ================================================================
      const blinkScale = Math.max(0.1, 1 - Math.sin(sp.blinkProgress) * 0.92);
      const eyeY = s * 0.565;
      const eyeSpacing = s * 0.115;
      const eyeR = s * 0.056;

      for (const side of [-1, 1]) {
        const ex = cx + side * eyeSpacing + lookX;
        const ey = eyeY + lookY;

        // Stumble: dizzy X X eyes!
        if (act === "stumble") {
          ctx.strokeStyle = ink;
          ctx.lineWidth = lw;
          const r = eyeR * 0.7;
          ctx.beginPath();
          ctx.moveTo(ex - r, ey - r);
          ctx.lineTo(ex + r, ey + r);
          ctx.moveTo(ex + r, ey - r);
          ctx.lineTo(ex - r, ey + r);
          ctx.stroke();
          continue;
        }

        // Cry: clenched > < eyes + animated blue waterfall tears!
        if (act === "cry") {
          // Waterfall tear stream
          const tearOffset = (t * 24) % (s * 0.06);
          ctx.fillStyle = "#60a5fa";
          ctx.beginPath();
          ctx.roundRect(ex - eyeR * 0.48, ey + eyeR * 0.1, eyeR * 0.96, s * 0.12, s * 0.02);
          ctx.fill();
          ctx.fillStyle = "#bfdbfe";
          ctx.beginPath();
          ctx.arc(ex, ey + eyeR * 0.4 + tearOffset, s * 0.018, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = ink;
          ctx.lineWidth = lw;
          ctx.beginPath();
          if (side === -1) {
            ctx.moveTo(ex - eyeR * 0.75, ey - eyeR * 0.45);
            ctx.lineTo(ex + eyeR * 0.65, ey);
            ctx.lineTo(ex - eyeR * 0.75, ey + eyeR * 0.45);
          } else {
            ctx.moveTo(ex + eyeR * 0.75, ey - eyeR * 0.45);
            ctx.lineTo(ex - eyeR * 0.65, ey);
            ctx.lineTo(ex + eyeR * 0.75, ey + eyeR * 0.45);
          }
          ctx.stroke();
          continue;
        }

        // Cheer, Spin, or Pip on hover: joyful ^ ^ arcs
        if (act === "cheer" || act === "spin" || (slimeId === "recruiter" && hb > 0.45)) {
          ctx.strokeStyle = ink;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.arc(ex, ey + s * 0.015, eyeR * 0.85, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
          continue;
        }

        // Sol on hover: crisp comic wink on right eye
        if (slimeId === "client" && hb > 0.45 && side === 1) {
          ctx.strokeStyle = ink;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(ex - eyeR * 0.8, ey - s * 0.015);
          ctx.lineTo(ex + eyeR * 0.75, ey + s * 0.005);
          ctx.lineTo(ex - eyeR * 0.8, ey + s * 0.025);
          ctx.stroke();
          continue;
        }

        // Big glowing pastel circle eye with crisp black outline
        ctx.fillStyle = pal.eyeFill;
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeR, eyeR * 0.94 * blinkScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Subtle inner white shine dot (still graphic/flat)
        if (blinkScale > 0.45) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex - eyeR * 0.3, ey - eyeR * 0.3, eyeR * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }

        // Expressive straight/angled graphic eyebrows above eyes
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        const browY = ey - eyeR - s * 0.024;
        ctx.beginPath();
        if (act === "mad" || (isPitch && slimeId === "engineer")) {
          // Furious / irritated V-brows!
          const twitch = Math.sin(t * 14) * s * 0.0055;
          ctx.moveTo(ex - eyeR * 0.85, browY + (side === -1 ? -s * 0.015 : s * 0.028) + twitch);
          ctx.lineTo(ex + eyeR * 0.85, browY + (side === 1 ? -s * 0.015 : s * 0.028) + twitch);
        } else if (isPitch && slimeId === "client") {
          // Sol politely raised strained brows
          ctx.moveTo(ex - eyeR * 0.72, browY - s * 0.008);
          ctx.lineTo(ex + eyeR * 0.72, browY - s * 0.008);
        } else if (slimeId === "engineer") {
          // Hex: sharp cool flat/slightly angled brows
          ctx.moveTo(ex - eyeR * 0.85, browY + (side === -1 ? 0 : s * 0.012));
          ctx.lineTo(ex + eyeR * 0.85, browY + (side === 1 ? 0 : s * 0.012));
        } else if (slimeId === "curious" && (hb > 0.45 || isPitch)) {
          // Moss hyped: excited raised brows
          ctx.moveTo(ex - eyeR * 0.7, browY - s * 0.01);
          ctx.lineTo(ex + eyeR * 0.7, browY - s * 0.01);
        } else {
          // Crisp straight graphic deadpan brow
          ctx.moveTo(ex - eyeR * 0.72, browY);
          ctx.lineTo(ex + eyeR * 0.72, browY);
        }
        ctx.stroke();
      }

      // Hex hover cyber scan bar
      if (slimeId === "engineer" && hb > 0.35) {
        const scanPhase = (t * 1.8) % 1;
        const scanX = cx - s * 0.18 + scanPhase * s * 0.36;
        ctx.save();
        ctx.globalAlpha = hb * Math.sin(scanPhase * Math.PI) * 0.9;
        ctx.strokeStyle = "#818cf8";
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(scanX, eyeY - s * 0.045);
        ctx.lineTo(scanX - s * 0.025, eyeY + s * 0.045);
        ctx.stroke();
        ctx.restore();
      }

      // Mouth (deadpan dot/triangle → chaotic-cute open shout/grin on hover/excited!)
      ctx.strokeStyle = ink;
      ctx.fillStyle = ink;
      ctx.lineWidth = thinLw;
      const mouthY = s * 0.595;

      if (act === "cry" || act === "mad" || act === "stumble") {
        // Chaotic wide shouting / wailing blocky mouth!
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.roundRect(cx - s * 0.048, mouthY - s * 0.01, s * 0.096, s * 0.062, s * 0.018);
        ctx.fill();
        ctx.fillStyle = act === "cry" ? "#fb7185" : "#f43f5e";
        ctx.beginPath();
        ctx.roundRect(cx - s * 0.03, mouthY + s * 0.026, s * 0.06, s * 0.022, s * 0.01);
        ctx.fill();
      } else if (isPitch && slimeId === "recruiter") {
        // Pip: grinning like a goofy idiot (huge wide blocky white-toothed grin!)
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = ink;
        ctx.lineWidth = thinLw;
        ctx.beginPath();
        ctx.roundRect(cx - s * 0.072, mouthY - s * 0.008, s * 0.144, s * 0.056, s * 0.02);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.024, mouthY - s * 0.006);
        ctx.lineTo(cx - s * 0.024, mouthY + s * 0.046);
        ctx.moveTo(cx + s * 0.024, mouthY - s * 0.006);
        ctx.lineTo(cx + s * 0.024, mouthY + s * 0.046);
        ctx.stroke();
      } else if (isPitch && slimeId === "client") {
        // Sol: stiff, overly polite fake professional smile
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = ink;
        ctx.lineWidth = thinLw;
        ctx.beginPath();
        ctx.roundRect(cx - s * 0.058, mouthY + s * 0.002, s * 0.116, s * 0.032, s * 0.014);
        ctx.fill();
        ctx.stroke();
      } else if (isPitch && slimeId === "engineer") {
        // Hex: nervous/irritated wavy grimace
        ctx.strokeStyle = ink;
        ctx.lineWidth = thinLw;
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.04, mouthY + s * 0.018);
        ctx.lineTo(cx - s * 0.015, mouthY + s * 0.006);
        ctx.lineTo(cx + s * 0.015, mouthY + s * 0.018);
        ctx.lineTo(cx + s * 0.04, mouthY + s * 0.006);
        ctx.stroke();
      } else if (isPitch && slimeId === "curious") {
        // Moss: obliviously happy playing grin!
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.roundRect(cx - s * 0.04, mouthY - s * 0.008, s * 0.08, s * 0.054, s * 0.018);
        ctx.fill();
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.roundRect(cx - s * 0.024, mouthY + s * 0.022, s * 0.048, s * 0.02, s * 0.01);
        ctx.fill();
      } else if (expr === "excited" || (hb > 0.45 && slimeId === "recruiter")) {
        // Chaotic-cute blocky open grin!
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.roundRect(cx - s * 0.036, mouthY - s * 0.01, s * 0.072, s * 0.056, s * 0.015);
        ctx.fill();
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.roundRect(cx - s * 0.022, mouthY + s * 0.022, s * 0.044, s * 0.02, s * 0.01);
        ctx.fill();
      } else if (hb > 0.45 && slimeId === "curious") {
        // Moss on hover: cute :3 grin
        ctx.lineWidth = lw * 0.85;
        ctx.beginPath();
        ctx.arc(cx - s * 0.022, mouthY, s * 0.022, 0.1, Math.PI - 0.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + s * 0.022, mouthY, s * 0.022, 0.1, Math.PI - 0.1);
        ctx.stroke();
      } else if (hb > 0.45 && slimeId === "engineer") {
        // Hex: sharp deadpan smirk
        ctx.lineWidth = lw * 0.85;
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.028, mouthY + s * 0.012);
        ctx.lineTo(cx + s * 0.032, mouthY);
        ctx.stroke();
      } else if (hb > 0.45 && slimeId === "client") {
        // Sol: sleek upturned grin
        ctx.lineWidth = lw * 0.85;
        ctx.beginPath();
        ctx.arc(cx, mouthY - s * 0.005, s * 0.03, 0.15, Math.PI - 0.15);
        ctx.stroke();
      } else if (expr === "thinking") {
        // Tiny deadpan O mouth
        ctx.beginPath();
        ctx.arc(cx, mouthY + s * 0.01, s * 0.018, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Iconic deadpan tiny oval / triangle mouth!
        ctx.beginPath();
        ctx.ellipse(cx, mouthY + s * 0.01, s * 0.022, s * 0.013, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // ================================================================
      // 7. CHUNKY GRAPHIC SLIME BANGS (FLAT 2-TONE + DROPLET CUTOUTS)
      // ================================================================
      ctx.fillStyle = pal.hairMain;
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;

      if (slimeId === "recruiter") {
        // Pip: chunky curly scalloped bangs
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.25, s * 0.48);
        ctx.quadraticCurveTo(cx - s * 0.16, s * 0.54, cx - s * 0.1, s * 0.45);
        ctx.quadraticCurveTo(cx, s * 0.54, cx + s * 0.1, s * 0.45);
        ctx.quadraticCurveTo(cx + s * 0.16, s * 0.54, cx + s * 0.25, s * 0.48);
        ctx.lineTo(cx + s * 0.23, s * 0.36);
        ctx.lineTo(cx - s * 0.23, s * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (slimeId === "engineer") {
        // Hex: crisp razor-straight graphic bangs
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.24, s * 0.465);
        ctx.lineTo(cx + s * 0.24, s * 0.465);
        ctx.lineTo(cx + s * 0.23, s * 0.36);
        ctx.lineTo(cx - s * 0.23, s * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (slimeId === "client") {
        // Sol: clean angular formal side-part
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.24, s * 0.475);
        ctx.lineTo(cx - s * 0.12, s * 0.405);
        ctx.lineTo(cx - s * 0.08, s * 0.435);
        ctx.lineTo(cx + s * 0.24, s * 0.475);
        ctx.lineTo(cx + s * 0.23, s * 0.36);
        ctx.lineTo(cx - s * 0.23, s * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Moss: chunky jagged-blobby slime bangs
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.26, s * 0.47);
        ctx.lineTo(cx - s * 0.16, s * 0.51);
        ctx.lineTo(cx - s * 0.09, s * 0.43);
        ctx.lineTo(cx, s * 0.52);
        ctx.lineTo(cx + s * 0.09, s * 0.43);
        ctx.lineTo(cx + s * 0.16, s * 0.51);
        ctx.lineTo(cx + s * 0.26, s * 0.47);
        ctx.lineTo(cx + s * 0.23, s * 0.36);
        ctx.lineTo(cx - s * 0.23, s * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Stylized graphic slime-bubble cutouts on bangs
      ctx.fillStyle = pal.hairShade;
      ctx.beginPath();
      ctx.arc(cx - s * 0.08, s * 0.425, s * 0.022, 0, Math.PI * 2);
      ctx.arc(cx + s * 0.09, s * 0.43, s * 0.018, 0, Math.PI * 2);
      ctx.fill();

      // ================================================================
      // 8. OVERSIZED ANGULAR HOODS (FLAT 2-TONE CEL SHADING)
      // ================================================================
      ctx.fillStyle = "#524c54";
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw;

      if (persona.hoodStyle === "catears") {
        // Sol: sharp graphic cat-eared hood
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.3, s * 0.46);
        ctx.lineTo(cx - s * 0.34, s * 0.18);
        ctx.lineTo(cx - s * 0.12, s * 0.27);
        ctx.lineTo(cx + s * 0.12, s * 0.27);
        ctx.lineTo(cx + s * 0.34, s * 0.18);
        ctx.lineTo(cx + s * 0.3, s * 0.46);
        ctx.quadraticCurveTo(cx, s * 0.34, cx - s * 0.3, s * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#efe6d0";
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + side * s * 0.27, s * 0.34);
          ctx.lineTo(cx + side * s * 0.28, s * 0.235);
          ctx.lineTo(cx + side * s * 0.17, s * 0.295);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (persona.hoodStyle === "tall") {
        // Hex: sharp angular tall peaked hood
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.27, s * 0.44);
        ctx.lineTo(cx - s * 0.2, s * 0.1);
        ctx.lineTo(cx + s * 0.2, s * 0.1);
        ctx.lineTo(cx + s * 0.27, s * 0.44);
        ctx.quadraticCurveTo(cx, s * 0.35, cx - s * 0.27, s * 0.44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#efe6d0";
        ctx.beginPath();
        ctx.rect(cx - s * 0.235, s * 0.325, s * 0.47, s * 0.045);
        ctx.fill();
        ctx.stroke();
      } else if (persona.hoodStyle === "scalloped") {
        // Pip: plush graphic scalloped hood
        ctx.beginPath();
        ctx.arc(cx, s * 0.41, s * 0.29, Math.PI, 0);
        ctx.lineTo(cx + s * 0.29, s * 0.46);
        ctx.quadraticCurveTo(cx, s * 0.34, cx - s * 0.29, s * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#efe6d0";
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(cx + i * s * 0.095, s * 0.385, s * 0.042, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else {
        // Moss: iconic oversized angular triangular hood
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.34, s * 0.47);
        ctx.lineTo(cx, s * 0.12);
        ctx.lineTo(cx + s * 0.34, s * 0.47);
        ctx.quadraticCurveTo(cx, s * 0.34, cx - s * 0.34, s * 0.47);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp side trim tabs on hood
        ctx.fillStyle = "#efe6d0";
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + side * s * 0.27, s * 0.4);
          ctx.lineTo(cx + side * s * 0.21, s * 0.33);
          ctx.lineTo(cx + side * s * 0.18, s * 0.37);
          ctx.closePath();
          ctx.fill();
        }
      }

      // ================================================================
      // 9. ACTION & CLIENT-PITCH EMOTES (Anger Vein, Dust Puffs, Sweatdrops)
      // ================================================================
      if (act === "supervise") {
        // Sol: crisp tiny graphic clipboard + checkmark lines!
        ctx.fillStyle = "#e7dec8";
        ctx.strokeStyle = ink;
        ctx.lineWidth = thinLw;
        ctx.beginPath();
        ctx.roundRect(cx + s * 0.14, s * 0.63, s * 0.14, s * 0.17, s * 0.025);
        ctx.fill();
        ctx.stroke();
        // Clipboard clip + tiny checklist lines
        ctx.fillStyle = "#71717a";
        ctx.fillRect(cx + s * 0.18, s * 0.615, s * 0.06, s * 0.025);
        ctx.strokeStyle = ink;
        ctx.beginPath();
        ctx.moveTo(cx + s * 0.17, s * 0.68);
        ctx.lineTo(cx + s * 0.25, s * 0.68);
        ctx.moveTo(cx + s * 0.17, s * 0.72);
        ctx.lineTo(cx + s * 0.24, s * 0.72);
        ctx.moveTo(cx + s * 0.17, s * 0.76);
        ctx.lineTo(cx + s * 0.22, s * 0.76);
        ctx.stroke();
      }

      if (act === "inspect") {
        // Hex: tiny floating indigo code/fix sparks while inspecting!
        const pulse = 0.65 + 0.35 * Math.sin(t * 10);
        drawComicStar(
          cx + s * 0.32,
          s * 0.62 + Math.sin(t * 12) * s * 0.03,
          s * 0.05 * pulse,
          "#dbeafe",
          ink,
          thinLw
        );
      }

      if (act === "play") {
        // Moss: bouncing a playful glowing emerald ball above his hands!
        const bounce = Math.abs(Math.sin(t * 7));
        const bx = cx + Math.sin(t * 3.5) * s * 0.16;
        const by = s * 0.32 - bounce * s * 0.18;
        ctx.fillStyle = "#4ef0a8";
        ctx.strokeStyle = ink;
        ctx.lineWidth = thinLw;
        ctx.beginPath();
        ctx.arc(bx, by, s * 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (act === "spin") {
        // Pip: swirling pink ballerina sparkles!
        for (let i = 0; i < 2; i++) {
          const a = t * 5 + i * Math.PI;
          drawComicStar(
            cx + Math.cos(a) * s * 0.35,
            s * 0.45 + Math.sin(a) * s * 0.12,
            s * 0.048,
            pal.hairHighlight,
            ink,
            thinLw
          );
        }
      }

      if (act === "mad") {
        const vx = cx - s * 0.26;
        const vy = s * 0.25;
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(vx - s * 0.045, vy - s * 0.015);
        ctx.lineTo(vx - s * 0.01, vy - s * 0.015);
        ctx.lineTo(vx - s * 0.01, vy - s * 0.05);
        ctx.moveTo(vx + s * 0.045, vy + s * 0.015);
        ctx.lineTo(vx + s * 0.01, vy + s * 0.015);
        ctx.lineTo(vx + s * 0.01, vy + s * 0.05);
        ctx.stroke();
      }

      if (act === "run" && slimeId === "recruiter") {
        // Pip: graceful tiny pink ballerina sparkles while dancing
        const spPhase = (t * 3.2) % 1;
        drawComicStar(
          cx - s * 0.3 - spPhase * s * 0.08,
          s * 0.55 - spPhase * s * 0.12,
          s * 0.04 * (1 - spPhase * 0.4),
          pal.hairHighlight,
          ink,
          thinLw
        );
      } else if ((act === "run" && slimeId !== "engineer") || act === "stumble") {
        // Comic dust puffs behind feet (faster & bigger for Moss's Naruto sprint!)
        const puffSpeed = slimeId === "curious" ? 6.5 : 4;
        const dustPhase = (t * puffSpeed) % 1;
        ctx.fillStyle = "rgba(212, 212, 216, 0.7)";
        ctx.beginPath();
        ctx.arc(
          cx - s * 0.26 - dustPhase * s * 0.12,
          s * 0.85 - dustPhase * s * 0.05,
          s * ((slimeId === "curious" ? 0.055 : 0.042) * (1 - dustPhase * 0.5)),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      if (isPitch) {
        if (slimeId === "client" || slimeId === "engineer") {
          const dropY = s * 0.46 + ((t * 0.6) % 1) * s * 0.08;
          ctx.fillStyle = "#60a5fa";
          ctx.strokeStyle = ink;
          ctx.lineWidth = thinLw;
          ctx.beginPath();
          ctx.arc(cx + s * 0.2, dropY, s * 0.024, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (slimeId === "engineer" && Math.sin(t * 3.2) > -0.3) {
          const vx = cx - s * 0.25;
          const vy = s * 0.28;
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(vx - s * 0.04, vy - s * 0.015);
          ctx.lineTo(vx - s * 0.01, vy - s * 0.015);
          ctx.lineTo(vx - s * 0.01, vy - s * 0.045);
          ctx.moveTo(vx + s * 0.04, vy + s * 0.015);
          ctx.lineTo(vx + s * 0.01, vy + s * 0.015);
          ctx.lineTo(vx + s * 0.01, vy + s * 0.045);
          ctx.stroke();
        }
      }

      // ================================================================
      // 10. GRAPHIC COMIC HOVER PARTICLES
      // ================================================================
      if (hb > 0.15) {
        ctx.save();
        ctx.globalAlpha = hb;

        if (slimeId === "recruiter") {
          const stars = [
            { x: cx - s * 0.35, y: s * 0.23, phase: 0 },
            { x: cx + s * 0.36, y: s * 0.2, phase: 2.1 },
          ];
          for (const st of stars) {
            const pulse = 0.65 + 0.35 * Math.sin(t * 7 + st.phase);
            drawComicStar(
              st.x,
              st.y + Math.sin(t * 4 + st.phase) * s * 0.02,
              s * 0.055 * pulse,
              pal.hairHighlight,
              ink,
              thinLw
            );
          }
        } else if (slimeId === "engineer") {
          for (let i = 0; i < 3; i++) {
            const angle = t * 2.4 + (i * Math.PI * 2) / 3;
            const ox = cx + Math.cos(angle) * s * 0.39;
            const oy = s * 0.34 + Math.sin(angle) * s * 0.1;
            const r = s * 0.032;
            ctx.fillStyle = pal.hairHighlight;
            ctx.strokeStyle = ink;
            ctx.lineWidth = thinLw;
            ctx.beginPath();
            ctx.moveTo(ox, oy - r);
            ctx.lineTo(ox + r, oy);
            ctx.lineTo(ox, oy + r);
            ctx.lineTo(ox - r, oy);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else if (slimeId === "client") {
          const glintPulse = 0.7 + 0.3 * Math.sin(t * 6);
          drawComicStar(
            cx + s * 0.33,
            s * 0.18,
            s * 0.075 * glintPulse,
            "#ffffff",
            ink,
            thinLw
          );
        } else {
          for (let i = 0; i < 3; i++) {
            const cycle = (t * 0.9 + i * 0.33) % 1;
            const bx = cx + (i - 1) * s * 0.28 + Math.sin(t * 4 + i) * s * 0.03;
            const by = s * 0.4 - cycle * s * 0.28;
            const br = s * (0.026 + (i % 2) * 0.01) * (1 - cycle * 0.35);
            ctx.globalAlpha = hb * Math.sin(cycle * Math.PI);
            ctx.fillStyle = pal.hairMain;
            ctx.strokeStyle = ink;
            ctx.lineWidth = thinLw;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }

        ctx.restore();
      }

      ctx.restore();
      if (isVisible && !document.hidden) {
        animId = requestAnimationFrame(draw);
      } else {
        animId = 0;
      }
    };

    const startLoop = () => {
      if (animId === 0 && isVisible && !document.hidden) {
        lastTime = performance.now();
        cachedRect = null;
        animId = requestAnimationFrame(draw);
      }
    };

    const stopLoop = () => {
      if (animId !== 0) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { rootMargin: "80px 0px 80px 0px", threshold: 0.01 }
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Draw initial frame once immediately so it's never blank
    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [slimeId, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      onClick={() => {
        if (!interactive) return;
        triggerSquish(0.32);
        playSlimeVoice(slimeId, 3);
        onPoke?.();
      }}
      onMouseEnter={() => {
        if (interactive) {
          triggerSquish(0.14);
          playSlimeVoice(slimeId, 1, "soft");
        }
      }}
      className={`select-none ${interactive ? "cursor-pointer" : ""} ${className}`}
      aria-label={`${SLIMES[slimeId].name} the ${SLIMES[slimeId].visitorLabel} chibi slime`}
    />
  );
});
