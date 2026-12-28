"use client";

import React from "react";
import { motion } from "framer-motion";

interface BlackSlimeProps {
  size?: number;
  pose?: "peek" | "grab" | "drag";
  className?: string;
}

const STEPS = 16;
const ORB_OFFSETS = [0, 0.25, 0.5, 0.75];

function buildOrbitKeyframes(rx: number, ry: number, phaseOffset: number) {
  const x: number[] = [];
  const y: number[] = [];
  const scale: number[] = [];
  const zIndex: number[] = [];

  for (let i = 0; i <= STEPS; i++) {
    const theta = ((i / STEPS) + phaseOffset) * Math.PI * 2;
    x.push(Math.round(Math.cos(theta) * rx * 10) / 10);
    y.push(Math.round(Math.sin(theta) * ry * 10) / 10);
    // Subtle 3D depth: larger in front (sin > 0), smaller behind (sin < 0)
    scale.push(Math.round((0.96 + Math.sin(theta) * 0.16) * 100) / 100);
    zIndex.push(Math.sin(theta) >= 0 ? 20 : 2);
  }
  return { x, y, scale, zIndex };
}

export const BlackSlime = React.memo(function BlackSlime({
  size = 72,
  pose = "peek",
  className = "",
}: BlackSlimeProps) {
  const isGrabbing = pose === "grab" || pose === "drag";
  const isDragging = pose === "drag";
  const rx = size * 0.54;
  const ry = size * 0.19;
  const orbPx = Math.max(10, Math.round(size * 0.16));

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative select-none ${className}`}
      aria-hidden="true"
    >
      {/* Grounded pulsing shadow below his levitating body */}
      <motion.div
        animate={{
          scaleX: [1, 0.82, 1],
          opacity: [0.65, 0.42, 0.65],
        }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-0 left-1/2 h-2.5 w-[64%] -translate-x-1/2 rounded-full bg-[#09090b] blur-[1px]"
      />

      {/* Levitating body + 4 perfect circular orbiting black sphere orbs */}
      <motion.div
        animate={
          isDragging
            ? { y: [-4, -10, -4], rotate: [8, 11, 8] }
            : { y: [-2, -9, -2], rotate: [0, 0, 0] }
        }
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="relative h-full w-full"
      >
        {/* 4 Perfect Circular Glossy Black Sphere Orbs orbiting in 3D depth */}
        {ORB_OFFSETS.map((offset, idx) => {
          const kf = buildOrbitKeyframes(rx, ry, offset);
          return (
            <motion.div
              key={idx}
              animate={{
                x: kf.x,
                y: kf.y,
                scale: kf.scale,
                zIndex: kf.zIndex,
              }}
              transition={{
                duration: isGrabbing ? 2.2 : 4.2,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{
                width: orbPx,
                height: orbPx,
                marginLeft: -orbPx / 2,
                marginTop: -orbPx / 2,
                background:
                  "radial-gradient(circle at 32% 28%, #f4f4f5 0%, #3f3f46 28%, #09090b 68%, #000000 100%)",
              }}
              className="pointer-events-none absolute left-1/2 top-[56%] aspect-square rounded-full border border-zinc-200/45 shadow-[0_2px_7px_rgba(0,0,0,0.85)]"
            />
          );
        })}

        <svg
          viewBox="0 0 120 120"
          width={size}
          height={size}
          className="relative z-10 overflow-visible"
        >
          {/* Slouchy wide dark hood with crisp white X pin */}
          <path
            d="M26 48 Q26 18 60 18 Q94 18 94 48 L90 62 L30 62 Z"
            fill="#18181b"
            stroke="#09090b"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <path
            d="M74 28 L82 36 M82 28 L74 36"
            stroke="#e4e4e7"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Spiky black side hair tufts */}
          <path d="M24 54 L15 68 L30 66 Z" fill="#09090b" />
          <path d="M96 54 L105 68 L90 66 Z" fill="#09090b" />

          {/* Floating dark robe body with wispy tapered levitation hem */}
          <path
            d="M35 72 L85 72 L90 96 L74 91 L60 100 L46 91 L30 96 Z"
            fill="#111114"
            stroke="#09090b"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />

          {/* Pale chibi faceplate matching the gang */}
          <rect
            x="34"
            y="45"
            width="52"
            height="30"
            rx="10"
            fill="#fff5ee"
            stroke="#09090b"
            strokeWidth="3.2"
          />

          {/* Messy black bangs */}
          <path
            d="M34 48 L44 55 L52 47 L62 56 L72 47 L86 52 L86 43 L34 43 Z"
            fill="#111114"
          />

          {/* Half-lidded soft white eerie eyes */}
          <circle cx="48" cy="61" r="6" fill="#e4e4e7" stroke="#09090b" strokeWidth="2.2" />
          <circle cx="47.2" cy="61" r="2.2" fill="#111114" />
          <circle cx="49.5" cy="59.8" r="1.4" fill="#ffffff" />
          <rect x="41" y="54" width="14" height="5" fill="#fff5ee" />
          <line
            x1="41"
            y1="59"
            x2="55"
            y2="59"
            stroke="#09090b"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          <circle cx="72" cy="61" r="6" fill="#e4e4e7" stroke="#09090b" strokeWidth="2.2" />
          <circle cx="71.2" cy="61" r="2.2" fill="#111114" />
          <circle cx="73.5" cy="59.8" r="1.4" fill="#ffffff" />
          <rect x="65" y="54" width="14" height="5" fill="#fff5ee" />
          <line
            x1="65"
            y1="59"
            x2="79"
            y2="59"
            stroke="#09090b"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Deadpan mouth (slight creepy smirk when grabbing/dragging) */}
          {isGrabbing ? (
            <path
              d="M54 70 Q60 73.5 67 68.5"
              fill="none"
              stroke="#09090b"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          ) : (
            <line
              x1="56"
              y1="70"
              x2="64"
              y2="70"
              stroke="#09090b"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          )}

          {/* Glossy obsidian chest orb with soft white highlight */}
          <circle cx="60" cy="85" r="7.5" fill="#09090b" stroke="#e4e4e7" strokeWidth="1.8" />
          <circle cx="57.5" cy="82.5" r="2.3" fill="#f4f4f5" fillOpacity="0.95" />

          {/* Chibi hands: left reaches out with tar, right holds coiled sticky tar */}
          <circle
            cx={isGrabbing ? 22 : 29}
            cy={isGrabbing ? 78 : 82}
            r="5.2"
            fill="#09090b"
            stroke="#3f3f46"
            strokeWidth="2"
          />
          <circle
            cx="91"
            cy="84"
            r="6"
            fill="#09090b"
            stroke="#3f3f46"
            strokeWidth="2"
          />
        </svg>
      </motion.div>
    </div>
  );
});
