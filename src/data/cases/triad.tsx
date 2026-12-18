import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/triad"
const SKY = "#5DA9E9"
const GOLD = "#C8A24B"
const SANS = "'Inter Tight Variable', sans-serif"

/* ---- the shop shelf: three boxes, three jobs, one empty space ------------------- */

const SHELF = [
  { t: "Right angle gun", tag: "from ₹1,500", good: "Firm pressure on arms, legs and shoulders.", miss: "Your own back. The wrist bends and the middle never gets reached." },
  { t: "Triangle handle", tag: "premium", good: "Many places to hold, so more of the body is in reach.", miss: "Costly and heavy at odd angles. Owners still miss the centre of the back." },
  { t: "Long handle", tag: "about ₹3,900", good: "Reaching your own back with no help.", miss: "Too long to work close on an arm or a calf." },
]

function Shelf() {
  const [open, setOpen] = useState<Set<number>>(new Set())
  const flip = (k: number) => setOpen((o) => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n })
  const all = open.size === SHELF.length
  return (
    <div className="w-full" style={{ fontFamily: SANS }}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-[1.6vw]">
        {SHELF.map((b, k) => {
          const on = open.has(k)
          return (
            <button key={b.t} type="button" onClick={() => flip(k)} className="group relative text-left [perspective:1200px]" aria-pressed={on}>
              <motion.span
                className="relative block aspect-[3/4] [transform-style:preserve-3d]"
                animate={{ rotateY: on ? 180 : 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="absolute inset-0 flex flex-col justify-between rounded-[6px] bg-white p-4 shadow-[0_18px_30px_-18px_rgba(0,0,0,.35)] ring-1 ring-black/5 [backface-visibility:hidden] md:p-[1.3vw]">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-black/40">Sold for</span>
                  <span>
                    <span className="block text-[22px] font-[700] leading-[1.02] tracking-[-0.03em] md:text-[1.9vw]">{b.t}</span>
                    <span className="mt-2 block text-[14px] leading-snug text-black/60 md:text-[15px]">{b.good}</span>
                  </span>
                  <span className="text-[12px] text-black/40 transition-colors group-hover:text-black">Turn it over</span>
                </span>
                <span className="absolute inset-0 flex flex-col justify-between rounded-[6px] p-4 text-white [backface-visibility:hidden] [transform:rotateY(180deg)] md:p-[1.3vw]" style={{ background: SKY }}>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-white/70">Where it gives up</span>
                  <span className="text-[19px] font-[600] leading-[1.15] tracking-[-0.02em] md:text-[1.45vw]">{b.miss}</span>
                  <span className="text-[12px] text-white/70">{b.t}</span>
                </span>
              </motion.span>
              {/* the price tag hangs off the shelf edge */}
              <span className="absolute -bottom-4 left-4 rotate-[-4deg] rounded-[3px] px-2 py-1 text-[12px] font-[600] text-white shadow" style={{ background: GOLD }}>
                {b.tag}
              </span>
            </button>
          )
        })}
        <div className="relative flex aspect-[3/4] flex-col justify-center rounded-[6px] border-2 border-dashed p-4 md:p-[1.3vw]" style={{ borderColor: all ? GOLD : "rgba(0,0,0,.18)" }}>
          <span className="text-[44px] font-[300] leading-none md:text-[4vw]" style={{ color: all ? GOLD : "rgba(0,0,0,.25)" }}>?</span>
          <span className="mt-3 block text-[16px] font-[600] leading-snug tracking-[-0.02em] md:text-[1.2vw]" style={{ color: all ? "#111" : "rgba(0,0,0,.35)" }}>
            {all ? "Each box does one job. Could one shape do all three?" : "Turn over all three boxes"}
          </span>
        </div>
      </div>
      <div className="mt-6 h-[6px] rounded-full" style={{ background: `linear-gradient(90deg, ${GOLD}, #e6d29b)` }} />
    </div>
  )
}

/* ---- the sketch sheet: pick an idea, the page zooms to it ------------------------ */

// x, y = centre of the sketch on the sheet (percent); z = zoom
const SKETCHES = [
  { x: 68, y: 13, z: 2.6, t: "Bendable stick", d: "One piece that curls into a loop. Bending needs soft material, and soft material fights a motor, so I dropped it." },
  { x: 15, y: 56, z: 2.4, t: "Gun with a handle", d: "The shape everyone already sells. A strong grip, but it does one job." },
  { x: 45, y: 56, z: 2.2, t: "Head on a long arm", d: "Reaches the back, but there's nothing to hold close to the body." },
  { x: 74, y: 49, z: 2.6, t: "Closed triangle", d: "A grip from any side, with the head out front. The first shape that felt calm." },
  { x: 80, y: 78, z: 2.2, t: "Three bars, three pins", d: "The triangle again, now able to swing open. This one became Triad." },
]

// move a point of the sheet to the middle of the frame, without showing an empty edge
const pan = (p: number, z: number) => Math.max(-50 * (z - 1), Math.min(50 * (z - 1), -z * (p - 50)))

function SketchLens() {
  const [i, setI] = useState<number | null>(null)
  const s = i === null ? null : SKETCHES[i]
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-10">
      <div className="relative mx-auto aspect-[1600/1544] w-full max-w-[min(100%,74vh)] overflow-hidden rounded-[6px] bg-[#e9e4da]">
        <motion.img
          src={`${F}/photo-model-large.webp`}
          alt="Pencil sketches of massager forms: a bendable stick, a gun, an L shape and two triangles"
          className="absolute inset-0 h-full w-full object-cover"
          animate={s ? { scale: s.z, x: `${pan(s.x, s.z)}%`, y: `${pan(s.y, s.z)}%` } : { scale: 1, x: "0%", y: "0%" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        {s ? null : (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-[12px]">Pick a sketch to look closer</span>
        )}
      </div>
      <ol className="space-y-1">
        {SKETCHES.map((k, n) => {
          const on = i === n
          return (
            <li key={k.t}>
              <button
                type="button"
                onClick={() => setI(n)}
                onMouseEnter={() => setI(n)}
                className="w-full rounded-[6px] px-4 py-3 text-left transition-colors"
                style={{ background: on ? "rgba(93,169,233,.14)" : "transparent" }}
              >
                <span className="flex items-baseline gap-3">
                  <span className="text-[12px] tabular-nums opacity-50">0{n + 1}</span>
                  <span className="text-[20px] font-[600]" style={{ fontFamily: SANS, color: n === 4 && on ? SKY : undefined }}>
                    {k.t}
                  </span>
                </span>
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden pl-8 text-[15px] leading-snug opacity-80"
                    >
                      <span className="block pt-1">{k.d}</span>
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ---- swing it open: a slider through the real photos --------------------------- */

const SWING = [
  { src: "photo-08", t: "Closed", d: "A triangle. Hold any bar and press the head on arms, legs or shoulders." },
  { src: "photo-06", t: "Opening", d: "The first arm swings out on its pin. The main bar doesn't move, so the motor's weight stays in your hand." },
  { src: "photo-07", t: "Wider", d: "The second arm follows, and the triangle becomes a long V." },
  { src: "photo-05", t: "Open", d: "A straight stick. The far end now reaches the middle of your back without help." },
]

function Swing() {
  const [i, setI] = useState(0)
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-10">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[6px]">
        {SWING.map((s, n) => (
          <motion.img
            key={s.src}
            src={`${F}/${s.src}.webp`}
            alt={`Triad ${s.t.toLowerCase()}`}
            className="absolute inset-0 h-full w-full object-cover"
            initial={false}
            animate={{ opacity: n === i ? 1 : 0 }}
            transition={{ duration: 0.5 }}
          />
        ))}
      </div>
      <div>
        <div className="flex justify-between text-[12px] uppercase tracking-[0.08em]">
          {SWING.map((s, n) => (
            <button key={s.t} type="button" onClick={() => setI(n)} className="transition-opacity" style={{ opacity: n === i ? 1 : 0.4 }}>
              {s.t}
            </button>
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={SWING.length - 1}
          step={1}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          aria-label="Open the massager"
          className="mt-3 w-full"
          style={{ accentColor: SKY }}
        />
        <AnimatePresence mode="wait">
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-5 min-h-[84px] text-[18px] leading-snug"
          >
            {SWING[i].d}
          </motion.p>
        </AnimatePresence>
        <p className="mt-4 text-[14px] leading-snug opacity-60">In both shapes the screen and button sit on the front of the main bar, so your thumb finds them without looking.</p>
      </div>
    </div>
  )
}

/* ---- six form moves, shown as bands on the top view ------------------------------ */

// y0, y1 = the part of the top view photo each move belongs to (percent of height)
const MOVES = [
  { t: "Base volumes", y0: 25, y1: 80, d: "Three cylinders for the bars and a sphere for the head. Simple enough to carve by hand." },
  { t: "Subtract slots", y0: 24, y1: 33, d: "Fork slots at each joint, so one bar sits inside the next instead of beside it." },
  { t: "Subtract pocket", y0: 54, y1: 61, d: "A pocket where the other arm tucks in, so the closed triangle stays slim." },
  { t: "Add details", y0: 61, y1: 69, d: "A ridged button you can find by touch, and a flush screen so nothing catches when it folds." },
  { t: "Intersect head", y0: 69, y1: 81, d: "The sphere meets the bar through a gold collar. The ring hides the joint and marks the working end." },
  { t: "Rotate", y0: 22, y1: 40, d: "Pins through the slots let the arms swing open. Everything above was shaped around this move." },
]

function Moves() {
  const [i, setI] = useState(0)
  const m = MOVES[i]
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)] md:gap-12">
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[min(100%,44vh)] overflow-hidden rounded-[6px]">
        <img loading="lazy" decoding="async" src={`${F}/photo-10-portrait.webp`} alt="Triad from above, folded" className="absolute inset-0 h-full w-full object-cover" />
        <motion.div className="absolute inset-x-0 top-0 bg-black/55" animate={{ height: `${m.y0}%` }} transition={{ duration: 0.5 }} />
        <motion.div className="absolute inset-x-0 bottom-0 bg-black/55" animate={{ height: `${100 - m.y1}%` }} transition={{ duration: 0.5 }} />
        <motion.div
          className="absolute inset-x-[18%] border-y-2"
          style={{ borderColor: SKY }}
          animate={{ top: `${m.y0}%`, height: `${m.y1 - m.y0}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <div>
        <ol className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {MOVES.map((k, n) => (
            <li key={k.t}>
              <button
                type="button"
                onClick={() => setI(n)}
                onMouseEnter={() => setI(n)}
                className="w-full rounded-[6px] border px-3 py-3 text-left transition-colors"
                style={{ borderColor: n === i ? SKY : "rgba(0,0,0,.12)", background: n === i ? "rgba(93,169,233,.12)" : "transparent" }}
              >
                <span className="block text-[11px] tabular-nums opacity-50">0{n + 1}</span>
                <span className="block text-[15px] font-[600]" style={{ fontFamily: SANS }}>
                  {k.t}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <AnimatePresence mode="wait">
          <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 min-h-[60px] text-[18px] leading-snug">
            {m.d}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---- reading order: primary, secondary, tertiary on the side photo -------------- */

const TIERS = [
  {
    t: "Primary",
    d: "The main bar holds the motor, the screen and the head. It's about a third longer and thicker than each arm, so the eye lands here first.",
    pins: [{ x: 45, y: 34, l: "Main bar" }],
  },
  {
    t: "Secondary",
    d: "The two arms are thinner and quieter. They close the triangle and show the hand where to hold.",
    pins: [
      { x: 73, y: 52, l: "Arm" },
      { x: 47, y: 70, l: "Arm" },
    ],
  },
  {
    t: "Tertiary",
    d: "Head, collar, screen and pins. Small enough to read as details on the surface, each one tells you how to use it.",
    pins: [
      { x: 19, y: 70, l: "Head" },
      { x: 26, y: 56, l: "Collar" },
      { x: 31, y: 44, l: "Screen" },
      { x: 64, y: 17, l: "Pin" },
    ],
  },
]

function Tiers() {
  const [i, setI] = useState(0)
  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap gap-2">
        {TIERS.map((k, n) => (
          <button
            key={k.t}
            type="button"
            onClick={() => setI(n)}
            className="rounded-full px-4 py-2 text-[14px] font-[600] transition-colors"
            style={{ background: n === i ? SKY : "rgba(0,0,0,.06)", color: n === i ? "#fff" : undefined }}
          >
            {n + 1} · {k.t}
          </button>
        ))}
      </div>
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[6px]">
        <img loading="lazy" decoding="async" src={`${F}/photo-08.webp`} alt="Triad closed, seen from the side" className="absolute inset-0 h-full w-full object-cover" />
        <AnimatePresence>
          {TIERS[i].pins.map((p, n) => (
            <motion.span
              key={`${i}-${n}`}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: n * 0.08 }}
            >
              <span className="h-3.5 w-3.5 rounded-full border-2 border-white" style={{ background: SKY, boxShadow: "0 0 0 4px rgba(93,169,233,.35)" }} />
              <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[12px] font-[600] text-[#222]">{p.l}</span>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 max-w-[640px] text-[17px] leading-snug">
          {TIERS[i].d}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export const triad: CaseStudy = {
  slug: "triad",
  intro:
    "Most massage guns look like drills. Triad is a form study for a calmer one: three bars on pins that close into a triangle you can grip, or open into a stick that reaches your back.",
  facts: [
    ["Made from", "Thermocol, plaster of Paris and Fevicol, paint"],
    ["Course", "Form studies, solo"],
  ],
  hero: { src: `${F}/photo-04.webp`, alt: "Triad, a white folding massager with blue strokes, closed into a triangle" },
  skin: {
    paper: "#F4F1EA",
    paper2: "#E9E6E0",
    ink: "#1F2328",
    night: "#1F2328",
    accent: SKY,
    accentInk: "#fff",
    display: SANS,
    titleWeight: 600,
    titleTracking: "-0.04em",
    second: "wide",
    motion: "rise",
    radius: "6px",
  },
  chapters: [
    {
      id: "three",
      a: "Three tools,",
      b: "one object",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "The spot you most want to massage is the middle of your own back, and it's the one you can't reach. Walk into a shop and you find three shapes of massager. Each one is good at its own job.",
          ],
        },
        { t: "custom", node: <Shelf />, bleed: true },
        {
          t: "text",
          body: [
            "So people buy two, or ask someone else to do their back. And every one of them looks like it came out of a toolbox. I sketched until one shape could take on the jobs of the others.",
          ],
        },
        { t: "custom", node: <SketchLens />, bleed: true },
      ],
    },
    {
      id: "swing",
      a: "Close it,",
      b: "open it",
      blocks: [{ t: "custom", node: <Swing />, bleed: true }],
    },
    {
      id: "calm",
      a: "Calm,",
      b: "not a tool",
      blocks: [
        {
          t: "text",
          body: [
            "I wanted something you'd leave on a bedside table, not hide in a drawer. So every bar is rounded and there are no hard edges.",
            "White keeps the body clean and quiet, closer to a wellness product than a power tool. Sky blue strokes run along the bars so the form looks like it's moving. One gold ring where the head meets the body is the only accent.",
          ],
        },
        {
          t: "palette",
          items: [
            { hex: "#F5F5F2", name: "White", use: "Body" },
            { hex: SKY, name: "Sky blue", use: "Strokes" },
            { hex: GOLD, name: "Gold", use: "Collar" },
          ],
        },
        { t: "img", src: `${F}/photo-09.webp`, alt: "Close view of Triad's fold, blue strokes and gold collar", size: "wide" },
      ],
    },
    {
      id: "build",
      a: "Six",
      b: "form moves",
      blocks: [
        {
          t: "text",
          body: ["I kept the geometry to shapes I could carve by hand, then built the details with cuts and joins. Pick a move to see where it lives on the model."],
        },
        { t: "custom", node: <Moves />, bleed: true },
      ],
    },
    {
      id: "order",
      a: "Reading",
      b: "order",
      blocks: [
        {
          t: "text",
          body: [
            "A form reads in order. The biggest part should be the one that matters most, and the smallest parts should explain themselves up close.",
            "The two arms are the same length so the triangle feels balanced, and the head is wider than the bar so you know which end works.",
          ],
        },
        { t: "custom", node: <Tiers /> },
      ],
    },
    {
      id: "made",
      a: "Made",
      b: "by hand",
      blocks: [
        {
          t: "steps",
          items: [
            { k: "Carve", d: "Thermocol, because it cuts fast and let me change a proportion in minutes." },
            { k: "Coat", d: "Plaster of Paris mixed with Fevicol. Plaster alone cracks on thin bars; the glue holds it together." },
            { k: "Sand", d: "Until the joints disappeared and the model read as one material." },
            { k: "Paint", d: "White first, then the blue strokes and the gold ring by hand." },
          ],
        },
        {
          t: "note",
          text: "This is a form model. There's no motor inside and I haven't tested it with users yet. Those are the next steps.",
        },
      ],
    },
  ],
  credits: "Solo project by Siddhesh Nagawade",
}
