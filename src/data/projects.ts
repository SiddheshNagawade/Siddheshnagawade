import type { ArtPreset, ArtRecipe } from "@/components/ui/glass-folder-cards"
import { P } from "@/theme"

/**
 * Everything the site says about you lives in this file and in site.ts.
 * Change the words here; the pages pick them up.
 * Lines marked "EDIT" are guesses or placeholders.
 */

export type Shape = "landscape" | "devices" | "reel" | "film" | "screen" | "sheet" | "image"

export type Project = {
  slug: string
  title: string
  /** The line people read first, written for this project alone: says enough to understand it, leaves enough to want to look. Shown bigger than the name. */
  hook: string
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
  /** internal score out of 100: higher shows first, everywhere */
  rank: number
  featured: boolean
  /** Its main group. */
  folder: "product" | "digital" | "games"
  /** Other groups it also shows up in (e.g. a game's interface under UI/UX). */
  also?: ("product" | "digital" | "games")[]
  /** A real picture for cards and thumbnails (public path). */
  cover?: string
  /** Background behind the cover, in the project's own colour. */
  tint?: string
  /** "full": a long case study. "short": one page. */
  depth?: "full" | "short"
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

const LIST: Project[] = [
  {
    slug: "align",
    rank: 84,
    title: "Align",
    hook: "Getting a student and a technician in the same room at the same time",
    line: "One service, three apps: for students, for technicians (Hindi first) and for supervisors.",
    kind: "UX research · Service & app design",
    year: "2026",
    role: "UX research & design, in a team of two",
    tools: ["Figma", "Vercel"],
    tags: ["36 interviews", "3 working apps", "Bilingual UI"],
    note: "one system, three very different people",
    shape: "image",
    cover: "/projects/align/cover.webp",
    tint: "#00224E",
    art: mint,
    seed: 21,
    featured: true,
    folder: "digital",
    depth: "full",
  },
  {
    slug: "shift",
    rank: 95,
    title: "SHIFT",
    hook: "A bike carrier for the days you ride alone and the days you don't",
    line: "A bike carrier that hides under the seat and opens into a place to sit.",
    kind: "Product design · Simulation",
    year: "2026",
    role: "Solo: design, CAD & simulation",
    tools: ["Autodesk Fusion", "Shape optimisation", "FEA"],
    tags: ["Mechanism", "Simulation-led form", "Steel"],
    note: "hides when you don't need it",
    shape: "image",
    cover: "/projects/shift/cover.webp",
    tint: "#EEF0EA",
    art: mint,
    seed: 11,
    featured: true,
    folder: "product",
    depth: "full",
  },
  {
    slug: "crinspire",
    rank: 92,
    title: "CrInspire",
    hook: "A UCEED mock test platform that behaves exactly like the real exam",
    line: "A web app that puts 11 past UCEED papers into a copy of the real computer test screen, clock included.",
    kind: "Product design · Web app",
    year: "2026",
    role: "Solo: from idea to live product",
    tools: ["Supabase", "Vercel", "GitHub"],
    tags: ["35 sign ups", "821 questions", "Exam edge cases"],
    note: "an attempt you can't lose",
    shape: "image",
    cover: "/projects/crinspire/cover.webp",
    tint: "#EEF2E2",
    art: mint,
    seed: 33,
    featured: true,
    folder: "digital",
    depth: "full",
  },
  {
    slug: "line-accurate",
    rank: 86,
    title: "Line Accurate",
    hook: "Engineering drawing without the redo: a drafting board for first years",
    line: "A browser drafting board for first-year Engineering Drawing, with a real millimetre grid, snap and live lengths.",
    kind: "Product design · Web app",
    year: "2025 to 2026",
    role: "Solo: from idea to live product",
    tools: ["Vercel", "GitHub"],
    tags: ["1 mm grid", "A4 sheets", "PNG, SVG, PDF export"],
    note: "the sheet measures for you",
    shape: "image",
    cover: "/projects/line-accurate/cover.webp",
    tint: "#16121c",
    art: neon,
    seed: 37,
    featured: true,
    folder: "digital",
    depth: "full",
  },
  {
    slug: "vault-run",
    rank: 90,
    title: "Vault Run",
    hook: "A clockwork maze where gravity is the timer and memory is the map",
    line: "A maze toy that hides its own maze. A clockwork door slides down and you steer from memory.",
    kind: "Toy · Mechanism",
    year: "2026",
    role: "Design, CAD & simulation, in a team of two",
    tools: ["Fusion 360", "Laser cutting", "3D printing"],
    tags: ["Mechanism", "Toy", "CAD"],
    note: "no batteries, just a pendulum",
    shape: "image",
    cover: "/projects/vault-run/cover.webp",
    tint: "#6EC6EE",
    art: savanna,
    seed: 57,
    featured: true,
    folder: "product",
    depth: "full",
  },
  {
    slug: "eye-tracking",
    rank: 78,
    title: "Judging the Book by Its Cover",
    hook: "Where thirteen pairs of eyes went first on a book cover",
    line: "An eye-tracking study of what people look at first on a book cover, and whether it changes what they pick.",
    kind: "UX research · Eye tracking",
    year: "2026",
    role: "Study design, testing & analysis, in a team of two",
    tools: ["Tobii Pro Nano", "Tobii Pro Lab"],
    tags: ["Research", "Attention", "Experiment"],
    note: "where the eyes go first",
    shape: "image",
    cover: "/projects/eye-tracking/cover.webp",
    tint: "#F1E7D8",
    art: attar,
    seed: 31,
    featured: false,
    folder: "digital",
    depth: "full",
  },
  {
    slug: "sabji-mandi",
    rank: 82,
    title: "Sabji Mandi",
    hook: "A vegetable stall that folds into a box, after mapping a mandi's jams",
    line: "A vegetable stall for the Roorkee mandi whose three crate levels slide out and fold back into one box.",
    kind: "Product · Field research",
    year: "2026",
    role: "Field research, crowd simulator & stall CAD, in a team of two",
    tools: ["Fusion 360", "Field research"],
    tags: ["User research", "Simulation", "Mechanism"],
    note: "the jam starts at the stall front",
    shape: "image",
    cover: "/projects/sabji-mandi/cover.webp",
    tint: "#EEF0E8",
    art: savanna,
    seed: 52,
    featured: false,
    folder: "product",
    depth: "full",
  },
  {
    slug: "umbrella",
    rank: 76,
    title: "Wet Umbrellas",
    hook: "Somewhere to put an umbrella that never gets the chance to dry",
    line: "Where does a dripping umbrella go when you walk indoors? A cover that clips on and folds flat.",
    kind: "Product design · Research to prototype",
    year: "2025",
    role: "Research, concepts & prototype, in a team of two",
    tools: ["Surveys", "5 whys", "3D printing"],
    tags: ["User research", "Concept scoring", "Prototype"],
    note: "it rains, and then you walk inside",
    shape: "image",
    cover: "/projects/umbrella/cover.webp",
    tint: "#14112B",
    art: neon,
    seed: 27,
    featured: false,
    folder: "product",
    depth: "full",
  },
  {
    slug: "wildroam",
    rank: 70,
    title: "WildRoam",
    hook: "A wild world that is still deciding what to make of you",
    line: "An open world where every animal learns what people are from what you do.",
    kind: "Game design · World building",
    year: "2026 to now",
    role: "Solo: game design & build",
    tools: ["Godot", "Figma"], // EDIT: add the rest
    tags: ["Game design", "3D worlds", "Systems", "Game UI"],
    note: "118 written design turns",
    shape: "image",
    cover: "/projects/wildroam/cover.webp",
    tint: "#2C3A17",
    art: savanna,
    seed: 7,
    featured: false,
    folder: "games",
    also: ["digital"],
    depth: "full",
  },
  {
    slug: "kireedam",
    rank: 72,
    title: "Kireedam",
    hook: "Folding a home for a fruit that bruises at a touch",
    line: "One sheet of paper, no glue, carrying a single mangosteen: a folded cradle in a printed cylinder.",
    kind: "Packaging · Brand",
    year: "2026",
    role: "Solo: structure, brand & prototype",
    tools: ["Illustrator", "Paper prototyping"],
    tags: ["Packaging", "Brand", "Fragile goods"],
    note: "the rind hardens where it's struck",
    shape: "image",
    cover: "/projects/kireedam/cover.webp",
    tint: "#5A1428",
    art: attar,
    seed: 35,
    featured: false,
    folder: "product",
    depth: "full",
  },
  {
    slug: "campus-dog",
    rank: 66,
    title: "Campus Dog",
    hook: "The mess hall's leftovers, and the dogs who were waiting for them",
    line: "Mess-hall leftovers become meals for campus dogs: a carrier for the bike and a website for the people.",
    kind: "Product + service · Web",
    year: "2025",
    role: "Research, product & web design, in a team of two",
    tools: ["Figma", "Interviews"],
    tags: ["Service design", "Product", "Website"],
    note: "521 kg of food, every day",
    shape: "image",
    cover: "/projects/campus-dog/cover.webp",
    tint: "#F4EBDD",
    art: savanna,
    seed: 55,
    featured: false,
    folder: "digital",
    depth: "full",
  },
  {
    slug: "flexi-rack",
    rank: 62,
    title: "Flexi-Rack",
    hook: "A plate rack for people who live in one room",
    line: "A plate rack that folds flat against the wall and fits a quarter plate or a thali.",
    kind: "Manufacturing · Furniture",
    year: "2026",
    role: "Solo: design & build",
    tools: ["Wood", "Workshop", "Slots & pins"],
    tags: ["Mechanism", "Making", "Kitchen"],
    note: "compact when empty, sturdy when loaded",
    shape: "image",
    cover: "/projects/flexi-rack/cover.webp",
    tint: "#EFE7DA",
    art: neon,
    seed: 45,
    featured: false,
    folder: "product",
    depth: "short",
  },
  {
    slug: "triad",
    rank: 58,
    title: "Triad",
    hook: "Bringing three kinds of massager into one calm form",
    line: "One massage gun that folds into three shapes, carved and cast by hand.",
    kind: "Form study · Model making",
    year: "2026",
    role: "Solo: form & model",
    tools: ["Thermocol", "Plaster of Paris", "Sketching"],
    tags: ["Form", "Hierarchy", "Hand-made"],
    note: "one object replaces three",
    shape: "image",
    cover: "/projects/triad/cover.webp",
    tint: "#E9E6E0",
    art: "glacier",
    seed: 41,
    featured: false,
    folder: "product",
    depth: "full",
  },
  {
    slug: "bastet-lamp",
    rank: 55,
    title: "Bastet",
    hook: "A lamp that began with a cat goddess and kept surprising us",
    line: "A table lamp drawn from Ancient Egypt: the cat goddess, her necklace, and a bird of light.",
    kind: "Lighting · Craft",
    year: "2025",
    role: "Design & making, in a team of two",
    tools: ["Thermocol", "Papier mâché", "Clap switch"],
    tags: ["Lighting", "Culture", "Making"],
    note: "light through hieroglyphs",
    shape: "image",
    cover: "/projects/bastet-lamp/cover.webp",
    tint: "#120E08",
    art: attar,
    seed: 51,
    featured: false,
    folder: "product",
    depth: "full",
  },
]

/** strongest first, so filtered views stay ranked too */
export const PROJECTS: Project[] = [...LIST].sort((a, b) => b.rank - a.rank)

export const FEATURED = PROJECTS.filter((p) => p.featured)

export const getProject = (slug?: string) => PROJECTS.find((p) => p.slug === slug)

/** The groups the work is sorted into, in the order the menus show them. */
export type Category = Project["folder"]
export const CATEGORIES: { id: Category; label: string; short: string; what: string }[] = [
  { id: "product", label: "Product design", short: "Product", what: "Things you can hold: a bike seat, a lamp, a plate rack, fruit packaging." },
  { id: "digital", label: "UI / UX", short: "UI/UX", what: "Apps, websites and research into how people really behave." },
  { id: "games", label: "Game design", short: "Games", what: "An open world game I am building, with its menus and systems." },
]
export const inCategory = (c: Category | "all") =>
  c === "all" ? PROJECTS : PROJECTS.filter((p) => p.folder === c || p.also?.includes(c))
export const categoryOf = (c: Category) => CATEGORIES.find((x) => x.id === c)!

/**
 * The projects before and after this one, staying with the same kind of work:
 * someone looking at a bike carrier gets another thing they can hold, not an app.
 * A kind with a single project carries on with the strongest of the rest.
 */
export const neighbours = (p: Project) => {
  const same = PROJECTS.filter((x) => x.folder === p.folder)
  const list = same.length > 1 ? same : PROJECTS
  const i = list.indexOf(p)
  return { next: list[(i + 1) % list.length], prev: list[(i - 1 + list.length) % list.length] }
}

/** The one picture that stands for each kind of work in a sentence: picked for its colour, so it still reads when tiny. */
export const DOOR_PIC: Record<Category, string> = { product: "kireedam", digital: "align", games: "wildroam" }
