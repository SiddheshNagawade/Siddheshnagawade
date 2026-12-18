import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import type { CaseStudy } from "./types"
import { useLazyVideo } from "@/lib/video"

const F = "/projects/flexi-rack"
const ph = (n: string) => `${F}/photos/flexi-rack-${n}.webp`

const ORANGE = "#F28C28"
const TAPE = "#F6C531" // the yellow of the demo timeline
const INK = "#2A1C14"
const MONO = { fontFamily: "'IBM Plex Mono', monospace" }

/* ---- hero: the real rack, opening and closing on the wall --------------------- */

function Hero() {
  const ref = useRef<HTMLVideoElement>(null)
  const near = useLazyVideo(ref, { margin: "200px" })
  return (
    <div className="relative overflow-hidden rounded-[10px] bg-[#EFE7DA]">
      <video
        ref={ref}
        src={near ? `${F}/video/fold-loop.mp4` : undefined}
        poster={`${F}/video/fold-loop-poster.webp`}
        preload="auto"
        muted
        loop
        playsInline
        className="block max-h-[80svh] w-full object-contain"
        aria-label="Flexi-Rack folding flat against the wall and opening again"
      />
    </div>
  )
}

/* ---- the usual steel rack, with what's wrong marked on it --------------------- */

const FAULTS = [
  { x: 61, y: 52, t: "Fixed slots", d: "Welded in place. A 14 inch thali wobbles in them and a 6 inch quarter plate falls through." },
  { x: 48, y: 25, t: "Empty, it still takes the wall", d: "Same space every day, whether it holds ten plates or none." },
  { x: 13, y: 88, t: "A steel cage", d: "Heavy and rigid. People who move every 6 to 12 months often leave theirs behind." },
]

function Faults() {
  const [on, setOn] = useState(0)
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-10">
      <div className="relative mx-auto w-full max-w-[min(100%,70vh)]">
        <img loading="lazy" decoding="async" src={ph("p02-02")} alt="A typical steel kitchen rack" className="block w-full rounded-[10px]" />
        {FAULTS.map((f, k) => (
          <button
            key={f.t}
            type="button"
            onMouseEnter={() => setOn(k)}
            onClick={() => setOn(k)}
            className="absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[14px] font-[700] transition-transform"
            style={{ left: `${f.x}%`, top: `${f.y}%`, background: on === k ? ORANGE : "#fff", color: on === k ? "#fff" : INK, boxShadow: "0 4px 14px rgba(0,0,0,.25)", transform: on === k ? "scale(1.15)" : undefined }}
            aria-label={f.t}
          >
            {k + 1}
            {on === k ? <span className="absolute inset-0 animate-ping rounded-full" style={{ background: ORANGE, opacity: 0.35 }} /> : null}
          </button>
        ))}
      </div>
      <ol>
        {FAULTS.map((f, k) => (
          <li key={f.t}>
            <button type="button" onMouseEnter={() => setOn(k)} onClick={() => setOn(k)} className="flex w-full gap-4 border-t border-black/10 py-4 text-left">
              <span className="text-[13px] font-[600] tabular-nums" style={{ color: on === k ? ORANGE : "#b9ab9b" }}>
                0{k + 1}
              </span>
              <span>
                <span className="case-display block text-[22px] font-[650] leading-tight tracking-[-0.02em] transition-colors md:text-[26px]" style={{ color: on === k ? INK : "#a89a8b" }}>
                  {f.t}
                </span>
                <span className="mt-1 block text-[15px] leading-snug transition-colors" style={{ color: on === k ? INK : "#b9ab9b" }}>
                  {f.d}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ---- why it's shaped this way, marked on photos of the real rack -------------- */

// coordinates on a 600 × 800 photo; a === b draws a ring instead of a line
const WHY: { k: string; img: 0 | 1; a: [number, number]; b: [number, number]; at: [number, number]; tag: string; t: string; d: string }[] = [
  {
    k: "w", img: 0, a: [66, 196], b: [380, 222], at: [223, 168], tag: "Thali wide",
    t: "Width comes from the thali",
    d: "The biggest plate in an Indian kitchen is the thali, about 14 inches. I sized the top rail around it, with a little room so it slides in without scraping.",
  },
  {
    k: "g", img: 0, a: [121, 300], b: [158, 300], at: [150, 340], tag: "Movable",
    t: "Sticks you can move",
    d: "Plates run from a 6 inch quarter plate to a thali, so one fixed gap can't hold them all. The sticks clip into a row of slots and move to whatever gap the plate needs.",
  },
  {
    k: "s", img: 1, a: [128, 150], b: [556, 570], at: [360, 320], tag: "The lean",
    t: "Leaning back, not sticking out",
    d: "The slant arm sets the lean. Too upright and plates tip forward; too flat and the rack juts into the room. Around 57° held a full load steady and kept it close to the wall.",
  },
  {
    k: "f", img: 1, a: [56, 668], b: [548, 700], at: [300, 732], tag: "Folds up",
    t: "Hinged to fold flat",
    d: "An empty rack shouldn't take space. The base and the arm hinge on the back frame, so the rack folds flat against the wall and packs flat when you move.",
  },
  {
    k: "t", img: 1, a: [80, 300], b: [80, 300], at: [150, 250], tag: "Slim frame",
    t: "Light, but enough for steel",
    d: "A slim wooden section keeps the rack light enough to hang on two hooks, and still carries 5 to 6 kg of steel utensils.",
  },
]

function Reasons() {
  const [on, setOn] = useState("w")
  const shot = (img: 0 | 1, src: string, alt: string) => (
    <div className="relative">
      <img loading="lazy" decoding="async" src={src} alt={alt} className="block w-full rounded-[10px]" style={{ aspectRatio: "3/4", objectFit: "cover" }} />
      <svg viewBox="0 0 600 800" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        {WHY.filter((m) => m.img === img).map((m) => {
          const hot = m.k === on
          const ring = m.a[0] === m.b[0] && m.a[1] === m.b[1]
          return (
            <g key={m.k} onMouseEnter={() => setOn(m.k)} onClick={() => setOn(m.k)} style={{ cursor: "pointer", transition: "opacity .3s" }} opacity={hot ? 1 : 0.5}>
              {ring ? (
                <circle cx={m.a[0]} cy={m.a[1]} r={24} fill="none" stroke={hot ? ORANGE : "#fff"} strokeWidth={5} />
              ) : (
                <>
                  <line x1={m.a[0]} y1={m.a[1]} x2={m.b[0]} y2={m.b[1]} stroke="rgba(0,0,0,.35)" strokeWidth={9} strokeLinecap="round" />
                  <line x1={m.a[0]} y1={m.a[1]} x2={m.b[0]} y2={m.b[1]} stroke={hot ? ORANGE : "#fff"} strokeWidth={5} strokeLinecap="round" />
                  {[m.a, m.b].map((p, i) => (
                    <circle key={i} cx={p[0]} cy={p[1]} r={8} fill={hot ? ORANGE : "#fff"} />
                  ))}
                </>
              )}
              <g transform={`translate(${m.at[0]} ${m.at[1]})`}>
                <rect x={-88} y={-26} width={176} height={48} rx={24} fill={hot ? ORANGE : "#fff"} />
                <text y={9} textAnchor="middle" fontSize={26} fontWeight={700} fill={hot ? "#fff" : INK} style={{ fontFamily: "inherit" }}>
                  {m.tag}
                </text>
              </g>
            </g>
          )
        })}
      </svg>
    </div>
  )
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10">
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {shot(0, ph("p12-25"), "The rack from the front, loaded")}
        {shot(1, ph("p10-19"), "The rack from the side, open on the wall")}
      </div>
      <ol>
        {WHY.map((m, k) => {
          const hot = m.k === on
          return (
            <li key={m.k}>
              <button type="button" onMouseEnter={() => setOn(m.k)} onClick={() => setOn(m.k)} className="flex w-full gap-4 border-t border-black/10 py-3 text-left">
                <span className="mt-1 text-[12px] font-[600] tabular-nums" style={{ color: hot ? ORANGE : "#b9ab9b" }}>
                  0{k + 1}
                </span>
                <span>
                  <span className="case-display block text-[19px] font-[650] leading-tight tracking-[-0.02em] transition-colors md:text-[21px]" style={{ color: hot ? INK : "#a89a8b" }}>
                    {m.t}
                  </span>
                  <AnimatePresence initial={false}>
                    {hot ? (
                      <motion.span
                        key="d"
                        className="block overflow-hidden text-[15px] leading-snug"
                        style={{ color: INK }}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <span className="block pt-1.5">{m.d}</span>
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ---- the workshop: steps on the left, a pile of prints on the right ------------ */

const STEPS = [
  { n: "Plane", t: "Every strip by hand plane first, then through the thickness planer, so all of them come out the same width and plates slide in without scratching.", imgs: ["p05-05", "p05-06", "p05-07"] },
  { n: "Cut", t: "Cut to 38 cm on the sawing machine, the width of the top rail. Ends squared and de-burred.", imgs: ["p06-08", "p06-09"] },
  { n: "Sand", t: "Three grits: 80, then 120, then 220. Filed where the paper couldn't reach.", imgs: ["p06-10"] },
  { n: "Seal", t: "One coat of clear polyurethane, outdoors on newspaper. It keeps out water, oil and the cleaners a kitchen throws at it.", imgs: ["p07-11", "p07-12", "p07-13"] },
]

function Workshop() {
  const [on, setOn] = useState(0)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setOn(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" },
    )
    refs.current.forEach((r) => r && io.observe(r))
    return () => io.disconnect()
  }, [])
  // every print seen so far stays on the pile
  const pile = STEPS.slice(0, on + 1).flatMap((s, si) => s.imgs.map((m, mi) => ({ m, si, mi })))
  return (
    <div className="grid w-full gap-8 md:grid-cols-[1fr_1.15fr] md:gap-14">
      <div>
        {STEPS.map((s, i) => (
          <div key={s.n} ref={(el) => void (refs.current[i] = el)} data-i={i} className="flex min-h-[46vh] gap-4 py-6 md:min-h-[62vh]">
            <span className="mt-1 text-[13px] font-[600] tabular-nums" style={{ ...MONO, color: on === i ? ORANGE : "#b9ab9b" }}>
              0{i + 1}
            </span>
            <div>
              <h3 className="case-display text-[34px] font-[700] leading-none tracking-[-0.03em] md:text-[48px]" style={{ color: on === i ? INK : "#c9bcae", transition: "color .4s" }}>
                {s.n}
              </h3>
              <p className="mt-3 max-w-[380px] text-[15px] leading-relaxed" style={{ color: on === i ? INK : "#b9ab9b", transition: "color .4s" }}>
                {s.t}
              </p>
              {/* phones: the photos sit right here */}
              <div className="mt-4 flex gap-2 md:hidden">
                {s.imgs.map((m) => (
                  <img key={m} src={ph(m)} alt="" className="h-[150px] w-auto rounded-[6px] object-contain" loading="lazy" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="relative hidden md:block">
        <div className="sticky top-[16vh] h-[68vh]">
          {pile.map(({ m, si, mi }, k) => {
            const top = si === on
            const rot = ((k * 37) % 13) - 6
            return (
              <motion.img
                key={m}
                src={ph(m)}
                alt={`Workshop: ${STEPS[si].n}`}
                className="absolute w-[62%] rounded-[4px] border-[8px] border-white object-contain bg-white shadow-[0_18px_40px_-12px_rgba(0,0,0,.35)]"
                style={{ aspectRatio: "3/4", left: `${8 + mi * 16}%`, top: `${4 + mi * 7}%`, zIndex: k }}
                initial={{ opacity: 0, y: 80, rotate: rot * 2 }}
                animate={{ opacity: top ? 1 : 0.9, y: 0, rotate: rot, scale: top ? 1 : 0.94, filter: top ? "none" : "saturate(.6)" }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ---- the whole demo, played by your scroll ------------------------------------ */

const N = 138
const frame = (i: number) => `${F}/seq/s${String(i + 1).padStart(3, "0")}.webp`
// what's happening at each point of the clip (frames are half a second apart)
const ACTS = [
  { at: 0, l: "Flat on the wall" },
  { at: 6, l: "Swing it open" },
  { at: 24, l: "Drop in the sticks" },
  { at: 66, l: "Folds flat, sticks and all" },
  { at: 76, l: "Open, load it" },
  { at: 90, l: "Move a stick to fit" },
  { at: 108, l: "Loaded" },
  { at: 126, l: "Empty it, fold it away" },
]

function Demo() {
  const ref = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const imgs = useRef<HTMLImageElement[]>([])
  const [i, setI] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  // first frame right away; the other frames only once the block is near
  useEffect(() => {
    const el = ref.current
    const load = (k: number) => {
      if (imgs.current[k]) return
      const im = new Image()
      im.decoding = "async"
      im.src = frame(k)
      if (k === 0) im.onload = () => draw(0)
      imgs.current[k] = im
    }
    load(0)
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        for (let k = 1; k < N; k++) load(k)
        io.disconnect()
      },
      { rootMargin: "100% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const draw = (k: number) => {
    const c = canvas.current
    const im = imgs.current[k]
    if (!c || !im?.complete) return
    const ctx = c.getContext("2d")
    if (!ctx) return
    if (c.width !== im.naturalWidth) c.width = im.naturalWidth
    if (c.height !== im.naturalHeight) c.height = im.naturalHeight
    ctx.drawImage(im, 0, 0)
  }
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const k = Math.min(N - 1, Math.max(0, Math.round(v * (N - 1))))
    if (k !== i) {
      setI(k)
      requestAnimationFrame(() => draw(k))
    }
  })
  const act = [...ACTS].reverse().find((a) => i >= a.at)!
  const jump = (at: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + (at / (N - 1)) * span + 2, behavior: "smooth" })
  }
  return (
    <div ref={ref} className="relative" style={{ height: "520vh" }}>
      <div className="sticky top-0 flex h-[100svh] items-center">
        <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12">
          {/* the steps, ticking along with the clip */}
          <ol className="order-2 hidden md:order-1 md:block">
            {ACTS.map((a, k) => {
              const now = a === act
              const past = i >= a.at
              return (
                <li key={a.at}>
                  <button type="button" onClick={() => jump(a.at)} className="flex w-full items-baseline gap-3 py-[7px] text-left">
                    <span className="w-6 text-[11px] tabular-nums" style={{ ...MONO, color: now ? ORANGE : "#b9ab9b" }}>
                      {String(k + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="case-display font-[650] leading-tight tracking-[-0.02em] transition-all duration-300"
                      style={{ fontSize: now ? 28 : 18, color: now ? INK : past ? "#8a7b6c" : "#c9bcae" }}
                    >
                      {a.l}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="order-1 md:order-2">
            <div className="relative mx-auto w-full max-w-[min(100%,84vh)] overflow-hidden rounded-[10px] bg-[#EFE7DA]">
              <canvas ref={canvas} className="block h-auto w-full" style={{ aspectRatio: "720/606" }} aria-label="Flexi-Rack being opened, filled, loaded and folded" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={act.l}
                  className="absolute left-3 top-3 rounded-[4px] px-3 py-1.5 text-[14px] font-[600] md:hidden"
                  style={{ background: TAPE, color: INK }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.25 }}
                >
                  {act.l}
                </motion.span>
              </AnimatePresence>
            </div>
            {/* a tape measure as the timeline */}
            <div className="relative mx-auto mt-3 h-[26px] w-full max-w-[min(100%,84vh)] overflow-hidden rounded-[3px]" style={{ background: TAPE }}>
              {Array.from({ length: 70 }, (_, k) => (
                <span key={k} className="absolute top-0 w-px bg-black/60" style={{ left: `${(k / 69) * 100}%`, height: k % 5 === 0 ? 11 : 5 }} />
              ))}
              {ACTS.map((a) => (
                <span key={a.at} className="absolute bottom-1 h-2 w-2 -translate-x-1/2 rounded-full" style={{ left: `${(a.at / (N - 1)) * 100}%`, background: i >= a.at ? INK : "rgba(0,0,0,.25)" }} />
              ))}
              <span className="absolute inset-y-0 left-0 bg-black/15" style={{ width: `${(i / (N - 1)) * 100}%` }} />
            </div>
            <p className="label mt-2 text-center opacity-50">Scroll to play · filmed at 3× speed</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export const flexiRack: CaseStudy = {
  slug: "flexi-rack",
  intro:
    "A wooden rack for plates and utensils that folds flat against the wall when it's empty. The sticks clip into adjustable slots, so a 6 inch quarter plate and a 14 inch thali both stand firm. I built it in the workshop for Manufacturing Processes.",
  facts: [
    ["Course", "Manufacturing Processes"],
    ["Holds", "6 thalis and 6 quarter plates at once"],
    ["Mounts", "2 wall hooks"],
  ],
  hero: { src: ph("p12-25"), alt: "Flexi-Rack, loaded" },
  heroNode: <Hero />,
  skin: {
    paper: "#F4EEE4",
    paper2: "#EFE7DA",
    ink: INK,
    night: "#1d1a18",
    accent: ORANGE,
    accentInk: "#fff",
    display: "'Bricolage Grotesque Variable', sans-serif",
    titleWeight: 750,
    titleTracking: "-0.04em",
    second: "accent",
    motion: "rise",
    radius: "10px",
  },
  chapters: [
    {
      id: "problem",
      a: "One size",
      b: "fits nobody",
      blocks: [
        {
          t: "text",
          lead: true,
          body: ["This is the rack most Indian kitchens have. Point at the numbers to see where it fails."],
        },
        { t: "custom", node: <Faults />, bleed: true },
        {
          t: "text",
          body: [
            "It hurts most if your kitchen is one shelf in a hostel or PG room. The steel racks in shops are built for a family kitchen, need drilling, and get left behind when you move out next year.",
          ],
        },
        { t: "row", items: [{ src: ph("p03-03"), alt: "A small kitchen with a narrow counter" }, { src: ph("p03-04"), alt: "A compact kitchen corner" }] },
      ],
    },
    {
      id: "size",
      a: "Shaped by",
      b: "the plates",
      blocks: [
        { t: "text", body: ["Each part of the rack answers to something it has to hold or somewhere it has to fit. Point at a mark to see the reason."] },
        { t: "custom", node: <Reasons />, bleed: true },
      ],
    },
    {
      id: "workshop",
      a: "In the",
      b: "workshop",
      blocks: [
        { t: "text", body: ["The sticks the plates lean on are wooden dowel strips, and each one went through four steps."] },
        { t: "custom", node: <Workshop />, bleed: true },
      ],
    },
    {
      id: "steel",
      a: "The steel",
      b: "bent",
      blocks: [
        {
          t: "text",
          body: [
            "The sliding rail lets the arm move and lock when the rack folds. I first drew it in Fusion 360 as a steel strip with a slot and a row of holes, and cut it from 2 mm sheet on a CNC fibre laser. The heat from the cut warped the sheet, and every strip came out uneven.",
          ],
        },
        { t: "img", src: ph("p08-14"), alt: "The slotted strip drawn in Fusion 360", caption: "The strip in Fusion 360", size: "full" },
        {
          t: "row",
          items: [
            { src: ph("p08-15"), alt: "Four laser cut strips", caption: "Four strips off the laser" },
            { src: ph("p08-16"), alt: "Holding a warped strip edge on", caption: "Edge on, not flat" },
          ],
        },
      ],
    },
    {
      id: "wood",
      a: "Wood",
      b: "instead",
      blocks: [
        { t: "text", body: ["So the rail became wood too, with a slot and a pin to lock the slant in place. It matches the frame."] },
        { t: "row", items: [{ src: ph("p09-17"), alt: "Wooden slider rail along the frame", caption: "Wooden slider" }, { src: ph("p09-18"), alt: "Close up of the slot and pin lock", caption: "Slot and pin" }] },
        { t: "text", body: ["The sticks click into small clips cut from plastic sheet. Press a stick in and it holds. Pull it out to move it to another slot."] },
        { t: "row", items: [{ src: ph("p11-23"), alt: "Hand showing the plastic clips on the rail", caption: "Plastic clips" }, { src: ph("p11-22"), alt: "Sticks snapped into the clips", caption: "Press, snap" }] },
      ],
    },
    {
      id: "use",
      a: "Use",
      b: "it",
      blocks: [
        { t: "text", body: ["This is the real rack on a wall. Scroll to open it, fill it, load it and fold it away."] },
        { t: "custom", node: <Demo />, bleed: true },
      ],
    },
    {
      id: "result",
      a: "Loaded",
      b: "up",
      blocks: [
        {
          t: "stats",
          items: [
            { v: "6 + 6", l: "thalis and quarter plates at the same time" },
            { v: "6″ to 15″", l: "plates, by moving the sticks" },
            { v: "2", l: "wall hooks to hang it" },
          ],
        },
        { t: "row", items: [{ src: ph("p12-27"), alt: "A big thali standing in the rack" }, { src: ph("p13-29"), alt: "The rack on a hostel room wall" }, { src: ph("p10-21"), alt: "The rack folded flat against the wall" }] },
        { t: "text", body: ["The rack is short for now. A longer version on the same frame would hold a full kitchen's plates."] },
        { t: "img", src: ph("p13-30"), alt: "Mockup of a longer version of the rack loaded with plates", size: "wide", caption: "A longer version, mocked up" },
      ],
    },
  ],
  credits: "Solo project by Siddhesh Nagawade. Manufacturing Processes, IIT Roorkee",
}
