import { retry } from "@/lib/ready"
import type { CaseStudy } from "./types"

/** Each case lives in its own chunk and is fetched only when its page opens. */
const LOAD: Record<string, () => Promise<CaseStudy>> = {
  align: () => import("./align.tsx").then((m) => m.align),
  shift: () => import("./shift.tsx").then((m) => m.shift),
  umbrella: () => import("./umbrella.tsx").then((m) => m.umbrella),
  "flexi-rack": () => import("./flexi-rack.tsx").then((m) => m.flexiRack),
  kireedam: () => import("./kireedam.tsx").then((m) => m.kireedam),
  "eye-tracking": () => import("./eye-tracking.tsx").then((m) => m.eyeTracking),
  triad: () => import("./triad.tsx").then((m) => m.triad),
  "bastet-lamp": () => import("./bastet.tsx").then((m) => m.bastet),
  "campus-dog": () => import("./campus-dog.tsx").then((m) => m.campusDog),
  wildroam: () => import("./wildroam.tsx").then((m) => m.wildroam),
  crinspire: () => import("./crinspire.tsx").then((m) => m.crinspire),
  "line-accurate": () => import("./line-accurate.tsx").then((m) => m.lineAccurate),
  "vault-run": () => import("./vault-run.tsx").then((m) => m.vaultRun),
  "sabji-mandi": () => import("./sabji-mandi.tsx").then((m) => m.sabjiMandi),
}

const cache = new Map<string, Promise<CaseStudy | undefined>>()
const none = Promise.resolve(undefined)

const failed = new Set<string>()
/** Forget a fetch that failed, so opening the page again tries again. */
export const forgetFailed = (slug: string) => {
  if (failed.delete(slug)) cache.delete(slug)
}

/** A stable promise per slug, for React's use(). */
export const loadCase = (slug?: string): Promise<CaseStudy | undefined> => {
  if (!slug || !LOAD[slug]) return none
  let p = cache.get(slug)
  if (!p) {
    p = retry(LOAD[slug])
    cache.set(slug, p)
    p.catch(() => failed.add(slug))
  }
  return p
}

export const CASE_SLUGS = Object.keys(LOAD)
