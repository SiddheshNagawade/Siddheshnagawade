import type { CaseStudy } from "./types"
import { align } from "./align.tsx"
import { shift } from "./shift.tsx"
import { umbrella } from "./umbrella.tsx"
import { flexiRack } from "./flexi-rack.tsx"
import { kireedam } from "./kireedam.tsx"
import { eyeTracking } from "./eye-tracking.tsx"
import { triad } from "./triad.tsx"
import { bastet } from "./bastet.tsx"
import { campusDog } from "./campus-dog.tsx"
import { wildroam } from "./wildroam.tsx"
import { crinspire } from "./crinspire.tsx"
import { lineAccurate } from "./line-accurate.tsx"
import { vaultRun } from "./vault-run.tsx"
import { sabjiMandi } from "./sabji-mandi.tsx"

export const CASES: Record<string, CaseStudy> = Object.fromEntries([align, shift, umbrella, flexiRack, kireedam, eyeTracking, triad, bastet, campusDog, wildroam, crinspire, lineAccurate, vaultRun, sabjiMandi].map((c) => [c.slug, c]))

export const getCase = (slug?: string) => (slug ? CASES[slug] : undefined)
