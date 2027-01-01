import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion"
import { useRef, useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/kireedam"
const ph = (n: string) => `${F}/photos/kireedam-${n}.webp`
const cut = (n: string) => `${F}/cut/${n}.webp`

// the brand's own colours, from the deck
const WINE = "#5E0023"
const PATTERN = "#720B30"
const GOLD = "#F3B27C"
const CREAM = "#FFD6B3"
const PULP = "#FFF0DC"
const BLUSH = "#F3D9D0"
const INKW = "#65092A"
const SOFT = "#9A3A50"
const SERIF = "'Fraunces Variable', serif"
const SANS = "'Manrope Variable', sans-serif"

/* ---- hero: the wine cylinder and the crown, as on the deck's cover ------------ */

function Hero() {
  return (
    <div className="grid overflow-hidden rounded-[6px] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" style={{ background: WINE }}>
      <div className="flex flex-col items-center justify-center gap-5 px-8 py-12 md:py-0">
        <motion.img
          src={cut("logo")}
          alt="Kireedam logo: a six-petal crown with the name in English and Malayalam"
          className="w-[62%] max-w-[300px]"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.4 }}
        />
        <p className="text-[18px] italic md:text-[22px]" style={{ fontFamily: SERIF, color: CREAM }}>
          The Queen, handled once.
        </p>
      </div>
      <img loading="lazy" decoding="async" src={ph("p01-02")} alt="Kireedam packs on a table (styled mockup)" className="block h-auto max-h-[80svh] w-full object-contain" />
    </div>
  )
}

/* ---- why the mangosteen ----------------------------------------------------- */

const FRUIT = [
  { t: "Fragile", d: "Knock it and the rind hardens where it was struck. The cushion has a real job." },
  { t: "Precious", d: "The queen of fruits, grown in Kerala's humid orchards and bought as a gift." },
  { t: "The right size", d: "5 to 7 cm across. It sits in the cradle with room for the petals to flex." },
]

function Fruit() {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-10">
      <button type="button" onClick={() => setOpen((o) => !o)} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} className="relative block aspect-square overflow-hidden rounded-full" aria-label="Show the inside of the fruit">
        <img loading="lazy" decoding="async" src={ph("p06-13")} alt="A mangosteen on the tree" className="absolute inset-0 h-full w-full object-cover" />
        <motion.img
          src={ph("p06-14")}
          alt="Mangosteens, one cut open to show the white inside"
          className="absolute inset-0 h-full w-full object-cover"
          initial={false}
          animate={{ clipPath: open ? "circle(75% at 50% 50%)" : "circle(0% at 50% 50%)" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
        <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[12px] font-[600]" style={{ background: "rgba(255,240,220,.9)", color: INKW }}>
          {open ? "Pure white inside" : "Dark on the outside · open it"}
        </span>
      </button>
      <ol>
        {FRUIT.map((f, k) => (
          <li key={f.t} className="flex gap-4 border-t py-4" style={{ borderColor: "rgba(94,0,35,.15)" }}>
            <span className="text-[13px] tabular-nums" style={{ color: SOFT }}>
              0{k + 1}
            </span>
            <span>
              <span className="block text-[24px] leading-tight" style={{ fontFamily: SERIF, color: INKW }}>
                {f.t}
              </span>
              <span className="mt-1 block text-[15px] leading-snug opacity-80">{f.d}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ---- from a flat disc to a cradle, played by scroll ------------------------------ */

const UNFOLD = [
  { src: ph("p02-04"), alt: "Die line of the disc", t: "One disc", d: "A 10 cm paper disc split into 24 equal gores of 15°. Red lines fold up, blue fold down, and six short arcs are the only cuts." },
  { src: ph("p03-05"), alt: "The disc marked in red and blue pen", t: "Mark", d: "Every gore drawn by hand: mountains in red, valleys in blue." },
  { src: ph("p03-06"), alt: "The disc folding into a fan", t: "Pleat", d: "Crease every line, alternating up and down, and the disc collapses like a fan." },
  { src: ph("p03-08"), alt: "Two tiers of petals seen from above", t: "Nest", d: "It settles into two tiers: large outer petals over smaller inner ones. The paper never breaks at a hinge." },
]

function Unfold() {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  useMotionValueEvent(scrollYProgress, "change", (v) => setI(Math.min(UNFOLD.length - 1, Math.floor(v * UNFOLD.length))))
  return (
    <div ref={ref} className="relative" style={{ height: `${UNFOLD.length * 70}vh` }}>
      <div className="sticky top-0 flex h-[100svh] items-center">
        <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12">
          <ol className="order-2 md:order-1">
            {UNFOLD.map((u, k) => (
              <li key={u.t} className="border-t py-3" style={{ borderColor: "rgba(94,0,35,.15)" }}>
                <span className="block text-[22px] leading-tight transition-colors duration-300 md:text-[28px]" style={{ fontFamily: SERIF, color: k === i ? INKW : "rgba(101,9,42,.3)" }}>
                  {u.t}
                </span>
                <AnimatePresence initial={false}>
                  {k === i ? (
                    <motion.span key="d" className="block overflow-hidden text-[15px] leading-snug" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <span className="block pt-1.5">{u.d}</span>
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </li>
            ))}
          </ol>
          <div className="relative order-1 mx-auto aspect-square w-full max-w-[min(100%,64vh)] md:order-2">
            {UNFOLD.map((u, k) => (
              <motion.img
                key={u.src}
                src={u.src}
                alt={u.alt}
                className="absolute inset-0 h-full w-full rounded-[6px] object-contain"
                style={{ background: "#fff" }}
                initial={false}
                animate={{ opacity: k === i ? 1 : 0, scale: k === i ? 1 : 0.97 }}
                transition={{ duration: 0.5 }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---- where a knock goes: point at the cradle ------------------------------------ */

function Knock() {
  // the cradle photo is 1418 × 1238; its centre sits a little above the middle
  const W = 1418
  const H = 1238
  const C = [W * 0.5, H * 0.47]
  const R = W * 0.4
  const [ang, setAng] = useState(-150)
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W - C[0]
    const y = ((e.clientY - r.top) / r.height) * H - C[1]
    setAng((Math.atan2(y, x) * 180) / Math.PI)
  }
  // the two petals nearest the knock share it
  const sector = (a: number) => Math.floor((((a + 90 + 30) % 360) + 360) % 360 / 60)
  const near = [sector(ang - 30), sector(ang + 30)]
  const wedge = (k: number) => {
    const a0 = ((-90 - 30 + k * 60) * Math.PI) / 180
    const a1 = a0 + Math.PI / 3
    return `M${C[0]},${C[1]} L${C[0] + R * Math.cos(a0)},${C[1] + R * Math.sin(a0)} A${R},${R} 0 0 1 ${C[0] + R * Math.cos(a1)},${C[1] + R * Math.sin(a1)} Z`
  }
  const rad = (ang * Math.PI) / 180
  const from = [C[0] + Math.cos(rad) * R * 1.02, C[1] + Math.sin(rad) * R * 1.02]
  const to = [C[0] + Math.cos(rad) * R * 0.55, C[1] + Math.sin(rad) * R * 0.55]
  const shared = near[0] === near[1] ? 1 : 2
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-10">
      <div className="relative mx-auto w-full max-w-[min(100%,66vh)]">
        <img loading="lazy" decoding="async" src={cut("p04-09")} alt="The paper cradle from above" className="block w-full" />
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full cursor-crosshair touch-none" onPointerMove={move} onPointerDown={move}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path key={k} d={wedge(k)} fill={near.includes(k) ? WINE : "transparent"} fillOpacity={0.32} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} strokeDasharray="10 10" style={{ transition: "fill .2s" }} />
          ))}
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={GOLD} strokeWidth={16} strokeLinecap="round" />
          {/* a soft pulse says it can be moved, so no words have to */}
          <circle cx={from[0]} cy={from[1]} r={26} fill={GOLD}>
            <animate attributeName="r" values="26;64" dur="1.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0" dur="1.6s" repeatCount="indefinite" />
          </circle>
          <circle cx={from[0]} cy={from[1]} r={26} fill={GOLD} />
        </svg>
      </div>
      <div>
        <p className="leading-none" style={{ fontFamily: SERIF, color: INKW }}>
          <span className="text-[64px] md:text-[84px]">{shared}</span>
          <span className="ml-3 text-[22px]">petals take the knock</span>
        </p>
        <ul className="mt-6 space-y-3 text-[15px] leading-snug">
          <li>
            <b>Six load paths.</b> An impact is shared by petals instead of landing on one fold.
          </li>
          <li>
            <b>60° apart.</b> A push from any side meets at least two of them.
          </li>
          <li>
            <b>24 pleats.</b> Alternating folds work like corrugated board: stiff along the pleat, springy across it.
          </li>
          <li>
            <b>Why a hexagon.</b> It's the flat shape closest to a circle that still tiles, so one cradle and a crate of seven share the same geometry.
          </li>
        </ul>
      </div>
    </div>
  )
}

/* ---- the two tiers and the collar, marked on the prototype ------------------------ */

const TIERS = [
  { x: 14, y: 30, t: "Outer tier", d: "Large petals flare wide and take the first flex of a drop, the way a crumple zone does." },
  { x: 33, y: 52, t: "Inner tier", d: "Shorter, stiffer petals stop the fruit bottoming out. The cone's point never touches the floor." },
  { x: 62, y: 50, t: "The collar", d: "The upper petals lean over the fruit's shoulders, so it can't jump out if the box tips." },
]

function Tiers() {
  const [on, setOn] = useState(0)
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-10">
      <ol className="order-2 md:order-1">
        {TIERS.map((t, k) => (
          <li key={t.t}>
            <button type="button" onMouseEnter={() => setOn(k)} onClick={() => setOn(k)} className="block w-full border-t py-4 text-left" style={{ borderColor: "rgba(94,0,35,.15)" }}>
              <span className="block text-[24px] leading-tight transition-colors" style={{ fontFamily: SERIF, color: on === k ? INKW : "rgba(101,9,42,.35)" }}>
                {t.t}
              </span>
              <span className="mt-1 block text-[15px] leading-snug transition-opacity" style={{ opacity: on === k ? 0.85 : 0.35 }}>
                {t.d}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="relative order-1 mx-auto w-full max-w-[min(100%,60vh)] md:order-2">
        <img loading="lazy" decoding="async" src={cut("p05-11")} alt="The cradle inside the printed cylinder, holding a paper model of the fruit" className="block w-full" />
        {TIERS.map((t, k) => (
          <button
            key={t.t}
            type="button"
            onMouseEnter={() => setOn(k)}
            onClick={() => setOn(k)}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-3 py-1.5 text-[13px] font-[700] shadow-[0_6px_16px_rgba(0,0,0,.25)] transition-colors"
            style={{ left: `${t.x}%`, top: `${t.y}%`, background: on === k ? WINE : "#fff", color: on === k ? CREAM : INKW }}
          >
            {t.t}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---- the box is the fruit, inside out: drag between rind and pulp ------------------ */

function InsideOut() {
  const [x, setX] = useState(55)
  const ref = useRef<HTMLDivElement>(null)
  const set = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect()
    if (r) setX(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)))
  }
  const sw = (c: string, n: string, light?: boolean) => (
    <span key={c} className="flex items-center gap-2 text-[12px]">
      <span className="h-5 w-5 rounded-full" style={{ background: c, boxShadow: light ? "inset 0 0 0 1px rgba(0,0,0,.1)" : undefined }} />
      <span className="opacity-70">{n}</span>
    </span>
  )
  return (
    <div className="w-full">
      <div
        ref={ref}
        className="relative w-full cursor-ew-resize select-none overflow-hidden rounded-[6px] touch-none"
        style={{ aspectRatio: "1012/653" }}
        onPointerMove={(e) => (e.buttons || e.pointerType === "mouse") && set(e.clientX)}
        onPointerDown={(e) => set(e.clientX)}
      >
        <img loading="lazy" decoding="async" src={ph("p11-19")} alt="The inside wrap: the orchard drawn in wine on cream" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <img loading="lazy" decoding="async" src={ph("p11-20")} alt="The outside wrap: gold line on wine" className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} draggable={false} />
        <span className="absolute inset-y-0 w-[2px]" style={{ left: `${x}%`, background: GOLD }} />
        <span className="absolute left-4 top-4 rounded-full px-3 py-1 text-[12px] font-[700]" style={{ background: WINE, color: CREAM, opacity: x > 12 ? 1 : 0 }}>
          Outside · the rind
        </span>
        <span className="absolute right-4 top-4 rounded-full px-3 py-1 text-[12px] font-[700]" style={{ background: PULP, color: INKW, opacity: x < 88 ? 1 : 0 }}>
          Inside · the pulp
        </span>
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-x-6 gap-y-2">
        <div className="flex flex-wrap gap-3">{[sw(WINE, "Wine base"), sw(PATTERN, "Pattern"), sw(GOLD, "Gold line"), sw(CREAM, "Cream type", true)]}</div>
        <div className="flex flex-wrap gap-3">{[sw(PULP, "Cream base", true), sw(BLUSH, "Blush", true), sw(INKW, "Wine ink"), sw(SOFT, "Soft wine")]}</div>
      </div>
    </div>
  )
}

/* ---- the type hierarchy, set live ---------------------------------------------- */

function TypeLevels() {
  const L = [
    { s: <span style={{ fontFamily: SERIF, letterSpacing: "0.32em", fontSize: "clamp(26px,3.2vw,42px)" }}>KIREEDAM</span>, n: "Wordmark" },
    { s: <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "clamp(22px,2.6vw,34px)" }}>The Queen, handled once.</span>, n: "Tagline" },
    { s: <span style={{ fontFamily: SERIF, fontSize: "clamp(18px,1.8vw,24px)" }}>From the hill orchards of Kerala.</span>, n: "Headline" },
    { s: <span style={{ fontFamily: SANS, fontSize: 16 }}>Grown slowly, picked by hand, packed crown-up.</span>, n: "Story" },
    { s: <span style={{ fontFamily: SANS, fontSize: 12, fontWeight: 700 }}>Net Wt. 100 g · M.R.P. ₹199.00 (incl. of all taxes)</span>, n: "Fine print" },
  ]
  return (
    <div className="w-full rounded-[6px] p-6 md:p-9" style={{ background: PULP, color: INKW }}>
      {L.map((l, k) => (
        <div key={l.n} className="flex items-baseline gap-4 border-b py-3 last:border-0" style={{ borderColor: "rgba(94,0,35,.12)" }}>
          <span className="w-5 text-[12px] opacity-50">{k + 1}</span>
          <span className="flex-1">{l.s}</span>
          <span className="hidden text-[11px] uppercase tracking-[0.12em] opacity-50 md:block">{l.n}</span>
        </div>
      ))}
      <p className="mt-4 text-[13px] opacity-70">
        Fraunces for the voice, Manrope for the facts. Malayalam, <span style={{ fontFamily: "'Manjari', 'Noto Sans Malayalam', sans-serif" }}>കിരീടം</span>, only lives inside the logo.
      </p>
    </div>
  )
}

/* ---- turn the box: the wrap travels round the cylinder ------------------------------ */

function Turn() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  // the visible face is a third of the full wrap; scrolling turns it once round
  const pos = useTransform(scrollYProgress, [0.15, 0.85], [0, 100])
  const bgPos = useTransform(pos, (p) => `${p}% 50%`)
  const [face, setFace] = useState<"Front" | "Back">("Front")
  useMotionValueEvent(pos, "change", (p) => setFace(p < 50 ? "Front" : "Back"))
  return (
    <div ref={ref} className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-10">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-[560px] overflow-hidden rounded-[18px]">
        <motion.div className="absolute inset-0" style={{ backgroundImage: `url(${cut("wrap-outside")})`, backgroundSize: "auto 100%", backgroundPosition: bgPos }} />
        {/* the curve of the cylinder: darker at the edges, lit in the middle */}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(90deg, rgba(20,0,8,.75), rgba(20,0,8,.1) 22%, rgba(255,230,200,.08) 45%, rgba(20,0,8,.1) 75%, rgba(20,0,8,.75))" }}
        />
        <AnimatePresence mode="wait">
          <motion.span key={face} className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[12px] font-[700]" style={{ background: PULP, color: INKW }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {face}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="space-y-4 text-[15px] leading-snug">
        <p>
          <b style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 400, color: INKW }}>Front, the brand.</b>
          <br />
          The crown, the name and the promise.
        </p>
        <p>
          <b style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 400, color: INKW }}>Back, the origin.</b>
          <br />A Kerala farmer harvesting into a woven basket, in the hill orchards.
        </p>
        <p>
          <b style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 400, color: INKW }}>Inside, the reveal.</b>
          <br />
          Open the door and the orchard appears again in the fruit's own white.
        </p>
        <p className="opacity-70">One continuous gold line carries hills, rain, orchard and farmer round the cylinder and across the door fold.</p>
      </div>
    </div>
  )
}

/* ---- the die line: point at a part ----------------------------------------------- */

const PARTS = [
  { x: 17.5, y: 26, w: 19.5, h: 24, t: "Top of cap", d: "Wine, with a zigzag crown window cut in it. The crown is also the air vent." },
  { x: 40, y: 26, w: 19.5, h: 24, t: "Bottom of cap", d: "White, the underside of the lid." },
  { x: 62.5, y: 26, w: 19.5, h: 24, t: "Base", d: "Closes the bottom of the body." },
  { x: 10, y: 66, w: 26.5, h: 24, t: "Door", d: "Swings open on a valley fold. Its vents land exactly over the body's when it's shut." },
  { x: 36.5, y: 66, w: 27, h: 24, t: "Body A", d: "Wine, always visible. It carries on the door's artwork." },
  { x: 63.5, y: 66, w: 26.5, h: 24, t: "Body B", d: "White. Hidden under the door until you open it." },
]

function DieLine() {
  const [on, setOn] = useState(3)
  const p = PARTS[on]
  return (
    <div className="mx-auto w-full max-w-[min(100%,96vh)]">
      <div className="relative w-full overflow-hidden rounded-[6px] bg-white">
        <img loading="lazy" decoding="async" src={ph("p10-17")} alt="Die line on one A2 sheet: cap top, cap bottom, base, and one strip for door and body" className="block w-full" />
        {PARTS.map((q, k) => (
          <button
            key={q.t}
            type="button"
            onMouseEnter={() => setOn(k)}
            onClick={() => setOn(k)}
            aria-label={q.t}
            className="absolute rounded-[6px] transition-colors"
            style={{ left: `${q.x}%`, top: `${q.y}%`, width: `${q.w}%`, height: `${q.h}%`, boxShadow: on === k ? `0 0 0 3px ${WINE}` : undefined, background: on === k ? "rgba(94,0,35,.06)" : "transparent" }}
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={on} className="mt-4 text-[15px]" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <b style={{ fontFamily: SERIF, fontSize: 20, fontWeight: 400, color: INKW }}>{p.t}.</b> {p.d}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export const kireedam: CaseStudy = {
  slug: "kireedam",
  intro:
    "Can one sheet of paper carry the most delicate fruit in Kerala, with no glue, no tape and no pins? Kireedam is my answer: a folded paper cradle for a single mangosteen, inside a printed cylinder that opens like a gift.",
  facts: [
    ["Course", "DEC 305 Prototyping Studio"],
    ["Made from", "One A2 sheet, no glue"],
    ["Fruit", "Mangosteen, Kerala"],
  ],
  hero: { src: ph("p01-02"), alt: "Kireedam packs" },
  heroNode: <Hero />,
  skin: {
    paper: PULP,
    paper2: BLUSH,
    ink: INKW,
    night: WINE,
    accent: WINE,
    accentInk: CREAM,
    display: SERIF,
    body: SANS,
    titleWeight: 400,
    titleTracking: "-0.02em",
    second: "italic",
    motion: "rise",
    radius: "6px",
  },
  chapters: [
    {
      id: "fruit",
      a: "The queen",
      b: "of fruits",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "The brief: one sheet of paper or board, no fixings, carry a stated load, and open again without breaking the lock. I picked the hardest fruit I could think of to protect.",
          ],
        },
        { t: "custom", node: <Fruit />, bleed: true },
      ],
    },
    {
      id: "cradle",
      a: "Flat",
      b: "to cradle",
      blocks: [
        { t: "text", body: ["The cushion starts flat."] },
        { t: "custom", node: <Unfold />, bleed: true },
      ],
    },
    {
      id: "load",
      a: "Sharing",
      b: "the knock",
      blocks: [{ t: "custom", node: <Knock />, bleed: true }],
    },
    {
      id: "tiers",
      a: "Two tiers",
      b: "and a collar",
      blocks: [
        { t: "text", body: ["The cradle sits inside the cylinder. Each layer has its own job."] },
        { t: "custom", node: <Tiers />, bleed: true },
      ],
    },
    {
      id: "brand",
      a: "Kireedam",
      b: "means crown",
      blocks: [
        {
          t: "text",
          body: [
            "Kireedam is Malayalam for crown, for the queen of fruits. The mark is a six-petal crown, the same six as the cradle.",
            "On the shelf, mangosteen is sold loose or in clear plastic clamshells. A wine cylinder with a gold crown reads as a gift, not produce.",
          ],
        },
        { t: "custom", node: <img loading="lazy" decoding="async" src={cut("logo")} alt="Kireedam logo" className="mx-auto block w-[70%] max-w-[360px] rounded-[6px] p-10" style={{ background: WINE }} /> },
        { t: "text", body: ["The colours copy the fruit: wine rind outside, white pulp inside."] },
        { t: "custom", node: <InsideOut />, bleed: true },
        {
          t: "text",
          body: [
            "The first test print came out dull, so the wine went up from #3A0E1F to #5E0023, hairlines were redrawn at 0.4 to 0.5 mm, and every proof was checked at full size against a 50 mm bar.",
          ],
        },
        { t: "custom", node: <TypeLevels /> },
      ],
    },
    {
      id: "story",
      a: "Round",
      b: "the cylinder",
      blocks: [{ t: "custom", node: <Turn />, bleed: true }],
    },
    {
      id: "object",
      a: "One",
      b: "A2 sheet",
      blocks: [
        { t: "text", body: ["Everything comes off one A2 sheet: two caps, a base, and a single strip that is both door and body. Locks and teeth hold it, not tape."] },
        { t: "custom", node: <DieLine />, bleed: true },
        {
          t: "text",
          body: [
            "A picked fruit keeps breathing, and trapped warmth spoils it faster. So there's a crown window on top and 24 lens-shaped vents in the wall, 16 in the body and 8 in the door, lined up so air passes even when it's shut. Every vent stops 1 cm short of a fold, because cuts near a crease tear.",
          ],
        },
        { t: "row", items: [{ src: ph("p12-21"), alt: "Printed prototype from above, crown window open" }, { src: ph("p12-22"), alt: "Printed prototype on a desk, vents along the base" }] },
      ],
    },
    {
      id: "learned",
      a: "Four",
      b: "versions",
      blocks: [
        {
          t: "list",
          items: [
            "**V1, first cradle.** The cone and cylinder worked, but the seam was taped, which broke the rule.",
            "**V2, first die.** An A3 sheet with a separate door. Hard to join.",
            "**V3, one strip.** Door and body in one A2 strip, full circle caps, locks instead of tape.",
            "**V4, print pass.** Brighter wine, bolder lines, a proper label, vents lined up.",
          ],
        },
        {
          t: "text",
          body: [
            "Most failures had a fold, a cut or a colour to blame. One honest trade-off is left: a single fruit per pack uses more board than a crate, so the hexagon lets seven cylinders pack into one layer for bulk.",
          ],
        },
        { t: "row", items: [{ src: ph("p13-23"), alt: "Two Kireedam packs on marble (mockup)", caption: "Styled mockup" }, { src: ph("p13-24"), alt: "The open cream inside version (mockup)", caption: "Styled mockup, inside version" }] },
      ],
    },
  ],
  credits: "Solo project by Siddhesh Nagawade. DEC 305 Prototyping Studio, IIT Roorkee",
}
