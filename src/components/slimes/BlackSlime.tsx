"use client";

import React from "react";
import { motion } from "framer-motion";

interface BlackSlimeProps {
  size?: number;
  pose?: "peek" | "grab" | "drag";
  className?: string;
}

const ORBIT_ANGLES = [0, 90, 180, 270];

export const BlackSlime = React.memo(function BlackSlime({
  size = 72,
  pose = "peek",
  className = "",
}: BlackSlimeProps) {
  const isGrabbing = pose === "grab" || pose === "drag";
  const isDragging = pose === "drag";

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

      {/* Levitating body + 4 orbiting obsidian black sphere orbs */}
      <motion.div
        animate={
          isDragging
            ? { y: [-4, -10, -4], rotate: [8, 11, 8] }
            : { y: [-2, -9, -2], rotate: [0, 0, 0] }
        }
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="relative h-full w-full"
      >
        {/* 4 Orbiting Black Sphere Orbs (elliptical halo showing he's the strongest!) */}
        <div
          className="pointer-events-none absolute inset-[-14%] flex items-center justify-center"
          style={{ transform: "scaleY(0.46)" }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: isGrabbing ? 2.2 : 4.4,
              repeat: Infinity,
              ease: "linear",
            }}
            className="relative h-full w-full"
          >
            {ORBIT_ANGLES.map((angle) => (
              <div
                key={angle}
                style={{
                  transform: `rotate(${angle}deg) translateX(${size * 0.56}px) rotate(-${angle}deg)`,
                }}
                className="absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5"
              >
                <div
                  style={{
                    transform: "scaleY(2.15)",
                    background:
                      "radial-gradient(circle at 32% 30%, #71717a 0%, #18181b 38%, #050507 100%)",
                  }}
                  className="h-3 w-3 rounded-full border border-zinc-500/50 shadow-[0_0_8px_rgba(0,0,0,0.85)]"
                />
              </div>
            ))}
          </motion.div>
        </div>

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

          {/* Half-lidded glowing crimson-red eyes */}
          <circle cx="48" cy="61" r="6" fill="#dc2626" stroke="#09090b" strokeWidth="2.2" />
          <circle cx="47.2" cy="61" r="2.2" fill="#111114" />
          <circle cx="49.5" cy="59.8" r="1.4" fill="#fecaca" />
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

          <circle cx="72" cy="61" r="6" fill="#dc2626" stroke="#09090b" strokeWidth="2.2" />
          <circle cx="71.2" cy="61" r="2.2" fill="#111114" />
          <circle cx="73.5" cy="59.8" r="1.4" fill="#fecaca" />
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

          {/* Glossy obsidian chest orb with subtle red-white glint */}
          <circle cx="60" cy="85" r="7.5" fill="#09090b" stroke="#52525b" strokeWidth="2" />
          <circle cx="57.5" cy="82.5" r="2.2" fill="#fca5a5" fillOpacity="0.9" />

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
