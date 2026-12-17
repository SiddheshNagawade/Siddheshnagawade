export type PlaygroundMode = "ascii" | "pixel" | "halftone" | "hatch"

export type PlaygroundSocial = {
  id: string
  label: string
  url: string
  /** An SVG path drawn in a 24 × 24 box. */
  icon: string
  borderColor: string
  fillColor: string
  iconColor: string
  particleColors: string[]
}

export type PlaygroundConfig = {
  socials: PlaygroundSocial[]
  physics: {
    gravityY: number
    maxPull: number
    launchPower: number
    respawnDelayMs: number
    maxActiveStones: number
    stoneHitThreshold: number
    debrisHitThreshold: number
    gracePeriodMs: number
    impactSwellMs: number
    openDelayMs: number
  }
  /** The accent colour, and a lighter one, as #RRGGBB. */
  accent?: string
  accentLight?: string
  sound?: boolean
  mode?: PlaygroundMode
  height?: number | ((width: number) => number)
}

export type Playground = {
  setMode(mode: PlaygroundMode): void
  destroy(): void
}

export function mountPlayground(root: HTMLElement, config: PlaygroundConfig): Playground
