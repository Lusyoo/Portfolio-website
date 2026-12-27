"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";

interface PortfolioFooterProps {
  data: PortfolioData;
}

export function PortfolioFooter({ data }: PortfolioFooterProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const contactEl = document.getElementById("contact");
    if (!contactEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowBackToTop(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(contactEl);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <footer className="border-t border-stone-200/80 bg-[#faf9f6] text-zinc-600 transition-colors duration-300 dark:border-white/10 dark:bg-[#141416] dark:text-zinc-400">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-5 px-6 py-12 text-center sm:px-8 lg:px-10">
          <div className="space-y-1">
            <div className="text-sm font-bold text-zinc-950 dark:text-white">
              {data.owner.name} | {data.owner.role}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {data.owner.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
            <a
              href={`mailto:${data.owner.email}`}
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              Email
            </a>
            <a
              href={data.owner.github}
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              GitHub
            </a>
            <a
              href={data.owner.linkedin}
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Left Back-to-Top Button (appears at the last section) */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.a
            key="back-to-top-btn"
            href="#top"
            aria-label="Back to top"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 bg-[#faf9f6]/92 px-4 py-2.5 text-xs font-semibold text-zinc-900 shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white dark:border-white/15 dark:bg-[#1e1e23]/90 dark:text-white dark:hover:bg-[#27272d]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Top</span>
          </motion.a>
        )}
      </AnimatePresence>
    </>
  );
}
