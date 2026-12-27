"use client";

import React, { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PortfolioData, SlimeId } from "@/types/portfolio";
import { SlimeCouncilBar } from "@/components/slimes/SlimeCouncilBar";
import { PortfolioFooter } from "@/components/PortfolioFooter";
import { RecruiterView } from "@/components/modes/RecruiterView";
import { EngineerView } from "@/components/modes/EngineerView";
import { ClientView } from "@/components/modes/ClientView";
import { CuriousView } from "@/components/modes/CuriousView";

interface PortfolioShellProps {
  data: PortfolioData;
  initialMode: SlimeId;
}

export function PortfolioShell({ data, initialMode }: PortfolioShellProps) {
  const [activeMode, setActiveMode] = useState<SlimeId>(initialMode);

  const handleSelectMode = useCallback((mode: SlimeId) => {
    setActiveMode(mode);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("mode", mode);
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  return (
    <div className="relative min-h-screen" data-slime-mode={activeMode}>
      <SlimeCouncilBar activeMode={activeMode} />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeMode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24 }}
        >
          {activeMode === "recruiter" && <RecruiterView data={data} />}

          {activeMode === "engineer" && <EngineerView data={data} />}

          {activeMode === "client" && <ClientView data={data} />}

          {activeMode === "curious" && (
            <CuriousView data={data} onSelectMode={handleSelectMode} />
          )}
        </motion.div>
      </AnimatePresence>

      <PortfolioFooter data={data} />
    </div>
  );
}
