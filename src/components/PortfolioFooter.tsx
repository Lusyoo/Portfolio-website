"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import type { PortfolioData } from "@/types/portfolio";

interface PortfolioFooterProps {
  data: PortfolioData;
}

export function PortfolioFooter({ data }: PortfolioFooterProps) {
  return (
    <footer className="border-t border-zinc-200/70 bg-white text-zinc-600 transition-colors duration-300 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-400">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div className="space-y-1.5">
          <div className="text-sm font-bold text-zinc-950 dark:text-white">
            {data.owner.name}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {data.owner.availability} · {data.owner.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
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
          <Link
            href="/"
            className="transition hover:text-zinc-950 dark:hover:text-white"
          >
            Home
          </Link>
          <a
            href="#top"
            className="inline-flex items-center gap-1 transition hover:text-zinc-950 dark:hover:text-white"
          >
            Top <ArrowUp className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
