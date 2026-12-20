import algebra from "../profiles/lean-intro-algebra/settings.json";
import intro from "../profiles/lean-intro/settings.json";

// How many checks the container takes at once, running and waiting. It refuses more as busy.
const places = (settings: { maxConcurrent: number; maxQueued: number }) => settings.maxConcurrent + settings.maxQueued;

// Which image and instance size serve each profile. The image names are the keys of
// containers[0].images in wrangler.jsonc. Sizes: https://developers.cloudflare.com/containers/platform/limits/
export const PROFILES = {
  // Core Lean: a 3.5 GB image, well under a second of processor time per check.
  "lean-intro": { image: "core", instance: "standard-2", places: places(intro) },
  // Mathlib: a 10 GB image and several gigabytes of library files held in memory.
  "lean-intro-algebra": { image: "mathlib", instance: "standard-3", places: places(algebra) },
} as const;

export type ProfileId = keyof typeof PROFILES;

export const isProfile = (value: unknown): value is ProfileId =>
  typeof value === "string" && Object.hasOwn(PROFILES, value);
