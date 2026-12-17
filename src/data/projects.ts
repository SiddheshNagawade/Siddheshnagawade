import type { ArtPreset, ArtRecipe } from "@/components/ui/glass-folder-cards"
import { P } from "@/theme"

/**
 * Everything the site says about you lives in this file and in site.ts.
 * Change the words here; the pages pick them up.
 * Lines marked "EDIT" are guesses or placeholders.
 */

export type Shape = "landscape" | "devices" | "reel" | "film" | "screen" | "sheet"

export type Project = {
  slug: string
  title: string
  /** One line for the home page. */
  line: string
  kind: string
  year: string
  role: string
  tools: string[]
  tags: string[]
  /** A short handwritten-style note that sits beside the project. */
  note: string
  shape: Shape
  art: ArtPreset | ArtRecipe
  seed: number
  featured: boolean
  /** Which folder on the desk it lives in. */
  folder: "games" | "product" | "film" | "tools"
}

const savanna: ArtRecipe = {
  style: "marble",
  colors: ["#10140b", "#2c3a17", "#5f6d24", "#b08a3a", "#e8c574", "#f6e6b8", "#c6f432"],
  scale: 0.62,
  warp: 3.1,
  angle: 0.4,
  gloss: 0.45,
  veins: 0.35,
}
const mint: ArtRecipe = {
  style: "streak",
  colors: ["#f2f4ec", "#cfe1d6", "#86aaa2", "#1f3438", "#c6f432", "#eef3e4"],
  scale: 0.72,
  warp: 1.5,
  angle: -0.5,
  gloss: 0.2,
  veins: 0,
}
const neon: ArtRecipe = {
  style: "marble",
  colors: ["#0c0a10", "#2a1838", "#6d2f6b", "#e0457b", "#ff9a6b", "#ffe3c7"],
  scale: 0.66,
  warp: 3.4,
  angle: -0.9,
  gloss: 0.55,
  veins: 0.4,
}
const attar: ArtRecipe = {
  style: "marble",
  colors: ["#1a0e08", "#4a2312", "#9b4a1f", "#d98a3a", "#f3c77a", "#fbeacb"],
  scale: 0.7,
  warp: 3.6,
  angle: 1.2,
  gloss: 0.6,
  veins: 0.55,
}
const broadcast: ArtRecipe = {
  style: "streak",
  colors: ["#101114", "#22303f", "#3b6ea8", "#e9eef5", "#ffd34d", "#f05a28"],
  scale: 0.7,
  warp: 1.7,
  angle: 0.3,
  gloss: 0.25,
  veins: 0,
}

/** A stand-in for your photo, in the site's colour. */
export const ME_ART: ArtRecipe = {
  style: "marble",
  colors: ["#111110", P.grain[0], P.grain[2], P.grain[3], P.grain[4], "#f4f4f1"],
  scale: 0.6,
  warp: 3.2,
  angle: 0.9,
  gloss: 0.5,
  veins: 0.3,
}

export const PROJECTS: Project[] = [
  {
    slug: "wildroam",
    title: "WildRoam",
    line: "An open world where you can become any of 258 animals.",
    kind: "Game design · World building",
    year: "2026 — now",
    role: "Solo designer & developer",
    tools: ["Godot", "Figma"], // EDIT: add the rest
    tags: ["Game design", "3D worlds", "Systems"],
    note: "258 animals & counting",
    shape: "landscape",
    art: savanna,
    seed: 7,
    featured: true,
    folder: "games",
  },
  {
    slug: "align",
    title: "ALIGN",
    line: "One service, three apps: for students, for technicians (Hindi first) and for supervisors.",
    kind: "Product · UX design",
    year: "2026",
    role: "UX designer", // EDIT
    tools: ["Figma", "React", "Supabase"],
    tags: ["Research", "Mobile", "Dashboard"],
    note: "one system, three very different people",
    shape: "devices",
    art: mint,
    seed: 21,
    featured: true,
    folder: "product",
  },
  {
    slug: "reelengine",
    title: "ReelEngine",
    line: "A tool I designed to edit my Instagram reels for me, from raw clip to captions.",
    kind: "Tool design · Automation",
    year: "2026",
    role: "Designer & builder",
    tools: ["Remotion", "Whisper", "Node"],
    tags: ["Video", "Automation", "Hinglish captions"],
    note: "I got tired of editing. so I designed an editor.",
    shape: "reel",
    art: neon,
    seed: 33,
    featured: true,
    folder: "tools",
  },
  {
    slug: "kannauj-nuskha",
    title: "Kannauj Nuskha",
    line: "An animated short film.", // EDIT: one line about the story
    kind: "Animation · Film",
    year: "2026",
    role: "Director & animator", // EDIT
    tools: ["Remotion"], // EDIT
    tags: ["Animation", "Storytelling"],
    note: "every frame, by hand (well, by code)",
    shape: "film",
    art: attar,
    seed: 48,
    featured: true,
    folder: "film",
  },
  {
    slug: "designomics",
    title: "Designomics",
    line: "A weekly YouTube series about the business side of design.",
    kind: "Content · Storytelling",
    year: "2026 — now",
    role: "Host, writer & editor",
    tools: ["Remotion", "Figma"],
    tags: ["YouTube", "Writing", "Motion"],
    note: "new episode every week",
    shape: "screen",
    art: broadcast,
    seed: 56,
    featured: true,
    folder: "film",
  },
  {
    slug: "geometry",
    title: "Geometry explainers",
    line: "Short videos that make exam geometry easy to see.",
    kind: "Information design · Motion",
    year: "2026",
    role: "Designer & animator",
    tools: ["Remotion"],
    tags: ["Explainers", "Education"],
    note: "white sheet, modern type, one step at a time",
    shape: "sheet",
    art: "glacier",
    seed: 64,
    featured: false,
    folder: "film",
  },
  {
    slug: "claude-mods",
    title: "Claude Code mods",
    line: "Seven add-ons that change how I work with an AI assistant.",
    kind: "Interaction design · Tools",
    year: "2026",
    role: "Designer & builder",
    tools: ["TypeScript"],
    tags: ["AI", "Interaction", "Tools"],
    note: "small tools, big difference",
    shape: "sheet",
    art: "dusk",
    seed: 72,
    featured: false,
    folder: "tools",
  },
]

export const FEATURED = PROJECTS.filter((p) => p.featured)

export const getProject = (slug?: string) => PROJECTS.find((p) => p.slug === slug)

/** The groups the work is sorted into, in the order the menus show them. */
export type Category = Project["folder"]
export const CATEGORIES: { id: Category; label: string; short: string }[] = [
  { id: "games", label: "Games", short: "Games" },
  { id: "product", label: "Product & UX", short: "Product" },
  { id: "film", label: "Film & motion", short: "Film" },
  { id: "tools", label: "Tools", short: "Tools" },
]
export const inCategory = (c: Category | "all") => (c === "all" ? PROJECTS : PROJECTS.filter((p) => p.folder === c))
export const categoryOf = (c: Category) => CATEGORIES.find((x) => x.id === c)!
