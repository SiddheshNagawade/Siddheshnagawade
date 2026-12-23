import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/line-accurate"
const im = (n: string) => `${F}/${n}.webp`
const LILAC = "#cc8bed"

/* The app's own wordmark font. Syncopate is very wide, so it is set smaller
   (size-adjust) to keep long words like ACCURATE inside a phone screen. */
const FONT = `
@font-face{font-family:"LA Syncopate";src:url(${F}/fonts/syncopate-latin-700-normal.woff2) format("woff2");font-weight:500 900;font-display:block;size-adjust:60%}
@font-face{font-family:"LA Syncopate";src:url(${F}/fonts/syncopate-latin-400-normal.woff2) format("woff2");font-weight:100 499;font-display:block;size-adjust:60%}
`

/* ---- spots on the real screenshots ----------------------------------------------- */

type Spot = { x: number; y: number; k: string; d: string; warn?: boolean }

// drawing-close.webp (1160 x 797), a crop of the finished drawing
const DRAWING: Spot[] = [
  { x: 38.8, y: 51.2, k: "Lengths in mm", d: "Every line gets its length written along it, turned to match the line. The XY line is 180.0 mm on the sheet." },
  { x: 65.4, y: 60.7, k: "Projectors", d: "Ends snap to whole millimetres, so both projectors come out at exactly 69.0 mm." },
  { x: 27, y: 70.3, k: "Angle", d: "Three clicks: start, corner, end. The arc and the degrees sit on the drawing." },
  { x: 87, y: 13, k: "1 mm grid", d: "Small squares are 1 mm and big ones 10 mm, on a real A4 sheet of 210 by 297 mm." },
  { x: 23.3, y: 31.2, k: "Labels", d: "a, a′, b, b′, X and Y are typed with the Text tool, like the lettering on a hand drawn sheet." },
]

// editor-line-selected.webp (16:10)
const ISSUES: Spot[] = [
  { x: 7, y: 54.7, k: "White ink", d: "New lines are white by default, left over from an older dark canvas. On a white sheet your first line is invisible until you change its colour.", warn: true },
  { x: 14.5, y: 98, k: "10 mm here", d: "The status bar says 10 mm.", warn: true },
  { x: 88.3, y: 39.5, k: "1 mm here", d: "The panel says 1 mm. Both are true (10 mm squares, 1 mm snap), but a student reads them as a contradiction.", warn: true },
  { x: 70.8, y: 98, k: "Never saved", d: "Drawings are not saved on their own, so the bar can only ever say Unsaved. Saving is a manual JSON download for now.", warn: true },
]

function Spots({ src, alt, spots, caption, ratio }: { src: string; alt: string; spots: Spot[]; caption: string; ratio: string }) {
  const [on, setOn] = useState(0)
  const s = spots[on]
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] md:gap-10">
      <div className="relative overflow-hidden rounded-[10px] shadow-[0_20px_40px_-18px_rgba(0,0,0,.4)]" style={{ aspectRatio: ratio }}>
        <img loading="lazy" decoding="async" src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
        {spots.map((p, i) => (
          <button
            key={p.k}
            type="button"
            onClick={() => setOn(i)}
            onMouseEnter={() => setOn(i)}
            aria-label={p.k}
            className="absolute -translate-x-1/2 -translate-y-1/2 p-2"
            style={{ left: `${p.x}%`, top: `${Math.min(p.y, 96.5)}%` }}
          >
            <motion.span
              className="block h-4 w-4 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(0,0,0,.35)] md:h-5 md:w-5"
              style={{ background: p.warn ? "#f59e0b" : LILAC }}
              animate={{ scale: on === i ? 1.4 : 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
            />
          </button>
        ))}
      </div>
      <div>
        <div className="mb-4 flex flex-wrap gap-2">
          {spots.map((p, i) => (
            <button
              key={p.k}
              type="button"
              onClick={() => setOn(i)}
              className="rounded-full border px-3 py-1 text-[13px]"
              style={on === i ? { background: p.warn ? "#f59e0b" : LILAC, borderColor: "transparent", color: "#16121c" } : { borderColor: "currentColor", opacity: 0.6 }}
            >
              {p.k}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={s.k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[17px] leading-relaxed md:text-[19px]">
            {s.d}
          </motion.p>
        </AnimatePresence>
        <p className="mt-4 text-[13px] opacity-60">{caption}</p>
      </div>
    </div>
  )
}

/* ---- the real tool rail, one button at a time ------------------------------------ */

// icon centres in rail.webp (88 x 745), a crop of the editor's left rail
const RAIL = [
  { y: 5.8, k: "All Tools", d: "Opens all 7 tools. Tick a tool to keep it on the rail, untick it to hide it." },
  { y: 17.2, k: "Undo", d: "Undoes any add or delete. Cmd+Z, or a two finger tap on an iPad." },
  { y: 26.4, k: "Redo", d: "Cmd+Shift+Z, or a three finger tap on an iPad." },
  { y: 36.1, k: "Pencil Mode", d: "Only a stylus draws. Fingers pan, so a palm resting on an iPad leaves no stray marks." },
  { y: 47.7, k: "Select", d: "Click a shape or drag a box around several. Delete removes them.", def: true },
  { y: 56.9, k: "Line", d: "Shows the length while you drag, then writes it along the line.", def: true },
  { y: 66.2, k: "Angle", d: "Three clicks: start, corner, end. Ticked on in All Tools for this drawing." },
  { y: 75.4, k: "Freehand", d: "Free lines, like a pencil without a ruler.", def: true },
  { y: 84.7, k: "Text", d: "For labels like a, a′, X and Y. Also ticked on for this drawing." },
  { y: 94.1, k: "Eraser", d: "Drag across a shape to delete it.", def: true },
]

function Rail() {
  const [on, setOn] = useState(5)
  const r = RAIL[on]
  return (
    <div className="grid w-full items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14">
      <div className="flex h-[440px] justify-center md:h-[540px] md:justify-end">
        <div
          className="relative h-full cursor-pointer overflow-hidden rounded-[12px] shadow-[0_20px_40px_-18px_rgba(0,0,0,.45)]"
          style={{ aspectRatio: "88 / 745" }}
          onClick={(e) => {
            const b = e.currentTarget.getBoundingClientRect()
            const y = ((e.clientY - b.top) / b.height) * 100
            let best = 0
            RAIL.forEach((t, i) => Math.abs(t.y - y) < Math.abs(RAIL[best].y - y) && (best = i))
            setOn(best)
          }}
        >
          <img loading="lazy" decoding="async" src={im("rail")} alt="The tool rail of Line Accurate" className="absolute inset-0 h-full w-full" />
          <motion.span
            className="pointer-events-none absolute left-[6%] h-[7.6%] w-[88%] -translate-y-1/2 rounded-[10px] border-2"
            style={{ borderColor: LILAC, boxShadow: "0 0 0 4px rgba(204,139,237,.35)" }}
            animate={{ top: `${r.y}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
          />
        </div>
        <div className="relative h-full w-[170px]">
          {RAIL.map((t, i) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setOn(i)}
              onMouseEnter={() => setOn(i)}
              className="absolute left-0 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap py-1 pl-2 text-left text-[14px] transition-opacity"
              style={{ top: `${t.y}%`, opacity: on === i ? 1 : 0.55, fontWeight: on === i ? 650 : 400 }}
            >
              <span className="h-px w-4 bg-current opacity-40" />
              {t.k}
              {t.def ? <span className="h-1.5 w-1.5 rounded-full" style={{ background: LILAC }} /> : null}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-[13px] uppercase tracking-[0.1em] opacity-60">The tool rail</p>
        <AnimatePresence mode="wait">
          <motion.div key={r.k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="mt-3 text-[26px] font-[650] leading-tight tracking-[-0.02em]">{r.k}</p>
            <p className="mt-2 max-w-[38ch] text-[17px] leading-relaxed md:text-[19px]">{r.d}</p>
          </motion.div>
        </AnimatePresence>
        <p className="mt-6 flex max-w-[40ch] items-start gap-2 text-[14px] leading-snug opacity-70">
          <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: LILAC }} />
          On the rail by default. The other 3 tools wait in All Tools, so a new student sees 4 tools, not 7.
        </p>
      </div>
    </div>
  )
}

/* ---- the case -------------------------------------------------------------------- */

export const lineAccurate: CaseStudy = {
  slug: "line-accurate",
  intro:
    "Engineering Drawing in first year is done by hand with sheets, set squares and a drafter. One wrong line means starting again. Line Accurate is a drafting board in the browser where every line is measured in real millimetres.",
  facts: [
    ["Made", "Aug 2025 to Apr 2026"],
    ["Live", "lineaccurate.vercel.app"],
    ["Award", "1st place, Design Track, Syntax Error 2025, IIT Roorkee"],
  ],
  hero: { src: im("editor-drawing-finished"), alt: "A projection of a line drawn in Line Accurate, every line labelled in mm" },
  backdrop: <style>{FONT}</style>,
  skin: {
    paper: "#f5f5f5",
    paper2: "#ebe8ef",
    ink: "#16121c",
    night: "#16121c",
    accent: LILAC,
    accentInk: "#16121c",
    display: "'LA Syncopate', 'Syncopate', sans-serif",
    titleWeight: 700,
    titleTracking: "0.02em",
    upper: true,
    second: "outline",
    motion: "rise",
    radius: "10px",
  },
  chapters: [
    {
      id: "why",
      a: "Paper",
      b: "problem",
      blocks: [
        {
          t: "text",
          lead: true,
          body: ["Engineering Drawing is taught on paper. Projections are drawn with set squares and a drafter, and one mistake can cost the whole sheet."],
        },
        {
          t: "text",
          body: [
            "CAD tools like AutoCAD and Fusion 360 make redoing easy. But they are built for 3D and full of features a first year student does not need yet.",
            "I wanted something in between: a plain A4 sheet that measures every line for you.",
          ],
        },
        { t: "img", src: im("landing-hero"), alt: "Line Accurate landing page with the headline Engineering Precision, Effortlessly Accurate", caption: "The landing page: for students and engineers, without the CAD overload" },
        {
          t: "steps",
          items: [
            { k: "The sheet", d: "A4 sheets that stay centred, a 1 mm grid with 1 mm snap, and undo always at the top." },
            { k: "The tools", d: "Line, angle and text first, with every length and angle shown in real units." },
            { k: "Around it", d: "A landing page, sign in, a project dashboard, pages, layers, export and iPad gestures. Live on Vercel." },
          ],
        },
      ],
    },
    {
      id: "draw",
      a: "One",
      b: "drawing",
      blocks: [
        { t: "text", body: ["A projection of a line, drawn from a blank sheet. Scroll to watch it build up."] },
        {
          t: "scrub",
          frames: Array.from({ length: 12 }, (_, i) => `${F}/frames/draw-f${String(i + 1).padStart(2, "0")}.webp`),
          alt: "A projection drawing built up line by line on the mm grid",
          labels: [
            "Blank A4 sheet",
            "Line tool on",
            "XY line, 103 mm so far",
            "XY line, 180 mm",
            "Two projectors",
            "Front view, 49.5 mm so far",
            "Front view a′b′",
            "Top view ab",
            "Angle tool, 3 clicks",
            "Angle set",
            "Labels typed",
            "Finished drawing",
          ],
        },
      ],
    },
    {
      id: "mm",
      a: "Millimetres,",
      b: "not pixels",
      blocks: [
        {
          t: "text",
          body: [
            "A screen measures in pixels. A student's textbook measures in millimetres, so a pixel grid means nothing to them.",
            "So the A4 sheet has 1 mm small squares and 10 mm big squares, with snap fixed to 1 mm. A 50 mm line in a textbook question is now a 50 mm line on screen.",
          ],
        },
        { t: "custom", node: <Spots src={im("drawing-close")} ratio="1160 / 797" alt="Close up of the finished projection drawing" spots={DRAWING} caption="Tap a dot. Screenshot of the live app." />, bleed: true },
        {
          t: "row",
          items: [
            { src: im("editor-drawing-mid-line-close"), alt: "A line being drawn with a live length badge", caption: "While you drag, a badge reads the length: 49.50 mm" },
            { src: im("editor-angle-mid-close"), alt: "The angle tool halfway, with a hint for its 3 clicks", caption: "The angle tool shows a hint for its 3 clicks" },
          ],
        },
      ],
    },
    {
      id: "sheet",
      a: "A sheet,",
      b: "not a void",
      blocks: [
        {
          t: "text",
          body: [
            "An endless canvas lets the page drift into empty space or shrink to a dot. That feels like CAD, not like a drawing board.",
            "So the sheet stays centred, with a minimum zoom and pan that stops at the edges. New pages come from one button under the last page. You can't start a line off the sheet.",
          ],
        },
        { t: "img", src: im("sheet"), alt: "A blank A4 sheet with its mm grid, centred on a grey board", size: "wide" },
      ],
    },
    {
      id: "tools",
      a: "Fewer",
      b: "tools",
      blocks: [
        {
          t: "text",
          lead: true,
          body: ["CAD apps show every tool at once. Here the rail starts with 4, and the rest are one click away. Tap through the real rail."],
        },
        { t: "custom", node: <Rail />, bleed: true },
        {
          t: "text",
          body: [
            "Work is split into layers and pages, like construction lines and final lines on a real sheet. There are 3 layers to start: Layer 1, Dimensions and Construction.",
            "Export gives PNG, SVG or PDF to hand in, and a JSON file to keep working later.",
          ],
        },
        {
          t: "strip",
          items: [
            { src: im("editor-all-tools"), alt: "All Tools menu", caption: "All Tools: tick what stays on the rail" },
            { src: im("editor-layers"), alt: "Layers panel", caption: "3 default layers, each with show and lock" },
            { src: im("editor-pages"), alt: "Pages panel", caption: "Pages with thumbnails, stars and search" },
            { src: im("dashboard"), alt: "Project dashboard", caption: "Projects live on a dashboard" },
          ],
        },
      ],
    },
    {
      id: "grew",
      a: "Four",
      b: "versions",
      blocks: [
        {
          t: "steps",
          items: [
            { k: "August 2025", d: "Two buttons, line and circle, on a plain grid. The first try at the idea." },
            { k: "October 2025", d: "A4 sheets, real millimetres, six tools, layers and pages." },
            { k: "March 2026", d: "Online for anyone, with a landing page, a login and a dashboard for projects." },
            { k: "April 2026", d: "Reworked for iPad and phone. A decorative dot grid on the landing page went, because it slowed the page down." },
          ],
        },
      ],
    },
    {
      id: "judgement",
      a: "What I",
      b: "decided",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "I designed the board: the sheet, the tools, and how each line behaves under your cursor. AI wrote the code. Its first version worked like any drawing app, so I kept refining it until it felt like a drawing board.",
          ],
        },
        {
          t: "pairs",
          heads: ["First version from AI", "My decision, and why"],
          items: [
            ["Grid squares that didn't match real lengths", "Small square 1 mm, big square 10 mm, like graph paper"],
            ["Lines that started away from the cursor", "Every tool draws exactly at its tip, and the cursor changes with the tool"],
            ["Deleting any page removed the last one", "It removes the page you picked, and thumbnails show which one that is"],
            ["A setting for the sheet's background colour", "Removed. A drawing sheet has no use for it"],
          ],
        },
      ],
    },
    {
      id: "next",
      a: "What I'd",
      b: "fix next",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "Going back to it for this page, I found problems I would fix before adding anything new.",
            "After those, the next tool is a compass. It is core to Engineering Drawing and the app does not have one yet.",
          ],
        },
        { t: "custom", node: <Spots src={im("editor-line-selected")} ratio="16 / 10" alt="Line settings showing white as the default colour" spots={ISSUES} caption="Tap a dot. Problems in my own build." />, bleed: true },
        {
          t: "text",
          body: [
            "An angle first shows both readings, 6.7° and 353.3°, until you click the one you mean.",
            "Shortcut letters like L and E show in the menu, but pressing them does nothing yet. On a 390 px phone the Properties panel opens over the whole canvas.",
          ],
        },
        {
          t: "row",
          items: [
            { src: im("mobile-editor"), alt: "Phone editor with the panel covering the canvas", caption: "On a phone the panel opens on top" },
            { src: im("mobile-editor-canvas"), alt: "Phone editor with the panel closed", caption: "Closed, the sheet is usable" },
          ],
        },
        { t: "links", items: [{ label: "Try Line Accurate", href: "https://lineaccurate.vercel.app", note: "Live in the browser" }] },
      ],
    },
  ],
  credits: "Solo project, August 2025 to April 2026.",
}
