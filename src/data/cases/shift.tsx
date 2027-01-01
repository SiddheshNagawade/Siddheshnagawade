import { motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"
import { EXPO } from "@/lib/motion"

const S = "/projects/shift"
const f = (n: string) => `${S}/${n}.webp`

/* ---- made for SHIFT: a drawing sheet, dimension lines, a results board ---- */

const MAROON = "#8E1B22"
const GOLD = "#C9A04A"

function Dim({ x1, y1, x2, y2, label, d = 0 }: { x1: number; y1: number; x2: number; y2: number; label: string; d?: number }) {
  return (
    <g>
      <motion.line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="currentColor"
        strokeWidth={0.25}
        markerStart="url(#arr)"
        markerEnd="url(#arr)"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: EXPO, delay: 1 + d }}
      />
      <motion.text
        x={(x1 + x2) / 2}
        y={(y1 + y2) / 2 - 1.2}
        textAnchor="middle"
        fontSize={2.2}
        fill="currentColor"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 + d }}
      >
        {label}
      </motion.text>
    </g>
  )
}

function Callout({ x, y, tx, ty, label, d = 0 }: { x: number; y: number; tx: number; ty: number; label: string; d?: number }) {
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 + d, duration: 0.6 }}>
      <circle cx={x} cy={y} r={0.9} fill={MAROON} />
      <polyline points={`${x},${y} ${tx},${ty} ${tx + (tx > x ? 10 : -10)},${ty}`} fill="none" stroke="currentColor" strokeWidth={0.2} />
      <text x={tx + (tx > x ? 0.8 : -0.8)} y={ty - 1} fontSize={2.1} textAnchor={tx > x ? "start" : "end"} fill="currentColor" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
        {label}
      </text>
    </motion.g>
  )
}

function ShiftHero() {
  return (
    <div className="relative bg-[#F7F8F4] text-[#15171A] ring-1 ring-[#15171A]/25">
      {/* sheet border + title block */}
      <div className="pointer-events-none absolute inset-[10px] border border-[#15171A]/40" />
      <img loading="lazy" decoding="async" src={f("final-bike-side")} alt="SHIFT carrier on a bicycle, side view, open" className="relative block w-full mix-blend-multiply" />
      <svg viewBox="0 0 100 62.5" className="absolute inset-0 h-full w-full">
        <defs>
          <marker id="arr" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="2.4" markerHeight="2.4" orient="auto-start-reverse">
            <path d="M0,0 L6,3 L0,6 z" fill="currentColor" />
          </marker>
        </defs>
        <Dim x1={60} y1={14.5} x2={83} y2={14.5} label="DECK · 4 PLATES × 3.3 cm SLIDE" />
        <Dim x1={88} y1={20} x2={88} y2={50} label="" d={0.2} />
        <Callout x={79} y={34} tx={86} ty={27} label="TREE LEG" d={0.1} />
        <Callout x={64} y={20} tx={54} ty={7} label="GOLD CLAMP" d={0.3} />
        <Callout x={72} y={22} tx={60} ty={55} label="2000 N DESIGN LOAD" d={0.5} />
      </svg>
      <div className="absolute bottom-[10px] right-[10px] grid grid-cols-[auto_auto] border-l border-t border-[#15171A]/40 bg-[#F7F8F4] text-[9px] leading-tight md:text-[10px]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
        {[
          ["PART", "SHIFT · REAR CARRIER"],
          ["MASS", "2136 g"],
          ["LOAD", "80 kg × 2.5"],
          ["MATL", "STEEL · 207 MPa"],
          ["STD", "ISO 11243:2023"],
        ].map(([a, b]) => (
          <div key={a} className="contents">
            <span className="border-b border-r border-[#15171A]/25 px-2 py-1 text-[#15171A]/55">{a}</span>
            <span className="border-b border-[#15171A]/25 px-2 py-1 font-[500]">{b}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Grid() {
  return (
    <div
      className="absolute inset-0"
      style={{
        backgroundImage:
          "linear-gradient(rgba(21,23,26,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(21,23,26,.06) 1px, transparent 1px), linear-gradient(rgba(21,23,26,.025) 1px, transparent 1px), linear-gradient(90deg, rgba(21,23,26,.025) 1px, transparent 1px)",
        backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
      }}
    />
  )
}

/** Flip between open and folded. */
function OpenHidden() {
  const [open, setOpen] = useState(true)
  return (
    <div className="w-full">
      <div className="relative overflow-hidden border border-[#15171A]/20 bg-[#F7F8F4]">
        <img loading="lazy" decoding="async" src={f("fold-09")} alt="SHIFT folded under the saddle" className="block w-full mix-blend-multiply" />
        <motion.img
          src={f("fold-01")}
          alt="SHIFT open as a seat"
          className="absolute inset-0 block h-full w-full mix-blend-multiply"
          animate={{ opacity: open ? 1 : 0 }}
          transition={{ duration: 0.45 }}
        />
      </div>
      <div className="mt-3 inline-flex border border-[#15171A]/30 text-[12px] uppercase" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
        {[
          ["Open", true],
          ["Folded", false],
        ].map(([l, v]) => (
          <button
            key={String(l)}
            type="button"
            onClick={() => setOpen(v as boolean)}
            onMouseEnter={() => setOpen(v as boolean)}
            className="px-4 py-2 transition-colors"
            style={{ background: open === v ? "#15171A" : "transparent", color: open === v ? "#EEF0EA" : "#15171A" }}
          >
            {l as string}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The five legs, drawn and weighed. */
function LegLineup() {
  const legs = [
    { v: "V1", n: "One rod", g: 92, src: f("sketch-1") },
    { v: "V2", n: "Knee post", g: 180, src: f("sketch-2") },
    { v: "V3", n: "Triangle", g: 239, src: f("sketch-3") },
    { v: "V4", n: "Curve", g: 318, src: f("sketch-4") },
    { v: "V5", n: "Tree", g: 434, src: f("sketch-5"), pick: true },
  ]
  return (
    <div className="grid w-full grid-cols-5 gap-2 md:gap-6" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
      {legs.map((l, i) => (
        <motion.div
          key={l.v}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EXPO, delay: i * 0.08 }}
          className={l.pick ? "relative" : "relative opacity-80"}
        >
          <div className={l.pick ? "border-2 p-2 md:p-4" : "border border-[#15171A]/20 p-2 md:p-4"} style={{ borderColor: l.pick ? MAROON : undefined }}>
            <img loading="lazy" decoding="async" src={l.src} alt={`Leg ${l.v}: ${l.n}`} className="mx-auto block h-[22vw] object-contain md:h-[16vw]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between text-[10px] md:text-[12px]">
            <span className="font-[500]">{l.v}</span>
            <span className="text-[#15171A]/55">{l.g} g</span>
          </div>
          <div className="mt-1 h-[3px] bg-[#15171A]/10">
            <motion.div className="h-full" style={{ background: l.pick ? MAROON : "#15171A" }} initial={{ width: 0 }} whileInView={{ width: `${(l.g / 434) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EXPO, delay: 0.3 + i * 0.08 }} />
          </div>
          <p className="mt-1 text-[10px] uppercase text-[#15171A]/60 md:text-[11px]">{l.n}</p>
          {l.pick ? <span className="absolute -top-3 right-2 bg-[#8E1B22] px-1.5 py-0.5 text-[9px] uppercase text-white">taken forward</span> : null}
        </motion.div>
      ))}
    </div>
  )
}

/** Three cross-sections, one push from the side. */
function Sections() {
  const rows = [
    { n: "Flat", down: "92 MPa · SF 2.3", side: "226 MPa · bends 14.1 mm · SF 0.9", fail: true },
    { n: "Flanged", down: "88 MPa · SF 2.4", side: "119 MPa · 0.80 mm · SF 1.7" },
    { n: "Filleted", down: "72 MPa · SF 2.9", side: "114 MPa · SF 1.8", pick: true },
  ]
  return (
    <div className="w-full border-t-2 border-[#15171A] " style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
      <div className="grid grid-cols-[1fr_1.4fr_2fr] gap-3 py-2 text-[10px] uppercase text-[#15171A]/50 md:text-[11px]">
        <span>Section</span>
        <span>Straight down</span>
        <span>From the side (+200 N)</span>
      </div>
      {rows.map((r, i) => (
        <motion.div
          key={r.n}
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EXPO, delay: i * 0.1 }}
          className="grid grid-cols-[1fr_1.4fr_2fr] gap-3 border-t border-[#15171A]/20 py-3 text-[12px] md:text-[14px]"
        >
          <span className="font-[500]" style={{ color: r.pick ? MAROON : undefined }}>
            {r.n} {r.pick ? "✓" : ""}
          </span>
          <span>{r.down}</span>
          <span style={{ color: r.fail ? "#C0281D" : undefined }}>{r.side}</span>
        </motion.div>
      ))}
    </div>
  )
}

/** Six studies against the target of 2.0. */
function Results() {
  const studies = [
    { n: "Static · seat load", sf: 2.164, note: "2000 N on the seat", src: f("study-static-sf") },
    { n: "Static · sideways", sf: 1.427, note: "400 N, about a 27° lean", src: f("study-sideways-sf"), fail: true },
    { n: "Static · braking", sf: 7.929, note: "400 N forward", src: f("study-braking") },
    { n: "Nonlinear static", sf: 2.352, note: "peak 105.5 vs 95.7 MPa linear", src: f("study-nonlinear") },
    { n: "Buckling", sf: 13.005, note: "load factor before the lower arm bows", src: f("study-buckling"), unit: "×" },
    { n: "Modal", sf: 294, note: "first real mode; pedalling < 20 Hz, roads < 100 Hz", src: f("study-modal"), unit: " Hz", hz: true },
  ]
  return (
    <div className="grid w-full gap-3 md:grid-cols-3" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
      {studies.map((s, i) => {
        const pass = s.hz ? true : s.sf >= 2
        const w = s.hz ? 100 : Math.min(100, (s.sf / 4) * 100)
        return (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: EXPO, delay: (i % 3) * 0.08 }}
            className="overflow-hidden bg-[#1C222B] text-[#E8EAE4]"
          >
            <img src={s.src} alt={`${s.n} result`} className="block aspect-[16/10] w-full object-contain opacity-90" loading="lazy" />
            <div className="p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] uppercase text-[#E8EAE4]/60">{s.n}</span>
                <span className={pass ? "text-[11px] text-[#7FD18B]" : "text-[11px] text-[#FF6B5E]"}>{pass ? "PASS" : "BELOW TARGET"}</span>
              </div>
              <div className="mt-2 text-[30px] font-[500] leading-none tracking-[-0.02em]">
                {s.hz ? "" : s.unit === "×" ? "" : "SF "}
                {s.sf}
                {s.unit ?? ""}
              </div>
              <div className="relative mt-3 h-[4px] bg-white/10">
                {!s.hz ? <span className="absolute -top-1 bottom-[-4px] w-px bg-white/60" style={{ left: "50%" }} /> : null}
                <motion.div className="h-full" style={{ background: pass ? GOLD : "#FF6B5E" }} initial={{ width: 0 }} whileInView={{ width: `${w}%` }} viewport={{ once: true }} transition={{ duration: 1.3, ease: EXPO, delay: 0.3 }} />
              </div>
              <p className="mt-2 text-[11px] text-[#E8EAE4]/55">{s.note}</p>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

export const shift: CaseStudy = {
  slug: "shift",
  intro:
    "A bike carrier that folds away under the seat and opens into a seat for a second rider. I designed it in Autodesk Fusion and used simulation to decide its shape. It passes five of its six tests. The sixth, leaning sideways, is the one to fix before I build it.",
  facts: [
    ["Course", "Computer-Aided Engineering, end term"],
    ["Design load", "80 kg rider × 2.5 for bumps = 2000 N"],
    ["Standard", "ISO 11243:2023, bicycle luggage carriers"],
  ],
  hero: { src: f("final-bike-side"), alt: "SHIFT on a bicycle" },
  heroNode: <ShiftHero />,
  backdrop: <Grid />,
  skin: {
    paper: "#EEF0EA",
    paper2: "#E2E5DD",
    ink: "#15171A",
    night: "#1C222B",
    accent: "#C9A04A",
    accentInk: "#15171A",
    muted: "#6B7068",
    display: "'Barlow Condensed', sans-serif",
    titleWeight: 600,
    titleTracking: "-0.01em",
    upper: true,
    second: "outline",
    motion: "wipe",
    radius: "2px",
  },
  chapters: [
    {
      id: "why",
      a: "Rack",
      b: "or no rack",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "Racks bolt on with tools and stay on, so riders pick between a clean bike and a useful one. On bike forums people ask for quick release racks and ones that “don't look nerdy”.",
            "SHIFT folds under the seat, opens without tools, and is designed to carry a person.",
          ],
        },
        { t: "custom", node: <OpenHidden /> },
        {
          t: "stats",
          items: [
            { v: "2000 N", l: "design load on the seat: 80 kg rider × 2.5 for bumps" },
            { v: "2136 g", l: "whole carrier" },
            { v: "37 : 1", l: "load carried to its own weight" },
          ],
        },
      ],
    },
    {
      id: "fold",
      a: "Will it",
      b: "fold?",
      blocks: [
        {
          t: "text",
          body: [
            "First I checked that it could fold at all. The first block hit the seat stay at 28° and 46°. Two **slots** let the arms pass the frame, and nothing touched across the full sweep after that. Scroll to fold it.",
          ],
        },
        { t: "row", frame: "plain", items: [{ src: f("fold-collision-1"), alt: "Fold collision before slots", caption: "Before slots: collision" }, { src: f("fold-collision-2"), alt: "Fold clear after slots", caption: "After slots: clear" }] },
        {
          t: "scrub",
          frames: ["01", "02", "03", "04", "05", "06", "07", "08", "09"].map((n) => f(`fold-${n}`)),
          alt: "The final carrier folding from open to tucked in",
          labels: ["In use", "In use", "Unclip the arms", "Unclip the arms", "Fold it down", "Fold it down", "Fold it down", "Tucked in", "Almost hidden"],
        },
      ],
    },
    {
      id: "legs",
      a: "Five",
      b: "legs",
      blocks: [
        {
          t: "text",
          body: [
            "I sketched five legs and loaded each with the same 2000 N. The single rod turned red. The tree stayed blue almost everywhere.",
            "Still, the lowest safety factor was about **0.35 for every leg**. The weak spot was the seat's long inner arms, so I went back to the seat.",
          ],
        },
        { t: "custom", node: <LegLineup /> , bleed: true },
      ],
    },
    {
      id: "tree",
      a: "Why a",
      b: "tree",
      blocks: [
        {
          t: "text",
          body: [
            "The tree shape follows the path the force takes. In a plain 13.7 kg block, 72% of the steel carried under 2 MPa while the peak was 42 MPa. Steel yields at 207, so most of that block did nothing.",
            "Shape optimisation kept a band from the foot to the seat: **13.6 kg down to 6.67 kg**. That block was only for finding the shape. The real carrier is thin plate and weighs about 2.1 kg. Scroll to watch the rest fall away.",
          ],
        },
        {
          t: "scrub",
          frames: ["1", "2", "3", "4", "5"].map((n) => f(`shapeopt-${n}`)),
          alt: "Shape optimisation: material being removed until a tree remains",
          labels: ["Stress in the solid block", "Iteration 4", "Iteration 10", "Iteration 25", "Final: a tree"],
        },
        { t: "row", frame: "night", items: [{ src: f("shapeopt-6"), alt: "Shape optimisation result, oblique" }, { src: f("shapeopt-7"), alt: "Shape optimisation result, top" }], caption: "What Fusion kept, turned into struts and then plates" },
      ],
    },
    {
      id: "sections",
      a: "Push it",
      b: "sideways",
      blocks: [
        {
          t: "text",
          body: [
            "Next was the cross section. I tested a 60 × 5 mm leg, 240 mm long, with 1000 N down and 200 N from the side. All three held straight down. **From the side, the flat plate bent past yield.**",
            "Turning the edges up made it about **18× stiffer for 33% more steel**. I kept the filleted one.",
          ],
        },
        { t: "custom", node: <Sections /> },
        { t: "row", frame: "night", items: [{ src: f("section-3"), alt: "Flat section", caption: "Flat" }, { src: f("section-2"), alt: "Flanged section", caption: "Flanged: edges turned up" }, { src: f("section-1"), alt: "Filleted section", caption: "Filleted: corners rounded too" }] },
      ],
    },
    {
      id: "details",
      a: "Joints",
      b: "& decks",
      blocks: [
        {
          t: "text",
          body: [
            "If opening it takes effort, people won't bother, so every joint works by hand. The **gold clamp** is bolted on once. After that, no tools.",
            "I tried four decks and chose **four plates that each slide 3.3 cm**, so the seat is wide when open and slim when folded.",
          ],
        },
        { t: "row", frame: "plain", items: [{ src: f("clamp-closeup"), alt: "Gold clamp close-up", caption: "Gold clamp" }, { src: f("deck-closeup"), alt: "Deck close-up", caption: "Sliding deck" }, { src: f("carrier-closeup-bike"), alt: "Carrier on the bike close-up", caption: "On the bike" }] },
      ],
    },
    {
      id: "test",
      a: "Does it",
      b: "hold?",
      blocks: [
        {
          t: "text",
          body: [
            "I ran six studies in Fusion on steel that yields at 207 MPa. I aimed for a **safety factor of 2.0** because my loads are estimates.",
          ],
        },
        { t: "custom", node: <Results /> , bleed: true },
        {
          t: "text",
          body: [
            "**It fails one.** Leaning about 27° sideways, the safety factor drops to 1.427, below my target. The bracket edge needs more steel. A thermal study also showed 792 MPa, but only because the fixed supports stop the steel from expanding, which doesn't happen on a real ride.",
          ],
        },
        { t: "img", src: f("study-sideways-verdict"), alt: "Fusion result: not strong enough, minimum safety factor 1.427", size: "small", shift: 34 },
      ],
    },
    {
      id: "make",
      a: "How it",
      b: "gets made",
      blocks: [
        {
          t: "pairs",
          heads: ["Part", "Planned material and process"],
          items: [
            ["Legs and seat arms", "Mild steel plate, laser cut to the tree shape, edges bent up on a press brake for stiffness"],
            ["Deck", "Four plates with a 3.3 cm slide"],
            ["Clamp to the frame", "Bolted on once. After that it opens and folds without tools"],
            ["Design load", "2000 N on the seat: 80 kg rider × 2.5 for bumps"],
            ["Target", "Safety factor 2.0 on steel that yields at 207 MPa"],
          ],
        },
        {
          t: "text",
          body: ["What failed in testing: the flat plate leg bent 14.1 mm from the side, so the edges were turned up. The final design still fails the 27° sideways lean at a safety factor of 1.427, so the bracket edge needs more steel before a prototype is built."],
        },
      ],
    },
    {
      id: "end",
      a: "What I'd",
      b: "do next",
      blocks: [
        {
          t: "list",
          items: [
            "Add steel at the bracket edge and test sideways again until it clears 2.0.",
            "Build one in bent steel to try the clamp and the fold by hand.",
            "Measure real loads with a rider.",
            "Ask riders whether a carrier that hides would change how often they use one.",
          ],
        },
        { t: "img", src: f("final-bike-rear-low"), alt: "SHIFT final render, low rear view", size: "wide", shift: 8 },
        { t: "quote", text: "Hides when you don't need it. Holds a rider when you do." },
      ],
    },
  ],
  credits: "Solo project by Siddhesh Nagawade, made in Autodesk Fusion",
}
