/**
 * The words and pictures of one case study. Each project gets its own file in
 * this folder; the page (pages/CaseStudy.tsx) draws whatever blocks it finds.
 *
 * Text can use **bold** for the few words that matter most.
 * Image paths start at /projects/<slug>/… (the files live in public/projects).
 */

import type { ReactNode } from "react"

/** How one project's page looks: its own colours, type and motion. */
export type Skin = {
  paper: string
  paper2: string
  ink: string
  night: string
  accent: string
  accentInk: string
  muted?: string
  /** CSS font-family for big titles. */
  display: string
  /** CSS font-family for running text. */
  body?: string
  titleWeight?: number
  titleTracking?: string
  upper?: boolean
  /** The second word of a chapter title: italic, wide, light or accent coloured. */
  second?: "wide" | "italic" | "accent" | "outline"
  /** How things arrive on screen. */
  motion?: "rise" | "slide" | "wipe" | "scale" | "blur" | "drop"
  /** Corner radius of pictures. */
  radius?: string
  /** Dark page (light text). */
  dark?: boolean
}

export type Img = {
  src: string
  alt: string
  caption?: string
}

export type Size = "full" | "wide" | "half" | "small"

export type Block =
  /** One or more paragraphs. `lead` makes the first one big. */
  | { t: "text"; body: string | string[]; lead?: boolean }
  /** One picture. `shift` nudges it right (in vw, desktop only); `tilt` rotates it a little. */
  | ({ t: "img"; size?: Size; shift?: number; tilt?: number; frame?: "plain" | "paper" | "night" } & Img)
  /** Pictures side by side. */
  | { t: "row"; items: Img[]; caption?: string; frame?: "plain" | "paper" | "night" }
  /** A sideways strip you drag or scroll through; good for long sequences. */
  | { t: "strip"; items: Img[]; caption?: string; tall?: boolean }
  /** Frames that play as you scroll: a mechanism folding, a shape being cut away. */
  | { t: "scrub"; frames: string[]; alt: string; caption?: string; labels?: string[] }
  /** A video: `loop` plays silently on its own; otherwise it has controls. */
  | { t: "video"; src: string; poster?: string; caption?: string; loop?: boolean; size?: Size; ratio?: string }
  /** Big numbers. */
  | { t: "stats"; items: { v: string; l: string }[] }
  /** A line someone said, or a line from the work itself. */
  | { t: "quote"; text: string; by?: string }
  /** A plain list. */
  | { t: "list"; title?: string; items: string[] }
  /** Two columns that answer each other: problem → fix, before → after. */
  | { t: "pairs"; heads: [string, string]; items: [string, string][] }
  /** Numbered steps. */
  | { t: "steps"; items: { k: string; d: string }[] }
  /** Phone screens in frames. */
  | { t: "phones"; items: Img[]; caption?: string }
  /** Drag to compare two pictures. */
  | { t: "compare"; before: Img; after: Img; caption?: string }
  /** Colour swatches. */
  | { t: "palette"; items: { hex: string; name: string; use?: string }[] }
  /** Buttons out to live things. */
  | { t: "links"; items: { label: string; href: string; note?: string }[] }
  /** A small handwritten aside. */
  | { t: "note"; text: string }
  /** Anything made just for this project. */
  | { t: "custom"; node: ReactNode; bleed?: boolean }

export type Chapter = {
  id: string
  /** The chapter title, in two parts: the second part is set wide and light. */
  a: string
  b: string
  blocks: Block[]
}

export type CaseStudy = {
  slug: string
  /** Two or three sentences under the title. */
  intro: string
  /** Extra facts next to Role/When/Tools, e.g. ["Team", "…"]. */
  facts?: [string, string][]
  /** The first big picture or film on the page. */
  hero: { src: string; alt: string; video?: string; ratio?: string }
  /** A hero made just for this project; replaces the picture. */
  heroNode?: ReactNode
  /** A layer behind the whole page (texture, grid, drifting shapes). */
  backdrop?: ReactNode
  skin?: Skin
  chapters: Chapter[]
  /** Credits line at the end. */
  credits?: string
}
