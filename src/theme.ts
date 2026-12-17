/**
 * The one colour on the site is the line's: a grainy, printed-looking
 * texture. Change THEME to switch the whole site between the two versions.
 */
export type ThemeName = "green" | "blue"
export const THEME: ThemeName = "green"

type Palette = {
  /** The grain's inks, dark to light. */
  grain: string[]
  /** A flat colour for small things: buttons, dots. */
  accent: string
  /** Text on top of the accent. */
  onAccent: string
  /** Brighter versions for the dark footer game. */
  glow: string
  glowLight: string
}

export const PALETTES: Record<ThemeName, Palette> = {
  green: {
    grain: ["#5c8a0c", "#84b51a", "#a8da29", "#c6f432", "#e3ff86"],
    accent: "#c6f432",
    onAccent: "#111110",
    glow: "#c6f432",
    glowLight: "#e9ff9a",
  },
  blue: {
    grain: ["#3150b4", "#4769cf", "#6387e1", "#7fa1ee", "#a9c2f7"],
    accent: "#4867d2",
    onAccent: "#ffffff",
    glow: "#7fa1ee",
    glowLight: "#b4c9f8",
  },
}

export const P = PALETTES[THEME]
export const ACCENT = P.accent
