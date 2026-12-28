"use client";

import React, { useEffect, useRef } from "react";
import type { SlimeId } from "@/types/portfolio";

interface BattleFxCanvasProps {
  phase: "clash" | "tar_tie" | "dragging" | "moss_eating";
  getPositions: () => {
    slimes: Record<SlimeId, number>; // vw percentages
    blackX: number;
  };
}

interface ChoppedChunk {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
}

/**
 * Draws a tapered, wiggly Kraken-style tentacle from (x0, y0) to (x1, y1)
 * with smooth sine-wave undulation and optional coiled curl at the tip.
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
  const segs = 22;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const leftPts: Array<{ x: number; y: number }> = [];
  const rightPts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    // Wiggle grows toward the tip
    const wave =
      Math.sin(u * 8.5 - t * 9.5 + phase) * amp * Math.pow(u, 0.75) +
      Math.sin(u * 15 - t * 6.5 + phase * 1.7) * (amp * 0.28) * u;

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
    const tip = {
      x: (leftPts[segs].x + rightPts[segs].x) / 2,
      y: (leftPts[segs].y + rightPts[segs].y) / 2,
    };
    ctx.arc(tip.x, tip.y, tipWidth * 0.55, 0, Math.PI * 2);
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

export function BattleFxCanvas({ phase, getPositions }: BattleFxCanvasProps) {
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
    let slashTimer = 0;
    let regenProgress = 1; // 0 -> 1 when Hex chops a tentacle and it regrows!
    const chunks: ChoppedChunk[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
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
      ctx.clearRect(0, 0, w, h);

      const pos = getPosRef.current();
      const curPhase = phaseRef.current;

      const px = (vw: number) => (vw / 100) * w;
      const baseY = h - 34;

      const prepX = px(pos.slimes.recruiter);
      const hexX = px(pos.slimes.engineer);
      const solX = px(pos.slimes.client);
      const mossX = px(pos.slimes.curious);
      const blackX = px(pos.blackX);

      // ================================================================
      // 1. CLASH PHASE — Each slime uses their unique power vs Black's Kraken!
      // ================================================================
      if (curPhase === "clash") {
        // Hex katana chop cycle every ~0.58s: chops tentacle + spawns flying chunks, then it regenerates!
        slashTimer += dt;
        const slashCycle = slashTimer % 0.62;
        if (slashCycle < dt && elapsed > 0.15) {
          regenProgress = 0.25;
          const chopX = hexX + 54;
          const chopY = baseY - 4;
          for (let i = 0; i < 7; i++) {
            chunks.push({
              x: chopX + (Math.random() - 0.5) * 14,
              y: chopY + (Math.random() - 0.5) * 14,
              vx: (Math.random() - 0.25) * 180,
              vy: -90 - Math.random() * 140,
              r: 3 + Math.random() * 4.5,
              life: 0,
              maxLife: 0.55 + Math.random() * 0.25,
              color: i < 5 ? "#050507" : "#7aa2f7",
            });
          }
        }
        regenProgress = Math.min(1, regenProgress + dt * 1.9);

        // --- BLACK'S PURE BLACK KRAKEN TENTACLES surging toward all 4 slimes ---
        const targets = [
          { tx: mossX + 46, ty: baseY - 6, baseW: 16, amp: 13, ph: 0 },
          { tx: solX + 40, ty: baseY - 12, baseW: 15, amp: 11, ph: 1.5 },
          {
            // Tentacle aimed at Hex gets chopped back and regenerates!
            tx: hexX + 34 + (1 - regenProgress) * 90,
            ty: baseY - 4,
            baseW: 14,
            amp: 12,
            ph: 3.1,
          },
          { tx: prepX + 42, ty: baseY - 10, baseW: 13, amp: 10, ph: 4.6 },
          // Extra looming high kraken tentacle
          { tx: solX + 18, ty: baseY - 34, baseW: 13, amp: 15, ph: 2.3 },
        ];

        for (const tg of targets) {
          drawKrakenTentacle(
            ctx,
            blackX - 10,
            baseY - 4,
            tg.tx,
            tg.ty,
            elapsed,
            tg.ph,
            tg.baseW,
            3.5,
            tg.amp,
            "#050507",
            "#222228"
          );
        }

        // --- PREP: Hair expands into a protective curly pink blob dome ---
        ctx.save();
        const puffScale = 1 + Math.sin(elapsed * 10) * 0.05;
        ctx.translate(prepX, baseY - 4);
        ctx.scale(puffScale, puffScale);
        const curls = [
          { cx: 0, cy: -24, r: 16 },
          { cx: -20, cy: -16, r: 15 },
          { cx: 20, cy: -16, r: 15 },
          { cx: -28, cy: 2, r: 15 },
          { cx: 28, cy: 2, r: 15 },
          { cx: -18, cy: 16, r: 13 },
          { cx: 18, cy: 16, r: 13 },
        ];
        for (const c of curls) {
          ctx.beginPath();
          ctx.arc(c.cx, c.cy, c.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 116, 184, 0.38)";
          ctx.fill();
          ctx.strokeStyle = "#ff74b8";
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
        ctx.restore();

        // --- HEX: Glowing steel-blue katana saber slashing & chopping tentacles ---
        ctx.save();
        ctx.translate(hexX + 20, baseY + 2);
        const swingPhase = Math.min(1, slashCycle / 0.22);
        const swordAngle = -1.15 + Math.sin(swingPhase * Math.PI) * 2.1;
        // Slash crescent arc during active chop
        if (slashCycle < 0.24) {
          const arcAlpha = 1 - slashCycle / 0.24;
          ctx.strokeStyle = `rgba(122, 162, 247, ${arcAlpha * 0.95})`;
          ctx.lineWidth = 7 * arcAlpha;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(4, -4, 38, -1.1, 0.85);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${arcAlpha * 0.9})`;
          ctx.lineWidth = 2.5 * arcAlpha;
          ctx.beginPath();
          ctx.arc(4, -4, 38, -0.9, 0.65);
          ctx.stroke();
        }
        // Katana blade
        ctx.rotate(swordAngle);
        ctx.strokeStyle = "#7aa2f7";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -6, 44, -2);
        ctx.stroke();
        // Bright white core edge
        ctx.strokeStyle = "#e0e7ff";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(4, -1);
        ctx.quadraticCurveTo(22, -5.5, 42, -2);
        ctx.stroke();
        // Hilt + guard
        ctx.fillStyle = "#18181b";
        ctx.fillRect(-10, -2.5, 11, 5);
        ctx.fillStyle = "#7aa2f7";
        ctx.fillRect(0, -6, 3, 12);
        ctx.restore();

        // --- SOL: Sticky glowing white curved barrier shield ---
        ctx.save();
        ctx.translate(solX + 28, baseY - 2);
        const wobble = Math.sin(elapsed * 12) * 2.5;
        ctx.beginPath();
        ctx.moveTo(-4, -30);
        ctx.quadraticCurveTo(16 + wobble, 0, -4, 28);
        ctx.quadraticCurveTo(6 + wobble, 0, -4, -30);
        ctx.closePath();
        ctx.fillStyle = "rgba(248, 250, 252, 0.45)";
        ctx.fill();
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 3.2;
        ctx.stroke();
        // Sticky white strands stretching from shield
        ctx.strokeStyle = "rgba(248, 250, 252, 0.85)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(8, -10);
        ctx.quadraticCurveTo(22, -14 + wobble, 30, -8);
        ctx.moveTo(9, 8);
        ctx.quadraticCurveTo(20, 14 - wobble, 28, 10);
        ctx.stroke();
        ctx.restore();

        // --- MOSS: 3 rounded green sticky tentacles countering Black's tentacles ---
        const mossTargets = [
          { tx: mossX + 86, ty: baseY - 18, ph: 0.4 },
          { tx: mossX + 94, ty: baseY - 2, ph: 2.1 },
          { tx: mossX + 78, ty: baseY + 14, ph: 4.0 },
        ];
        for (const mt of mossTargets) {
          drawKrakenTentacle(
            ctx,
            mossX + 12,
            baseY,
            mt.tx,
            mt.ty,
            elapsed * 1.15,
            mt.ph,
            11,
            6.5,
            9,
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
        const slimeXs = [prepX, hexX, solX, mossX];

        // 4 thick pure-black Kraken tentacles running from Black to each slime
        slimeXs.forEach((sx, idx) => {
          drawKrakenTentacle(
            ctx,
            blackX - 6,
            baseY - 4 + (idx - 1.5) * 4,
            sx,
            baseY + 2,
            elapsed * 1.1,
            idx * 1.6,
            16,
            7,
            curPhase === "dragging" ? 7 : 12,
            "#050507",
            "#222228"
          );

          // Constricting pure-black coils tightly wrapped around each slime!
          ctx.save();
          ctx.translate(sx, baseY + 2);
          const squeeze = 1 + Math.sin(elapsed * 14 + idx) * 0.05;
          ctx.scale(squeeze, 1 / squeeze);
          ctx.strokeStyle = "#050507";
          ctx.lineWidth = 6.5;
          ctx.lineCap = "round";
          for (let ring = -1; ring <= 1; ring++) {
            ctx.beginPath();
            ctx.ellipse(0, ring * 9, 25, 6.5, ring * 0.14, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = "#24242b";
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.strokeStyle = "#050507";
            ctx.lineWidth = 6.5;
          }
          ctx.restore();
        });
      }

      // ================================================================
      // 3. MOSS_EATING — Flying black & emerald chomp particles
      // ================================================================
      if (curPhase === "moss_eating" && Math.random() < 0.45) {
        chunks.push({
          x: mossX + 10 + (Math.random() - 0.5) * 24,
          y: baseY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 160,
          vy: -80 - Math.random() * 110,
          r: 2.5 + Math.random() * 4,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          color: Math.random() > 0.4 ? "#050507" : "#4ef0a8",
        });
      }

      // Update & render chopped tentacle chunks / particles
      for (let i = chunks.length - 1; i >= 0; i--) {
        const c = chunks[i];
        c.life += dt;
        if (c.life >= c.maxLife) {
          chunks.splice(i, 1);
          continue;
        }
        c.vy += 420 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        const alpha = 1 - c.life / c.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#222228";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[43] h-full w-full"
    />
  );
}
