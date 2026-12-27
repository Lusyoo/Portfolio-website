"use client";

import React from "react";
import { ArrowRight, Mail } from "lucide-react";
import type { PortfolioData, SlimeId } from "@/types/portfolio";

interface PortfolioClosingProps {
  data: PortfolioData;
  mode: SlimeId;
}

const CTA_COPY: Record<
  SlimeId,
  {
    kicker: string;
    heading: string;
    promise: string;
    buttonLabel: string;
    subject: string;
    accentClass: string;
  }
> = {
  recruiter: {
    kicker: "Next Step",
    heading: "Hiring for a Senior Product or Full-Stack role?",
    promise:
      "Send a quick note with the role or team—I reply within 24 hours and can share a tailored walkthrough.",
    buttonLabel: "Schedule an Intro",
    subject: "Role Intro",
    accentClass: "text-pink-600 dark:text-pink-400",
  },
  engineer: {
    kicker: "Connect",
    heading: "Want to talk architecture, systems, or open roles?",
    promise:
      "Happy to walk through any repo, trade-off, or engineering problem—replies within 24 hours.",
    buttonLabel: "Start a Technical Chat",
    subject: "Engineering Chat",
    accentClass: "text-indigo-600 dark:text-indigo-400",
  },
  client: {
    kicker: "Start a Build",
    heading: "Have a product roadmap ready to ship?",
    promise:
      "Share your timeline and goals—you'll get a clear scope, realistic estimate, and next steps within 24 hours.",
    buttonLabel: "Book a Discovery Call",
    subject: "Project Inquiry",
    accentClass: "text-zinc-500 dark:text-zinc-400",
  },
  curious: {
    kicker: "Say Hello",
    heading: "Just want to chat about builds, games, or slimes?",
    promise:
      "My inbox is always open for friendly notes, collaborations, or coffee recommendations.",
    buttonLabel: "Say Hi",
    subject: "Hello from the Slime Council!",
    accentClass: "text-emerald-600 dark:text-emerald-400",
  },
};

export function PortfolioClosing({ data, mode }: PortfolioClosingProps) {
  const testimonials = data.testimonials.filter((t) => t.modes.includes(mode));
  const cta = CTA_COPY[mode];

  return (
    <>
      {/* Social Proof / Endorsements */}
      {testimonials.length > 0 && (
        <section id="proof" className="space-y-10">
          <div className="space-y-2">
            <p
              className={`text-[11px] font-bold uppercase tracking-[0.16em] ${cta.accentClass}`}
            >
              Proof
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              What Teammates &amp; Founders Say
            </h2>
          </div>

          <div className="grid gap-10 border-t border-zinc-200/80 pt-10 dark:border-white/10 md:grid-cols-2">
            {testimonials.map((item) => (
              <figure key={item.id} className="space-y-5">
                <blockquote className="text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="space-y-0.5">
                  <div className="text-sm font-bold text-zinc-950 dark:text-white">
                    {item.author}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.role}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Closing CTA (Prominence, Promise, Proof) */}
      <section
        id="contact"
        className="scroll-mt-24 rounded-3xl border border-zinc-200/80 bg-zinc-50/60 p-10 dark:border-white/10 dark:bg-white/[0.02] sm:p-14"
      >
        <div className="max-w-2xl space-y-6">
          <p
            className={`text-[11px] font-bold uppercase tracking-[0.16em] ${cta.accentClass}`}
          >
            {cta.kicker}
          </p>

          <h2 className="text-3xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            {cta.heading}
          </h2>

          <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            {cta.promise}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href={`mailto:${data.owner.email}?subject=${encodeURIComponent(
                cta.subject
              )}`}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-zinc-950"
            >
              <Mail className="h-4 w-4" />
              {cta.buttonLabel}
              <ArrowRight className="h-4 w-4" />
            </a>

            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {data.owner.email} · {data.owner.location}
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
