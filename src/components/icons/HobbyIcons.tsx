"use client";

import React from "react";

export const HOBBY_BADGE_STYLES = [
  "border-zinc-200/80 bg-zinc-100/80 dark:border-white/10 dark:bg-white/[0.04]",
  "border-zinc-200/80 bg-zinc-100/80 dark:border-white/10 dark:bg-white/[0.04]",
  "border-zinc-200/80 bg-zinc-100/80 dark:border-white/10 dark:bg-white/[0.04]",
  "border-zinc-200/80 bg-zinc-100/80 dark:border-white/10 dark:bg-white/[0.04]",
];

export function HobbyIcon({
  index,
  className = "h-6 w-6",
}: {
  index: number;
  className?: string;
}) {
  // 0: Nature Trips & Unplugging — Emerald Mountains + Golden Sun
  if (index === 0) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M3 19L9.5 8L14 15L16.5 11.5L21 19H3Z"
          fill="#10b981"
          fillOpacity="0.22"
          stroke="#10b981"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="17.5"
          cy="6.5"
          r="2.2"
          fill="#fbbf24"
          fillOpacity="0.45"
          stroke="#f59e0b"
          strokeWidth="1.6"
        />
      </svg>
    );
  }

  // 1: Dungeon & Fantasy Manhwa — Sky Blade + Gold Hilt + Pink Sparkle
  if (index === 1) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M14.5 4.5L19.5 4.5L19.5 9.5L11 18L6 13L14.5 4.5Z"
          fill="#7aa2f7"
          fillOpacity="0.24"
          stroke="#7aa2f7"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 14L10 19M4.5 19.5L7.5 16.5"
          stroke="#f59e0b"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M6.2 4.8V7.8M4.7 6.3H7.7"
          stroke="#f472b6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 2: Algorithmic Challenges — Blue Code Brackets + Electric Amber Bolt
  if (index === 2) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M7 8L3.5 12L7 16M17 8L20.5 12L17 16"
          stroke="#60a5fa"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M13 6.2L9.4 12.4H12.5L11 17.8L14.6 11.6H11.5L13 6.2Z"
          fill="#fbbf24"
          fillOpacity="0.38"
          stroke="#f59e0b"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // 3: Always Learning — Violet Compass + Coral/Gold Needle
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="#a78bfa"
        fillOpacity="0.14"
        stroke="#a78bfa"
        strokeWidth="1.8"
      />
      <path
        d="M15.5 8.5L13.5 13.5L8.5 15.5L10.5 10.5L15.5 8.5Z"
        fill="#fb7185"
        fillOpacity="0.35"
        stroke="#f43f5e"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.2" fill="#fbbf24" />
    </svg>
  );
}
