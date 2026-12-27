"use client";

import React, { useEffect, useRef } from "react";
import type { SlimeExpression, SlimeId } from "@/types/portfolio";
import { SLIMES } from "@/lib/slimes";

interface SlimeAvatarProps {
  slimeId: SlimeId;
  size?: number;
  expression?: SlimeExpression;
  hovered?: boolean;
  interactive?: boolean;
  onPoke?: () => void;
  className?: string;
}

export function SlimeAvatar({
  slimeId,
  size = 96,
  expression = "idle",
  hovered = false,
  interactive = true,
  onPoke,
  className = "",
}: SlimeAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const springRef = useRef({
    scaleX: 1,
    scaleY: 1,
    vx: 0,
    vy: 0,
    blinkTimer: 2.4 + Math.random() * 2,
    blinkProgress: 0,
    hoverBlend: 0,
  });
  const expressionRef = useRef<SlimeExpression>(expression);
  expressionRef.current = expression;
  const hoveredRef = useRef<boolean>(hovered);
  hoveredRef.current = hovered;

  const triggerSquish = (strength = 0.24) => {
    springRef.current.vx += strength * 14;
    springRef.current.vy -= strength * 14;
  };

  useEffect(() => {
    if (hovered) {
      if (slimeId === "curious") {
        triggerSquish(0.36);
      } else if (slimeId === "recruiter") {
        triggerSquish(0.28);
      } else if (slimeId === "client") {
        triggerSquish(0.18);
      } else {
        triggerSquish(0.08);
      }
    }
  }, [hovered, slimeId]);

  useEffect(() => {
    if (expression === "excited") {
      triggerSquish(0.28);
    } else if (expression === "talking") {
      triggerSquish(0.14);
    }
  }, [expression]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const persona = SLIMES[slimeId];
    let animId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;
      const expr = expressionRef.current;

      // Spring-damper jelly physics
      const sp = springRef.current;
      const isHovered = hoveredRef.current;
      const hoverTarget = isHovered ? 1 : 0;
      sp.hoverBlend += (hoverTarget - sp.hoverBlend) * Math.min(1, dt * 10);
      const hb = sp.hoverBlend;

      const stiffness = slimeId === "curious" && hb > 0.2 ? 140 : 170;
      const damping = slimeId === "curious" && hb > 0.2 ? 7.5 : 10.5;
      let targetX = expr === "talking" ? 1 + Math.sin(t * 14) * 0.035 : 1;
      let targetY = expr === "talking" ? 1 - Math.sin(t * 14) * 0.035 : 1;

      if (hb > 0.01) {
        if (slimeId === "curious") {
          // Moss: extra-squishy gelatinous wobble
          targetX += Math.sin(t * 9.5) * 0.075 * hb;
          targetY -= Math.sin(t * 9.5) * 0.075 * hb;
        } else if (slimeId === "recruiter") {
          // Pip: bouncy stretch on each hop
          const hop = Math.abs(Math.sin(t * 7.5));
          targetX -= (hop - 0.5) * 0.07 * hb;
          targetY += (hop - 0.5) * 0.07 * hb;
        } else if (slimeId === "client") {
          // Sol: sleek subtle breath puff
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
        sp.blinkProgress += dt * 11;
        if (sp.blinkProgress >= Math.PI) {
          sp.blinkProgress = 0;
          sp.blinkTimer = 2.6 + Math.random() * 3.2;
        }
      }

      // Compute eye look offset toward cursor
      let lookX = 0;
      let lookY = 0;
      if (expr === "thinking") {
        lookX = Math.sin(t * 2.5) * 2.6;
        lookY = -2.4;
      } else if (pointerRef.current.active) {
        const rect = canvas.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = pointerRef.current.x - cx;
        const dy = pointerRef.current.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const maxOffset = size * 0.038;
        const factor = Math.min(dist / 140, 1);
        lookX = (dx / dist) * maxOffset * factor;
        lookY = (dy / dist) * maxOffset * factor;
      }

      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const baseY = size * 0.86;
      const baseFloatY =
        Math.sin(t * (expr === "excited" ? 7 : 3)) *
        (expr === "excited" ? size * 0.035 : size * 0.018);

      let hoverFloatY = 0;
      let hoverTilt = 0;
      if (hb > 0.01) {
        if (slimeId === "recruiter") {
          // Pip: energetic double-hop + cheerful sway
          hoverFloatY = -Math.abs(Math.sin(t * 7.5)) * size * 0.075 * hb;
          hoverTilt = Math.sin(t * 7.5) * 0.065 * hb;
        } else if (slimeId === "engineer") {
          // Hex: calm, controlled levitation
          hoverFloatY = (-size * 0.065 + Math.sin(t * 2.5) * size * 0.012) * hb;
          hoverTilt = 0;
        } else if (slimeId === "client") {
          // Sol: confident tilted swagger
          hoverFloatY = (-size * 0.03 + Math.sin(t * 3.8) * size * 0.014) * hb;
          hoverTilt = (-0.075 + Math.sin(t * 3.8) * 0.03) * hb;
        } else {
          // Moss: playful squishy bounce + cozy rock
          hoverFloatY = -Math.abs(Math.sin(t * 4.8)) * size * 0.04 * hb;
          hoverTilt = Math.sin(t * 4.8) * 0.08 * hb;
        }
      }

      const floatY = baseFloatY * (1 - hb * 0.6) + hoverFloatY;

      // Soft ground shadow (shrinks slightly when levitating/hopping)
      const shadowScale = Math.max(0.65, 1 + floatY / (size * 0.25));
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
      ctx.beginPath();
      ctx.ellipse(
        cx,
        size * 0.9,
        size * 0.28 * sp.scaleX * shadowScale,
        size * 0.055 * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();

      // Apply jelly transform anchored at bottom center
      ctx.save();
      ctx.translate(cx, baseY + floatY);
      ctx.rotate(hoverTilt);
      ctx.scale(sp.scaleX, sp.scaleY);
      ctx.translate(-cx, -baseY);

      // Aura glow
      const glow = ctx.createRadialGradient(
        cx,
        size * 0.56,
        size * 0.08,
        cx,
        size * 0.56,
        size * 0.44
      );
      glow.addColorStop(0, persona.accentGlow);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, size * 0.56, size * 0.44, 0, Math.PI * 2);
      ctx.fill();

      // Unique back hairstyle per slime
      ctx.fillStyle = persona.primaryColor;
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = Math.max(1.8, size * 0.024);

      const wave = Math.sin(t * 4) * size * 0.02;
      if (slimeId === "recruiter") {
        // Pip: voluminous bouncy curly ringlets cascading down both sides
        const curlClusters = [
          { x: cx - size * 0.27, y: size * 0.5, r: size * 0.085 },
          { x: cx - size * 0.31 + wave * 0.4, y: size * 0.61, r: size * 0.09 },
          { x: cx - size * 0.27 + wave * 0.7, y: size * 0.73, r: size * 0.082 },
          { x: cx - size * 0.2 + wave * 0.5, y: size * 0.81, r: size * 0.068 },
          { x: cx + size * 0.27, y: size * 0.5, r: size * 0.085 },
          { x: cx + size * 0.31 - wave * 0.4, y: size * 0.61, r: size * 0.09 },
          { x: cx + size * 0.27 - wave * 0.7, y: size * 0.73, r: size * 0.082 },
          { x: cx + size * 0.2 - wave * 0.5, y: size * 0.81, r: size * 0.068 },
        ];
        // Base fill behind curls so there are no gaps
        ctx.beginPath();
        ctx.roundRect(cx - size * 0.26, size * 0.44, size * 0.52, size * 0.36, size * 0.14);
        ctx.fill();
        ctx.stroke();

        for (const c of curlClusters) {
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (slimeId === "engineer") {
        // Hex: cold, razor-sharp tapered professional cut with clean angled sideburns
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.24, size * 0.42);
        ctx.lineTo(cx - size * 0.26, size * 0.56);
        ctx.lineTo(cx - size * 0.21, size * 0.68);
        ctx.lineTo(cx - size * 0.16, size * 0.64);
        ctx.lineTo(cx + size * 0.16, size * 0.64);
        ctx.lineTo(cx + size * 0.21, size * 0.68);
        ctx.lineTo(cx + size * 0.26, size * 0.56);
        ctx.lineTo(cx + size * 0.24, size * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (slimeId === "client") {
        // Sol: clean, neatly tapered formal executive cut
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.23, size * 0.43);
        ctx.quadraticCurveTo(cx - size * 0.26, size * 0.52, cx - size * 0.22, size * 0.61);
        ctx.lineTo(cx + size * 0.22, size * 0.61);
        ctx.quadraticCurveTo(cx + size * 0.26, size * 0.52, cx + size * 0.23, size * 0.43);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Moss: subtle spiky boy cut
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.23, size * 0.43);
        ctx.lineTo(cx - size * 0.31, size * 0.48 + wave * 0.25);
        ctx.lineTo(cx - size * 0.26, size * 0.55);
        ctx.lineTo(cx - size * 0.32, size * 0.62 - wave * 0.25);
        ctx.lineTo(cx - size * 0.23, size * 0.67);
        ctx.lineTo(cx - size * 0.16, size * 0.71);
        ctx.lineTo(cx, size * 0.69);
        ctx.lineTo(cx + size * 0.16, size * 0.71);
        ctx.lineTo(cx + size * 0.23, size * 0.67);
        ctx.lineTo(cx + size * 0.32, size * 0.62 + wave * 0.25);
        ctx.lineTo(cx + size * 0.26, size * 0.55);
        ctx.lineTo(cx + size * 0.31, size * 0.48 - wave * 0.25);
        ctx.lineTo(cx + size * 0.23, size * 0.43);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Chibi cloak/body base
      ctx.fillStyle = "#27272a";
      ctx.beginPath();
      ctx.roundRect(
        cx - size * 0.22,
        size * 0.64,
        size * 0.44,
        size * 0.22,
        size * 0.09
      );
      ctx.fill();
      ctx.stroke();

      // Cream cloak trim / collar
      ctx.fillStyle = "#e7e0c8";
      ctx.beginPath();
      ctx.roundRect(
        cx - size * 0.16,
        size * 0.64,
        size * 0.32,
        size * 0.065,
        size * 0.03
      );
      ctx.fill();

      // Face base
      ctx.fillStyle = "#faf5ef";
      ctx.beginPath();
      ctx.roundRect(
        cx - size * 0.21,
        size * 0.39,
        size * 0.42,
        size * 0.29,
        size * 0.12
      );
      ctx.fill();
      ctx.stroke();

      // Unique front bangs per slime
      ctx.fillStyle = persona.primaryColor;
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = Math.max(1.8, size * 0.024);
      if (slimeId === "recruiter") {
        // Pip: soft bouncy curly bangs with coiled cheek ringlets
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.22, size * 0.48);
        ctx.quadraticCurveTo(cx - size * 0.15, size * 0.52, cx - size * 0.1, size * 0.46);
        ctx.quadraticCurveTo(cx - size * 0.03, size * 0.52, cx + size * 0.03, size * 0.46);
        ctx.quadraticCurveTo(cx + size * 0.1, size * 0.52, cx + size * 0.15, size * 0.46);
        ctx.quadraticCurveTo(cx + size * 0.19, size * 0.5, cx + size * 0.22, size * 0.48);
        ctx.lineTo(cx + size * 0.21, size * 0.37);
        ctx.lineTo(cx - size * 0.21, size * 0.37);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (slimeId === "engineer") {
        // Hex: sharp, clean straight bangs
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.22, size * 0.475);
        ctx.lineTo(cx + size * 0.22, size * 0.475);
        ctx.lineTo(cx + size * 0.21, size * 0.37);
        ctx.lineTo(cx - size * 0.21, size * 0.37);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (slimeId === "client") {
        // Sol: sleek formal gentleman's side-part combed neatly across forehead
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.22, size * 0.47);
        ctx.quadraticCurveTo(cx - size * 0.13, size * 0.43, cx - size * 0.11, size * 0.39);
        ctx.quadraticCurveTo(cx + size * 0.03, size * 0.45, cx + size * 0.22, size * 0.47);
        ctx.lineTo(cx + size * 0.21, size * 0.37);
        ctx.lineTo(cx - size * 0.21, size * 0.37);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Moss: neat subtle spiky bangs
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.22, size * 0.45);
        ctx.lineTo(cx - size * 0.14, size * 0.485);
        ctx.lineTo(cx - size * 0.08, size * 0.435);
        ctx.lineTo(cx, size * 0.49);
        ctx.lineTo(cx + size * 0.08, size * 0.435);
        ctx.lineTo(cx + size * 0.14, size * 0.48);
        ctx.lineTo(cx + size * 0.22, size * 0.45);
        ctx.lineTo(cx + size * 0.21, size * 0.37);
        ctx.lineTo(cx - size * 0.21, size * 0.37);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Hood silhouette (distinct per slime, inspired by reference art)
      ctx.fillStyle = "#3f3b3a";
      ctx.strokeStyle = "#18181b";
      if (persona.hoodStyle === "catears") {
        // Sol (Yellow/Amber): cat-eared hood
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.27, size * 0.44);
        ctx.lineTo(cx - size * 0.32, size * 0.18);
        ctx.lineTo(cx - size * 0.1, size * 0.26);
        ctx.lineTo(cx + size * 0.1, size * 0.26);
        ctx.lineTo(cx + size * 0.32, size * 0.18);
        ctx.lineTo(cx + size * 0.27, size * 0.44);
        ctx.quadraticCurveTo(cx, size * 0.34, cx - size * 0.27, size * 0.44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner cream ears
        ctx.fillStyle = "#e7e0c8";
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.25, size * 0.34);
        ctx.lineTo(cx - size * 0.26, size * 0.23);
        ctx.lineTo(cx - size * 0.15, size * 0.29);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + size * 0.25, size * 0.34);
        ctx.lineTo(cx + size * 0.26, size * 0.23);
        ctx.lineTo(cx + size * 0.15, size * 0.29);
        ctx.closePath();
        ctx.fill();
      } else if (persona.hoodStyle === "tall") {
        // Hex (Blue/Indigo): tall peaked hat/hood
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.24, size * 0.43);
        ctx.lineTo(cx - size * 0.2, size * 0.1);
        ctx.lineTo(cx + size * 0.2, size * 0.1);
        ctx.lineTo(cx + size * 0.24, size * 0.43);
        ctx.quadraticCurveTo(cx, size * 0.36, cx - size * 0.24, size * 0.43);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#e7e0c8";
        ctx.fillRect(cx - size * 0.21, size * 0.33, size * 0.42, size * 0.045);
      } else if (persona.hoodStyle === "scalloped") {
        // Pip (Pink): cute scalloped hood
        ctx.beginPath();
        ctx.arc(cx, size * 0.39, size * 0.27, Math.PI, 0);
        ctx.lineTo(cx + size * 0.27, size * 0.45);
        ctx.quadraticCurveTo(cx, size * 0.34, cx - size * 0.27, size * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Scalloped cream rim
        ctx.fillStyle = "#e7e0c8";
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(cx + i * size * 0.095, size * 0.37, size * 0.05, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Moss (Green): oversized cozy pointed hood
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.31, size * 0.46);
        ctx.quadraticCurveTo(cx, size * 0.1, cx + size * 0.31, size * 0.46);
        ctx.quadraticCurveTo(cx, size * 0.36, cx - size * 0.31, size * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Signature glowing colored orb emblem on every slime's cloak
      const orbX = cx;
      const orbY = size * 0.755;
      const orbR = size * 0.068;
      const orbGrad = ctx.createRadialGradient(
        orbX - orbR * 0.32,
        orbY - orbR * 0.32,
        orbR * 0.12,
        orbX,
        orbY,
        orbR
      );
      if (slimeId === "client") {
        orbGrad.addColorStop(0, "#ffffff");
        orbGrad.addColorStop(0.65, "#f1f5f9");
        orbGrad.addColorStop(1, "#94a3b8");
      } else {
        orbGrad.addColorStop(0, "#ffffff");
        orbGrad.addColorStop(0.35, persona.secondaryColor);
        orbGrad.addColorStop(1, persona.primaryColor);
      }
      ctx.fillStyle = orbGrad;
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = Math.max(1.5, size * 0.02);
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy highlight dot on the orb
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(orbX - orbR * 0.32, orbY - orbR * 0.32, orbR * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Eyes (with tracking + blink + personality hover expressions)
      const blinkScale = Math.max(0.12, 1 - Math.sin(sp.blinkProgress) * 0.92);
      const eyeY = size * 0.54;
      const eyeSpacing = size * 0.095;
      const eyeRadiusX = size * 0.048;
      const eyeRadiusY = size * 0.052 * blinkScale;

      // Rosy blush for Pip & Moss on hover
      if (hb > 0.25 && (slimeId === "recruiter" || slimeId === "curious")) {
        ctx.save();
        ctx.globalAlpha = hb * 0.55;
        ctx.fillStyle = slimeId === "recruiter" ? "#f472b6" : "#34d399";
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(
            cx + side * size * 0.145,
            size * 0.595,
            size * 0.036,
            size * 0.018,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.restore();
      }

      for (const side of [-1, 1]) {
        const ex = cx + side * eyeSpacing + lookX;
        const ey = eyeY + lookY;

        // Pip on hover: joyful happy ^ ^ eyes
        if (slimeId === "recruiter" && hb > 0.45) {
          ctx.strokeStyle = "#18181b";
          ctx.lineWidth = Math.max(2, size * 0.028);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(ex, ey + size * 0.012, eyeRadiusX * 0.95, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
          ctx.lineCap = "butt";
          continue;
        }

        // Sol on hover: charismatic wink on right eye
        if (slimeId === "client" && hb > 0.45 && side === 1) {
          ctx.strokeStyle = "#18181b";
          ctx.lineWidth = Math.max(2, size * 0.026);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(ex - eyeRadiusX * 0.9, ey + size * 0.008);
          ctx.quadraticCurveTo(ex, ey - size * 0.028, ex + eyeRadiusX * 0.9, ey + size * 0.008);
          ctx.stroke();
          ctx.lineCap = "butt";
          continue;
        }

        ctx.fillStyle = slimeId === "client" ? "#cbd5e1" : persona.primaryColor;
        ctx.strokeStyle = "#18181b";
        ctx.lineWidth = Math.max(1.8, size * 0.024);
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeRadiusX, eyeRadiusY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Highlight sparkle
        if (blinkScale > 0.45) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(
            ex - eyeRadiusX * 0.3,
            ey - eyeRadiusY * 0.3,
            size * 0.017,
            0,
            Math.PI * 2
          );
          ctx.fill();

          // Moss on hover: extra starry secondary sparkle
          if (slimeId === "curious" && hb > 0.45) {
            ctx.beginPath();
            ctx.arc(
              ex + eyeRadiusX * 0.28,
              ey + eyeRadiusY * 0.28,
              size * 0.011,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }

        // Cool half-lidded vibe for Hex (engineer) and Sol (client)
        const showCoolLid =
          (slimeId === "engineer" && (expr !== "excited" || hb > 0.3)) ||
          (slimeId === "client" && expr !== "excited" && hb <= 0.45);
        if (showCoolLid && blinkScale > 0.4) {
          ctx.fillStyle = "#faf5ef";
          ctx.fillRect(
            ex - eyeRadiusX - 1,
            ey - eyeRadiusY - 1,
            eyeRadiusX * 2 + 2,
            eyeRadiusY * 0.72
          );
          ctx.beginPath();
          ctx.moveTo(ex - eyeRadiusX - 1, ey - eyeRadiusY * 0.28);
          ctx.lineTo(ex + eyeRadiusX + 1, ey - eyeRadiusY * 0.28);
          ctx.stroke();
        }
      }

      // Hex on hover: sleek cyber scan glint sweeping across eyes
      if (slimeId === "engineer" && hb > 0.35) {
        const scanPhase = (t * 1.8) % 1;
        const scanX = cx - size * 0.17 + scanPhase * size * 0.34;
        ctx.save();
        ctx.globalAlpha = hb * Math.sin(scanPhase * Math.PI) * 0.85;
        ctx.strokeStyle = "#a5b4fc";
        ctx.lineWidth = Math.max(1.5, size * 0.02);
        ctx.beginPath();
        ctx.moveTo(scanX, eyeY - size * 0.04);
        ctx.lineTo(scanX - size * 0.025, eyeY + size * 0.04);
        ctx.stroke();
        ctx.restore();
      }

      // Mouth based on expression & personality hover
      ctx.strokeStyle = "#18181b";
      ctx.fillStyle = "#18181b";
      ctx.lineWidth = Math.max(1.8, size * 0.024);
      const mouthY = size * 0.625;
      if (expr === "talking") {
        const openH = size * (0.02 + Math.abs(Math.sin(t * 14)) * 0.026);
        ctx.beginPath();
        ctx.ellipse(cx, mouthY, size * 0.032, openH, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (hb > 0.45 && slimeId === "curious") {
        // Moss on hover: playful :3 cat/slime grin
        ctx.beginPath();
        ctx.arc(cx - size * 0.022, mouthY - size * 0.008, size * 0.022, 0.1, Math.PI - 0.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + size * 0.022, mouthY - size * 0.008, size * 0.022, 0.1, Math.PI - 0.1);
        ctx.stroke();
      } else if (hb > 0.45 && slimeId === "engineer") {
        // Hex on hover: knowing sharp smirk
        ctx.beginPath();
        ctx.moveTo(cx - size * 0.028, mouthY + size * 0.004);
        ctx.quadraticCurveTo(cx + size * 0.01, mouthY + size * 0.004, cx + size * 0.036, mouthY - size * 0.018);
        ctx.stroke();
      } else if (hb > 0.45 && slimeId === "client") {
        // Sol on hover: confident grin
        ctx.beginPath();
        ctx.arc(cx, mouthY - size * 0.014, size * 0.036, 0.15, Math.PI - 0.15);
        ctx.stroke();
      } else if (expr === "excited" || (hb > 0.45 && slimeId === "recruiter")) {
        ctx.beginPath();
        ctx.arc(cx, mouthY - size * 0.01, size * 0.038, 0, Math.PI);
        ctx.fill();
      } else if (expr === "thinking") {
        ctx.beginPath();
        ctx.arc(cx + size * 0.01, mouthY, size * 0.018, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        if (slimeId === "engineer") {
          ctx.moveTo(cx - size * 0.026, mouthY);
          ctx.lineTo(cx + size * 0.026, mouthY - size * 0.008);
        } else {
          ctx.arc(cx, mouthY - size * 0.015, size * 0.028, 0.2, Math.PI - 0.2);
        }
        ctx.stroke();
      }

      // Personality-specific hover particles / flair
      if (hb > 0.15) {
        ctx.save();
        ctx.globalAlpha = hb;

        if (slimeId === "recruiter") {
          // Pip: twinkling 4-point sparkle stars
          const stars = [
            { x: cx - size * 0.34, y: size * 0.24, phase: 0 },
            { x: cx + size * 0.35, y: size * 0.2, phase: 2.1 },
            { x: cx + size * 0.31, y: size * 0.48, phase: 4.2 },
          ];
          for (const st of stars) {
            const pulse = 0.55 + 0.45 * Math.sin(t * 7 + st.phase);
            const r = size * 0.042 * pulse;
            const sy = st.y + Math.sin(t * 4 + st.phase) * size * 0.02;
            ctx.fillStyle = "#fbcfe8";
            ctx.beginPath();
            ctx.moveTo(st.x, sy - r);
            ctx.quadraticCurveTo(st.x, sy, st.x + r, sy);
            ctx.quadraticCurveTo(st.x, sy, st.x, sy + r);
            ctx.quadraticCurveTo(st.x, sy, st.x - r, sy);
            ctx.quadraticCurveTo(st.x, sy, st.x, sy - r);
            ctx.fill();
          }
        } else if (slimeId === "engineer") {
          // Hex: orbiting geometric data nodes
          for (let i = 0; i < 3; i++) {
            const angle = t * 2.4 + (i * Math.PI * 2) / 3;
            const ox = cx + Math.cos(angle) * size * 0.38;
            const oy = size * 0.34 + Math.sin(angle) * size * 0.1;
            const r = size * 0.026;
            ctx.fillStyle = i % 2 === 0 ? "#818cf8" : "#c7d2fe";
            ctx.beginPath();
            ctx.moveTo(ox, oy - r);
            ctx.lineTo(ox + r, oy);
            ctx.lineTo(ox, oy + r);
            ctx.lineTo(ox - r, oy);
            ctx.closePath();
            ctx.fill();
          }
        } else if (slimeId === "client") {
          // Sol: sleek pure-white lens-flare glint near cat ear
          const glintPulse = 0.6 + 0.4 * Math.sin(t * 6);
          const gx = cx + size * 0.31;
          const gy = size * 0.19;
          const gr = size * 0.068 * glintPulse;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(gx, gy - gr);
          ctx.quadraticCurveTo(gx, gy, gx + gr, gy);
          ctx.quadraticCurveTo(gx, gy, gx, gy + gr);
          ctx.quadraticCurveTo(gx, gy, gx - gr, gy);
          ctx.quadraticCurveTo(gx, gy, gx, gy - gr);
          ctx.fill();
        } else {
          // Moss: cozy floating emerald jelly bubbles
          for (let i = 0; i < 3; i++) {
            const cycle = (t * 0.9 + i * 0.33) % 1;
            const bx = cx + (i - 1) * size * 0.26 + Math.sin(t * 4 + i) * size * 0.03;
            const by = size * 0.42 - cycle * size * 0.3;
            const br = size * (0.022 + (i % 2) * 0.01) * (1 - cycle * 0.4);
            ctx.globalAlpha = hb * Math.sin(cycle * Math.PI) * 0.9;
            ctx.fillStyle = "#6ee7b7";
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.restore();
      }

      // Thinking bubbles above head
      if (expr === "thinking") {
        for (let i = 0; i < 3; i++) {
          const bounce = Math.sin(t * 6 + i * 1.1) * 2.5;
          ctx.fillStyle = persona.secondaryColor;
          ctx.beginPath();
          ctx.arc(
            cx + size * (0.2 + i * 0.06),
            size * 0.16 + bounce,
            size * 0.022,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [slimeId, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      onClick={() => {
        if (!interactive) return;
        triggerSquish(0.32);
        onPoke?.();
      }}
      onMouseEnter={() => {
        if (interactive) triggerSquish(0.14);
      }}
      className={`select-none ${interactive ? "cursor-pointer" : ""} ${className}`}
      aria-label={`${SLIMES[slimeId].name} the ${SLIMES[slimeId].visitorLabel} slime`}
    />
  );
}
