"use client";

import type { SlimeId } from "@/types/portfolio";

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
const listeners = new Set<() => void>();

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function toggleSound(): boolean {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    getAudioContext();
  }
  listeners.forEach((fn) => fn());
  return soundEnabled;
}

export function subscribeSound(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

interface VoiceProfile {
  type: OscillatorType;
  baseFreq: number;
  freqRange: number;
  pitchGlide: number;
  syllableDur: number;
  gap: number;
  volume: number;
  filterFreq: number;
  wobble?: boolean;
}

const VOICE_PROFILES: Record<SlimeId, VoiceProfile> = {
  // Pip: bright, bubbly, peppy high chirps
  recruiter: {
    type: "triangle",
    baseFreq: 600,
    freqRange: 180,
    pitchGlide: 140,
    syllableDur: 0.068,
    gap: 0.045,
    volume: 0.09,
    filterFreq: 3200,
  },
  // Hex: cool, low-mid, crisp dry terminal-blip voice
  engineer: {
    type: "square",
    baseFreq: 235,
    freqRange: 35,
    pitchGlide: -22,
    syllableDur: 0.06,
    gap: 0.06,
    volume: 0.055,
    filterFreq: 950,
  },
  // Sol: smooth, warm, composed mid-tone
  client: {
    type: "triangle",
    baseFreq: 370,
    freqRange: 65,
    pitchGlide: 35,
    syllableDur: 0.085,
    gap: 0.055,
    volume: 0.085,
    filterFreq: 1800,
  },
  // Moss: playful, squishy, warbly jelly bloop-chirps
  curious: {
    type: "sine",
    baseFreq: 420,
    freqRange: 170,
    pitchGlide: 165,
    syllableDur: 0.08,
    gap: 0.042,
    volume: 0.1,
    filterFreq: 2600,
    wobble: true,
  },
};

/**
 * Plays a short Animal-Crossing / indie-RPG style synthesized voice phrase
 * unique to each slime's personality.
 */
export function playSlimeVoice(
  slimeId: SlimeId,
  syllables = 3,
  intensity: "soft" | "normal" = "normal"
) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;

  const profile = VOICE_PROFILES[slimeId];
  const now = ctx.currentTime;
  const volScale = intensity === "soft" ? 0.55 : 1;

  for (let i = 0; i < syllables; i++) {
    const start = now + i * (profile.syllableDur + profile.gap);
    const end = start + profile.syllableDur;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = profile.type;
    const jitter = (Math.random() - 0.5) * profile.freqRange;
    const f0 = Math.max(120, profile.baseFreq + jitter);

    osc.frequency.setValueAtTime(f0, start);
    if (profile.wobble) {
      // Squishy jelly pitch bounce for Moss
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(120, f0 + profile.pitchGlide),
        start + profile.syllableDur * 0.55
      );
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(120, f0 + profile.pitchGlide * 0.35),
        end
      );
    } else {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(110, f0 + profile.pitchGlide),
        end
      );
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(profile.filterFreq, start);

    const peakVol = profile.volume * volScale;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakVol, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(end + 0.015);
  }
}

/** Deep eerie low synth rumble for Black */
export function playBlackVoice(syllables = 2) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  for (let i = 0; i < syllables; i++) {
    const start = now + i * 0.14;
    const end = start + 0.11;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(115 - i * 14, start);
    osc.frequency.exponentialRampToValueAtTime(72, end);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(340, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.08, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(end + 0.02);
  }
}
