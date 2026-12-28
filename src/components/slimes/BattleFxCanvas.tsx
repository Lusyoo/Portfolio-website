"use client";

import React, { useEffect, useRef } from "react";
import type { SlimeId } from "@/types/portfolio";

export interface BattleForces {
  offsetX: Record<SlimeId, number>;
  offsetY: Record<SlimeId, number>;
  boosts: Record<SlimeId, number>;
}

interface BattleFxCanvasProps {
  phase: "clash" | "tar_tie" | "dragging" | "moss_eating";
  getPositions: () => {
    slimes: Record<SlimeId, number>; // vw percentages
    blackX: number;
  };
  forcesRef: React.MutableRefObject<BattleForces>;
}

interface PhysicsParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
  outline?: string;
  bounce?: number;
}

/**
 * Draws a tapered, organic, wiggly Kraken-style tentacle with real sine-wave
 * undulation from (x0, y0) to (x1, y1).
 */
function drawKrakenTentacle(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  t: number,
  phase: number,
  baseWidth: number,
  tipWidth: number,
  amp: number,
  fill: string,
  outline: string,
  roundedTip = false
) {
  const segs = 24;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const leftPts: Array<{ x: number; y: number }> = [];
  const rightPts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const envelope = Math.sin(u * Math.PI) * 0.85 + u * 0.25;
    const wave =
      Math.sin(u * 8.5 - t * 10 + phase) * amp * envelope +
      Math.sin(u * 15 - t * 6.5 + phase * 1.6) * (amp * 0.25) * u;

    const px = x0 + dx * u + nx * wave;
    const py = y0 + dy * u + ny * wave;
    const halfW = (baseWidth * (1 - u) + tipWidth * u) * 0.5;

    leftPts.push({ x: px + nx * halfW, y: py + ny * halfW });
    rightPts.push({ x: px - nx * halfW, y: py - ny * halfW });
  }

  ctx.beginPath();
  ctx.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length; i++) {
    ctx.lineTo(leftPts[i].x, leftPts[i].y);
  }
  if (roundedTip) {
    const tipX = (leftPts[segs].x + rightPts[segs].x) / 2;
    const tipY = (leftPts[segs].y + rightPts[segs].y) / 2;
    ctx.arc(tipX, tipY, tipWidth * 0.55, 0, Math.PI * 2);
  }
  for (let i = rightPts.length - 1; i >= 0; i--) {
    ctx.lineTo(rightPts[i].x, rightPts[i].y);
  }
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function BattleFxCanvas({
  phase,
  getPositions,
  forcesRef,
}: BattleFxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const getPosRef = useRef(getPositions);
  getPosRef.current = getPositions;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let last = performance.now();
    let elapsed = 0;
    let prevPhase = phaseRef.current;

    // Live collision & physics state
    let hexSlashCooldown = 0.2;
    let hexSlashAnim = 0; // 1 -> 0 active swing
    let hexTentacleRegen = 1; // 0.15 -> 1 regrowing from chop!
    let solImpact = 0; // 1 -> 0 shield impact ripple + knockback
    let prepImpact = 0; // 1 -> 0 curly dome bounce
    let impactTimer = 0;

    const particles: PhysicsParticle[] = [];

    const spawnBurst = (
      x: number,
      y: number,
      count: number,
      color: string,
      speed = 160,
      outline?: string
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.9 + Math.random() * Math.PI * 0.85;
        const mag = speed * (0.45 + Math.random() * 0.75);
        particles.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - 45,
          r: 2.5 + Math.random() * 4.5,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.35,
          color,
          outline,
          bounce: 0.42,
        });
      }
    };

    const spawnDust = (x: number, y: number, dir: number) => {
      for (let i = 0; i < 3; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + 18,
          vx: dir * (35 + Math.random() * 55),
          vy: -18 - Math.random() * 30,
          r: 3 + Math.random() * 4,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.2,
          color: "rgba(161, 161, 170, 0.55)",
          bounce: 0,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(parent.clientWidth * dpr);
      canvas.height = Math.round(parent.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const floorY = h - 6;
      const baseY = h - 34;
      ctx.clearRect(0, 0, w, h);

      const pos = getPosRef.current();
      const curPhase = phaseRef.current;
      const forces = forcesRef.current;

      const px = (vw: number) => (vw / 100) * w;
      const prepX = px(pos.slimes.recruiter) + forces.offsetX.recruiter;
      const hexX = px(pos.slimes.engineer) + forces.offsetX.engineer;
      const solX = px(pos.slimes.client) + forces.offsetX.client;
      const mossX = px(pos.slimes.curious) + forces.offsetX.curious;
      const blackX = px(pos.blackX);

      // Shatter burst on transition from clash -> tar_tie!
      if (prevPhase === "clash" && curPhase === "tar_tie") {
        spawnBurst(prepX, baseY, 8, "#ff74b8", 190, "#111114");
        spawnBurst(hexX, baseY, 8, "#7aa2f7", 190, "#111114");
        spawnBurst(solX, baseY, 8, "#f8fafc", 190, "#111114");
        spawnBurst(mossX, baseY, 8, "#4ef0a8", 190, "#111114");
      }
      prevPhase = curPhase;

      // Decay user click boosts smoothly
      (["recruiter", "engineer", "client", "curious"] as SlimeId[]).forEach((id) => {
        if (forces.boosts[id] > 0) {
          forces.boosts[id] = Math.max(0, forces.boosts[id] - dt * 1.8);
        }
      });

      // ================================================================
      // 1. CLASH PHASE — Real-Time Physics Collisions & Pushback!
      // ================================================================
      if (curPhase === "clash") {
        impactTimer += dt;
        hexSlashCooldown -= dt;

        // If user clicked Hex, trigger an immediate extra katana chop!
        if (forces.boosts.engineer > 0.85) {
          hexSlashCooldown = 0;
        }

        // Hex katana chop event
        if (hexSlashCooldown <= 0) {
          hexSlashCooldown = 0.56;
          hexSlashAnim = 1;
          hexTentacleRegen = 0.16;
          forces.offsetX.engineer = 14; // physical forward lunge!
          spawnDust(hexX - 10, baseY, -1);
          // Flying severed pure-black tentacle chunks + steel-blue blade sparks
          spawnBurst(hexX + 46, baseY - 2, 6, "#050507", 185, "#222228");
          spawnBurst(hexX + 46, baseY - 2, 4, "#7aa2f7", 150);
        }

        hexSlashAnim = Math.max(0, hexSlashAnim - dt * 3.8);
        hexTentacleRegen = Math.min(1, hexTentacleRegen + dt * 1.75);

        // Periodic Kraken slam against Sol's white sticky shield & Prep's curly dome
        if (impactTimer > 0.45) {
          impactTimer = 0;
          solImpact = 1;
          prepImpact = 1;
          forces.offsetX.client = -10; // Sol slides back from shield impact!
          forces.offsetX.recruiter = -7; // Prep bounces back slightly
          spawnDust(solX - 12, baseY, -1);
          spawnBurst(solX + 34, baseY - 4, 4, "#f8fafc", 110);
          spawnBurst(prepX + 26, baseY - 6, 4, "#ff74b8", 110);
        }

        solImpact = Math.max(0, solImpact - dt * 2.8);
        prepImpact = Math.max(0, prepImpact - dt * 2.8);

        // Moss physical tug-of-war oscillation
        const mossPush = Math.sin(elapsed * 11) * 5 + forces.boosts.curious * 10;
        forces.offsetX.curious += (mossPush - forces.offsetX.curious) * Math.min(1, dt * 12);

        // Spring offsets back to 0 for Prep, Hex, Sol
        forces.offsetX.recruiter += (0 - forces.offsetX.recruiter) * Math.min(1, dt * 8);
        forces.offsetX.engineer += (0 - forces.offsetX.engineer) * Math.min(1, dt * 9);
        forces.offsetX.client += (0 - forces.offsetX.client) * Math.min(1, dt * 7);

        // Exact collision contact points (Kraken tips stop RIGHT at each defense!)
        const mossClashX = mossX + 68 + forces.boosts.curious * 16;
        const solShieldX = solX + 32 + forces.boosts.client * 10 - solImpact * 5;
        const hexTipX = hexX + 44 + (1 - hexTentacleRegen) * 95;
        const prepDomeX = prepX + 28 + forces.boosts.recruiter * 10 - prepImpact * 4;

        // --- BLACK'S PURE BLACK KRAKEN TENTACLES (no accent color!) ---
        drawKrakenTentacle(ctx, blackX - 10, baseY - 2, mossClashX, baseY - 4, elapsed, 0.2, 16, 4.5, 11, "#050507", "#222228");
        drawKrakenTentacle(ctx, blackX - 10, baseY - 6, solShieldX, baseY - 4, elapsed, 1.7, 15, 4, 10, "#050507", "#222228");
        drawKrakenTentacle(ctx, blackX - 10, baseY - 2, hexTipX, baseY - 2, elapsed, 3.2, 14, 3.5, 11, "#050507", "#222228");
        drawKrakenTentacle(ctx, blackX - 10, baseY - 12, prepDomeX, baseY - 10, elapsed, 4.7, 13, 3.5, 10, "#050507", "#222228");

        // --- PREP: Hair puffs into a bouncy curly pink blob dome that compresses on hit ---
        ctx.save();
        const prepSquashX = 1 - prepImpact * 0.14 + forces.boosts.recruiter * 0.12;
        const prepSquashY = 1 + prepImpact * 0.12 + forces.boosts.recruiter * 0.1;
        ctx.translate(prepX, baseY - 4);
        ctx.scale(prepSquashX, prepSquashY);
        const curls = [
          { cx: 0, cy: -25, r: 16 },
          { cx: -21, cy: -16, r: 15 },
          { cx: 21, cy: -16, r: 15 },
          { cx: -29, cy: 2, r: 15 },
          { cx: 29, cy: 2, r: 15 },
          { cx: -18, cy: 17, r: 13 },
          { cx: 18, cy: 17, r: 13 },
        ];
        for (const c of curls) {
          ctx.beginPath();
          ctx.arc(c.cx, c.cy, c.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 116, 184, 0.42)";
          ctx.fill();
          ctx.strokeStyle = "#ff74b8";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        ctx.restore();

        // --- HEX: Steel-blue katana saber physically lunging & chopping ---
        ctx.save();
        ctx.translate(hexX + 20, baseY + 2);
        const swingCurve = Math.sin(hexSlashAnim * Math.PI);
        const swordAngle = -1.2 + swingCurve * 2.25;
        if (hexSlashAnim > 0.1) {
          ctx.strokeStyle = `rgba(122, 162, 247, ${hexSlashAnim * 0.95})`;
          ctx.lineWidth = 8 * hexSlashAnim;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(6, -2, 38, -1.15, 0.95);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${hexSlashAnim})`;
          ctx.lineWidth = 2.6 * hexSlashAnim;
          ctx.beginPath();
          ctx.arc(6, -2, 38, -0.95, 0.7);
          ctx.stroke();
        }
        ctx.rotate(swordAngle);
        ctx.strokeStyle = "#7aa2f7";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -6, 45, -2);
        ctx.stroke();
        ctx.strokeStyle = "#e0e7ff";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(4, -1);
        ctx.quadraticCurveTo(22, -5.5, 43, -2);
        ctx.stroke();
        ctx.fillStyle = "#18181b";
        ctx.fillRect(-10, -2.5, 11, 5);
        ctx.fillStyle = "#7aa2f7";
        ctx.fillRect(0, -6, 3, 12);
        ctx.restore();

        // --- SOL: Sticky white barrier that ripples & bends inward where Black strikes ---
        ctx.save();
        ctx.translate(solShieldX - 6, baseY - 2);
        const bend = -solImpact * 9 + forces.boosts.client * 5;
        ctx.beginPath();
        ctx.moveTo(-4, -30);
        ctx.quadraticCurveTo(16 + bend, 0, -4, 28);
        ctx.quadraticCurveTo(6 + bend * 0.6, 0, -4, -30);
        ctx.closePath();
        ctx.fillStyle = "rgba(248, 250, 252, 0.52)";
        ctx.fill();
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 3.2;
        ctx.stroke();
        // Sticky white strands adhering to the colliding Kraken tip
        ctx.strokeStyle = "rgba(248, 250, 252, 0.85)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(6 + bend * 0.4, -10);
        ctx.quadraticCurveTo(16, -13, 24, -6);
        ctx.moveTo(6 + bend * 0.4, 8);
        ctx.quadraticCurveTo(16, 13, 24, 6);
        ctx.stroke();
        ctx.restore();

        // --- MOSS: 3 rounded green sticky tentacles physically wrestling Black's Kraken ---
        const mossArms = [
          { tx: mossClashX + 8, ty: baseY - 14, ph: 0.4 },
          { tx: mossClashX + 14, ty: baseY - 2, ph: 2.2 },
          { tx: mossClashX + 4, ty: baseY + 12, ph: 4.1 },
        ];
        for (const ma of mossArms) {
          drawKrakenTentacle(
            ctx,
            mossX + 12,
            baseY,
            ma.tx,
            ma.ty,
            elapsed * 1.25,
            ma.ph,
            11,
            6.5,
            8.5,
            "#4ef0a8",
            "#111114",
            true
          );
        }
      }

      // ================================================================
      // 2. TAR_TIE & DRAGGING — Pure black Kraken tentacles constricting & hauling!
      // ================================================================
      if (curPhase === "tar_tie" || curPhase === "dragging") {
        (["recruiter", "engineer", "client", "curious"] as SlimeId[]).forEach((id) => {
          forces.offsetX[id] = 0;
          forces.offsetY[id] = 0;
        });

        const slimeXs = [prepX, hexX, solX, mossX];
        slimeXs.forEach((sx, idx) => {
          drawKrakenTentacle(
            ctx,
            blackX - 6,
            baseY - 4 + (idx - 1.5) * 4,
            sx,
            baseY + 2,
            elapsed * 1.15,
            idx * 1.6,
            16,
            7,
            curPhase === "dragging" ? 7 : 12,
            "#050507",
            "#222228"
          );

          // Constricting pure-black coils squeezing tightly around each slime
          ctx.save();
          ctx.translate(sx, baseY + 2);
          const squeeze = 1 + Math.sin(elapsed * 15 + idx) * 0.06;
          ctx.scale(squeeze, 1 / squeeze);
          for (let ring = -1; ring <= 1; ring++) {
            ctx.strokeStyle = "#050507";
            ctx.lineWidth = 6.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.ellipse(0, ring * 9, 25, 6.5, ring * 0.14, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = "#24242b";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          ctx.restore();
        });
      }

      // ================================================================
      // 3. MOSS_EATING — Flying black & emerald chomp particles
      // ================================================================
      if (curPhase === "moss_eating" && Math.random() < 0.5) {
        spawnBurst(
          mossX + 12,
          baseY,
          2,
          Math.random() > 0.4 ? "#050507" : "#4ef0a8",
          130,
          "#222228"
        );
      }

      // Physics update for all particles (gravity + ground bounce!)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vy += 460 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.bounce && p.y > floorY - p.r) {
          p.y = floorY - p.r;
          p.vy = -Math.abs(p.vy) * p.bounce;
          p.vx *= 0.78;
        }
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.outline) {
          ctx.strokeStyle = p.outline;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [forcesRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[43] h-full w-full"
    />
  );
}
