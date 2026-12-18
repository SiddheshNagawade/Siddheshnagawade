import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"
import { LiquidVideo } from "@/components/site/case/LiquidVideo"
import { EXPO } from "@/lib/motion"
import { cn } from "@/lib/utils"

const U = "/projects/umbrella"
const ph = (n: string) => `${U}/photos/umbrella-${n}.webp`

const NIGHT = "#120F26"
const PINK = "#FF3EC8"
const VIOLET = "#5B4BFF"
const MIST = "#F3EEFF"

const tap = () => {
  try {
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(6)
  } catch {
    /* fine */
  }
}

/* ---- rain, for the whole page ---------------------------------------------- */

function Rain() {
  const drops = Array.from({ length: 46 }, (_, i) => ({
    x: (i * 37.7) % 100,
    d: 0.9 + ((i * 7) % 10) / 8,
    delay: -((i * 13) % 20) / 6,
    h: 40 + ((i * 11) % 60),
    o: 0.07 + ((i * 3) % 10) / 90,
  }))
  return (
    <div className="absolute inset-0 overflow-hidden">
      <style>{`@keyframes um-fall{from{transform:translate3d(0,-20vh,0)}to{transform:translate3d(-4vh,120vh,0)}}`}</style>
      {drops.map((d, i) => (
        <span
          key={i}
          className="fixed top-0 w-px rounded-full"
          style={{
            left: `${d.x}%`,
            height: d.h,
            opacity: d.o,
            background: "linear-gradient(transparent, var(--color-ink))",
            animation: `um-fall ${d.d}s linear ${d.delay}s infinite`,
            transform: "rotate(8deg)",
          }}
        />
      ))}
    </div>
  )
}

/* ---- the opening: a dripping umbrella, and what we made for it -------------- */

function Hero() {
  return (
    <div className="relative grid overflow-hidden rounded-[2rem] md:grid-cols-[1.1fr_1fr]" style={{ background: "#1C1838" }}>
      <div className="relative flex min-h-[46vh] items-center justify-center overflow-hidden p-8">
        <motion.span
          className="absolute aspect-square w-[78%] rounded-full"
          style={{ background: `radial-gradient(circle at 40% 35%, ${PINK}, #B0128A 60%, #3A0B3A)` }}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: EXPO, delay: 0.3 }}
        />
        <motion.img
          src={ph("p41-96")}
          alt="The pink case of the umbrella cover"
          className="relative w-[58%] rounded-[1.4rem] object-contain shadow-[0_30px_80px_rgba(0,0,0,.45)]"
          style={{ aspectRatio: "599 / 800" }}
          initial={{ y: 40, opacity: 0, rotate: -8 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 14, delay: 0.6 }}
        />
        {/* drips falling off the case */}
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute h-3 w-2 rounded-b-full rounded-t-[40%]"
            style={{ left: `${44 + i * 6}%`, top: "72%", background: MIST }}
            animate={{ y: [0, 140], opacity: [0, 0.9, 0], scaleY: [0.6, 1.3, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: 1.4 + i * 0.55, ease: "easeIn" }}
          />
        ))}
      </div>
      <div className="relative min-h-[46vh] overflow-hidden">
        <img loading="lazy" decoding="async" src={ph("p41-97")} alt="Silhouette of the cover hanging from an umbrella handle" className="absolute inset-0 h-full w-full object-contain opacity-90 mix-blend-luminosity" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, #1C1838, transparent 30%), linear-gradient(0deg, ${NIGHT}aa, transparent 40%)` }} />
        <p className="label absolute bottom-5 right-5 text-right text-[#F3EEFF]/70">150 g · clips to the handle</p>
      </div>
    </div>
  )
}

/** A night panel, so the umbrella's own colours sit on the site's paper. */
function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full rounded-[1.6rem] p-5 md:p-9" style={{ background: NIGHT, color: MIST }}>
      {children}
    </div>
  )
}

/* ---- 1. five problems, each with a real photo -------------------------------- */

function Problems() {
  const list = [
    { n: "Dripping", src: ph("p04-05") },
    { n: "Puddles", src: ph("p04-09") },
    { n: "Awkward to carry", src: ph("p04-07") },
    { n: "Drying takes space", src: ph("p04-08") },
    { n: "Takes time", src: ph("p04-06") },
  ]
  const [on, setOn] = useState(0)
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[1fr_1fr] md:gap-12">
      <div className="flex flex-wrap gap-2 md:flex-col md:gap-1">
        {list.map((p, i) => (
          <button
            key={p.n}
            type="button"
            onMouseEnter={() => setOn(i)}
            onClick={() => {
              setOn(i)
              tap()
            }}
            className={cn(
              "text-left transition-all md:text-[clamp(28px,3.4vw,48px)] md:font-[600] md:leading-[1.15] md:tracking-[-0.02em]",
              "rounded-full border px-3 py-1.5 text-[14px] md:rounded-none md:border-0 md:px-0 md:py-0",
              on === i ? "border-[#FF3EC8] text-[#FF3EC8]" : "border-white/20 text-[#F3EEFF]/35 hover:text-[#F3EEFF]/70",
            )}
          >
            {p.n}
          </button>
        ))}
      </div>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.6rem] md:max-h-[70vh]">
        <AnimatePresence mode="popLayout">
          <motion.img
            key={on}
            src={list[on].src}
            alt={list[on].n}
            className="absolute inset-0 h-full w-full object-contain"
            initial={{ clipPath: "circle(0% at 50% 0%)" }}
            animate={{ clipPath: "circle(150% at 50% 0%)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: EXPO }}
          />
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---- 2. what 35 people told us ----------------------------------------------- */

const SURVEY = [
  {
    q: "How do you dry it?",
    unit: "people",
    rows: [
      ["Open it and leave it", 12],
      ["Spin it fast", 10],
      ["Shake it in the air", 9],
      ["Tap it on the floor", 3],
      ["Carry it wet", 2],
    ],
  },
  {
    q: "Where would you keep it?",
    unit: "%",
    rows: [
      ["Built into the umbrella", 40],
      ["A reusable sleeve", 25.7],
      ["A public stand", 17.1],
      ["A plastic cover", 8.6],
      ["Nothing", 8.6],
    ],
  },
  {
    q: "Do you worry about losing it?",
    unit: "%",
    rows: [
      ["Sometimes", 55],
      ["Yes", 36],
      ["No", 9],
    ],
  },
] as const

function Survey() {
  const [q, setQ] = useState(0)
  const cur = SURVEY[q]
  const max = Math.max(...cur.rows.map((r) => r[1]))
  return (
    <div className="w-full rounded-[1.6rem] p-5 md:p-9" style={{ background: NIGHT, color: MIST }}>
      <div className="flex flex-wrap gap-2">
        {SURVEY.map((s, i) => (
          <button
            key={s.q}
            type="button"
            onClick={() => {
              setQ(i)
              tap()
            }}
            className={cn("rounded-full px-3.5 py-1.5 text-[13px] transition-colors", i === q ? "bg-[#FF3EC8] text-[#120F26]" : "bg-white/8 text-[#F3EEFF]/70 hover:bg-white/15")}
          >
            {s.q}
          </button>
        ))}
      </div>
      <div className="mt-7 space-y-3">
        {cur.rows.map(([l, v], i) => (
          <div key={`${q}-${l}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 md:grid-cols-[220px_1fr_60px]">
            <span className="text-[14px] text-[#F3EEFF]/85 md:text-[15px]">{l}</span>
            <span className="text-right text-[14px] tabular-nums text-[#F3EEFF] md:order-3">
              {v}
              {cur.unit === "%" ? "%" : ""}
            </span>
            <div className="col-span-2 mt-1 h-2.5 overflow-hidden rounded-full bg-white/8 md:col-span-1 md:mt-0">
              <motion.div
                className="h-full rounded-full"
                style={{ background: i === 0 ? PINK : VIOLET }}
                initial={{ width: 0 }}
                animate={{ width: `${(v / max) * 100}%` }}
                transition={{ duration: 0.9, ease: EXPO, delay: i * 0.06 }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-[12px] text-[#F3EEFF]/45">A printed survey, 9 questions, about 35 answers near the Architecture department.</p>
    </div>
  )
}

/* ---- 3. asking why until it stops ------------------------------------------- */

const WHYS = [
  { n: "It drips", chain: ["The fabric holds water", "It resists water but isn't waterproof", "Containment adds cost and bulk, so most designs skip it"] },
  { n: "It's hard to carry", chain: ["Wet surfaces are unpleasant to hold", "Water runs onto hands and clothes", "Quick drying and durable is hard to make cheaply"] },
  { n: "Nowhere to put it", chain: ["It leaves a puddle wherever it goes", "Nothing is built in", "Designs focus on folding small"] },
  { n: "Covers get lost", chain: ["They're separate pieces", "They feel like an add on", "Built in systems cost more"] },
]

function Whys() {
  const [b, setB] = useState(0)
  const [depth, setDepth] = useState(1)
  const cur = WHYS[b]
  return (
    <div className="grid w-full gap-6 md:grid-cols-[auto_1fr] md:gap-12">
      <div className="flex flex-wrap gap-2 md:flex-col">
        {WHYS.map((w, i) => (
          <button
            key={w.n}
            type="button"
            onClick={() => {
              setB(i)
              setDepth(1)
              tap()
            }}
            className={cn("rounded-2xl px-4 py-2.5 text-left text-[14px] transition-colors md:text-[15px]", i === b ? "bg-[#F3EEFF] text-[#120F26]" : "bg-white/6 text-[#F3EEFF]/70 hover:bg-white/12")}
          >
            {w.n}
          </button>
        ))}
      </div>
      <div className="relative">
        {cur.chain.slice(0, depth).map((c, i) => (
          <motion.div key={`${b}-${i}`} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EXPO }} className="flex gap-4" style={{ paddingLeft: `${i * 6}%` }}>
            <div className="flex flex-col items-center">
              <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-[700]" style={{ background: i === depth - 1 ? PINK : "#2A2550", color: i === depth - 1 ? NIGHT : MIST }}>
                {i + 1}
              </span>
              {i < depth - 1 ? <span className="w-px flex-1 bg-white/15" /> : null}
            </div>
            <div className="pb-6">
              <p className="label text-[#F3EEFF]/45">Why?</p>
              <p className="mt-1 text-[17px] leading-snug md:text-[20px]">{c}</p>
            </div>
          </motion.div>
        ))}
        {depth < cur.chain.length ? (
          <button type="button" onClick={() => (setDepth(depth + 1), tap())} className="ml-11 rounded-full border border-[#FF3EC8] px-4 py-1.5 text-[13px] text-[#FF3EC8] transition-colors hover:bg-[#FF3EC8] hover:text-[#120F26]">
            Ask why again
          </button>
        ) : (
          <p className="ml-11 text-[13px] text-[#F3EEFF]/50">That's the root.</p>
        )}
      </div>
    </div>
  )
}

/* ---- 4. three ideas, one pick ----------------------------------------------- */

function Concepts() {
  const list = [
    { n: "Umbrella wiper", sub: "A clamp on tube with sponge inside. Spin it to wipe.", good: "Most portable and durable", bad: "Another loose part", src: ph("p22-51") },
    { n: "abZZORber", sub: "A ring with sponge that you pull down the closed umbrella.", good: "Easiest to make", bad: "Least nice to look at", src: ph("p23-55") },
    { n: "Folding cover", sub: "A sleeve that lives on the handle and pulls up over the umbrella.", good: "Best at stopping drips, and it can't get lost", bad: "Folding could wear out", src: ph("p24-57"), pick: true },
  ]
  const [on, setOn] = useState(2)
  return (
    <div className="grid w-full grid-cols-3 gap-2 md:gap-5">
      {list.map((c, i) => (
        <motion.button
          key={c.n}
          type="button"
          onMouseEnter={() => setOn(i)}
          onClick={() => (setOn(i), tap())}
          className="relative overflow-hidden rounded-[1.4rem] bg-[#F3EEFF] text-left text-[#120F26]"
          animate={{ y: on === i ? -8 : 0, opacity: on === i ? 1 : 0.6 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        >
          <img src={c.src} alt={`${c.n} sketch`} className="block aspect-[3/4] w-full object-contain mix-blend-multiply" loading="lazy" />
          {c.pick ? <span className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-[700] uppercase md:text-[11px]" style={{ background: PINK }}>chosen</span> : null}
          <div className="p-3 md:p-5">
            <p className="text-[13px] font-[700] md:text-[18px]">{c.n}</p>
            <AnimatePresence initial={false}>
              {on === i ? (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <p className="mt-1 text-[12px] leading-snug opacity-70 md:text-[14px]">{c.sub}</p>
                  <p className="mt-2 text-[12px] md:text-[13px]">
                    <span className="font-[700] text-[#0F8A4B]">+</span> {c.good}
                  </p>
                  <p className="text-[12px] md:text-[13px]">
                    <span className="font-[700] text-[#C21C6B]">−</span> {c.bad}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </motion.button>
      ))}
    </div>
  )
}

/* ---- 5. paper and patience ---------------------------------------------------- */

function Attempts() {
  const tries = [
    { t: "Paper", m: "hope" },
    { t: "Paper", m: "hope" },
    { t: "Paper", m: "hope" },
    { t: "Paper", m: "hope" },
    { t: "Paper", m: "less hope" },
    { t: "Paper", m: "less hope" },
    { t: "OHP sheet", m: "no luck" },
    { t: "Book cover", m: "no luck" },
    { t: "Rings + fabric", m: "it works", win: true },
  ]
  return (
    <motion.div className="w-full" initial="off" whileInView="on" viewport={{ once: true, amount: 0.4 }}>
      <div className="grid grid-cols-9 gap-1.5 md:gap-3">
        {tries.map((t, i) => (
          <motion.div
            key={i}
            variants={{ off: { opacity: 0, y: 20, rotate: 0 }, on: { opacity: 1, y: 0, rotate: t.win ? 0 : (i % 2 ? 4 : -4) } }}
            transition={{ duration: 0.5, ease: EXPO, delay: i * 0.12 }}
            className="flex flex-col items-center"
          >
            <span
              className="grid aspect-square w-full place-items-center rounded-full text-[11px] font-[700] md:text-[16px]"
              style={{ background: t.win ? PINK : "transparent", color: t.win ? NIGHT : "#F3EEFF88", boxShadow: t.win ? "none" : "inset 0 0 0 1.5px #F3EEFF33" }}
            >
              {t.win ? "✓" : i + 1}
            </span>
            <span className="mt-2 hidden text-center text-[11px] leading-tight text-[#F3EEFF]/55 md:block">{t.t}</span>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <figure>
          <img src={ph("p32-74")} alt="Yoshimura fold tries in paper" className="block aspect-[4/3] w-full rounded-[1.2rem] object-contain bg-white/5" loading="lazy" />
          <figcaption className="label mt-2 text-[#F3EEFF]/50">The origami fold, in paper</figcaption>
        </figure>
        <figure>
          <img src={ph("p27-65")} alt="A paper lantern, the idea we switched to" className="block aspect-[4/3] w-full rounded-[1.2rem] object-contain bg-white/5" loading="lazy" />
          <figcaption className="label mt-2 text-[#F3EEFF]/50">What we switched to: a lantern</figcaption>
        </figure>
      </div>
    </motion.div>
  )
}

export const umbrella: CaseStudy = {
  slug: "umbrella",
  intro:
    "Walk indoors on a rainy day and your umbrella drips everywhere. We surveyed 35 people, asked why five times, tried three ideas, and built a cover that clips to the handle and pulls up over a wet umbrella.",
  facts: [
    ["Team", "Rutuja & Siddhesh"],
    ["Course", "DEC 102, Introduction to Design"],
    ["Mentors", "Prof. Ranjit Konkar & Prof. Apurbba Kumar Sharma"],
    ["Made with", "3D printing, sewing, metal rings"],
  ],
  hero: { src: ph("p41-96"), alt: "The umbrella cover" },
  heroNode: <Hero />,
  backdrop: <Rain />,
  skin: {
    paper: NIGHT,
    paper2: "#1C1838",
    ink: MIST,
    night: "#0B0919",
    accent: PINK,
    accentInk: NIGHT,
    muted: "#A79FC9",
    display: "'Outfit Variable', sans-serif",
    titleWeight: 600,
    titleTracking: "-0.04em",
    second: "accent",
    motion: "blur",
    radius: "1.4rem",
    dark: true,
  },
  chapters: [
    {
      id: "film",
      a: "Then you",
      b: "walk in",
      blocks: [
        { t: "text", lead: true, body: ["We acted out the problem first. Forty four seconds, filmed on campus."] },
        { t: "custom", node: <LiquidVideo src={`${U}/video/problem-skit.mp4`} poster={`${U}/video/poster.webp`} tint="#1C1838" label="The problem, acted out by us" />, bleed: true },
        { t: "custom", node: (
            <Panel>
              <Problems />
            </Panel>
          ),
          bleed: true },
      ],
    },
    {
      id: "asking",
      a: "Asking",
      b: "around",
      blocks: [
        {
          t: "text",
          body: [
            "We printed a 9 question survey with sketches of existing products, so people could react to real options. Then we stood near the Architecture department and asked students and security guards alike.",
          ],
        },
        {
          t: "row",
          items: [
            { src: ph("p07-16"), alt: "Talking to a security guard with the survey" },
            { src: ph("p08-24"), alt: "Students filling in the survey" },
            { src: ph("p08-22"), alt: "A guard filling in the survey" },
          ],
        },
        { t: "custom", node: <Survey /> },
        { t: "text", body: ["People keep their umbrella with them because public stands feel unsafe. They want something built in, fast to dry and small. Separate covers get lost."] },
      ],
    },
    {
      id: "why",
      a: "Why,",
      b: "why, why",
      blocks: [
        { t: "text", body: ["We took each complaint and kept asking why until the answer was about how umbrellas are made. Pick one and dig."] },
        { t: "custom", node: (
            <Panel>
              <Whys />
            </Panel>
          ),
          bleed: true },
        {
          t: "text",
          body: ["Six products already try. Sleeves, stands, a drying machine, a zip pouch. The zip pouch came closest, but it takes several steps, and nothing was built into the umbrella."],
        },
        {
          t: "strip",
          tall: true,
          items: [
            { src: ph("p16-40"), alt: "Zip pouch cover" },
            { src: ph("p16-41"), alt: "Handle mounted cover" },
            { src: ph("p16-42"), alt: "Public umbrella stand" },
            { src: ph("p16-43"), alt: "Umbrella wrapping machine" },
            { src: ph("p16-44"), alt: "Plastic umbrella sleeves" },
          ],
          caption: "What already exists",
        },
      ],
    },
    {
      id: "ideas",
      a: "Three",
      b: "ideas",
      blocks: [
        { t: "text", body: ["Our goal: a cover for medium umbrellas that dries them and stays attached. We sketched with Crazy Eights, then scored three ideas."] },
        { t: "custom", node: <Concepts />, bleed: true },
      ],
    },
    {
      id: "paper",
      a: "Paper and",
      b: "patience",
      blocks: [
        {
          t: "text",
          body: ["The folding cover was meant to use a Yoshimura origami fold. We tried it six times in paper, then in OHP sheet and book cover plastic. It never held. So we borrowed from a paper lantern: stacked rings with fabric between them."],
        },
        { t: "custom", node: (
            <Panel>
              <Attempts />
            </Panel>
          ) },
      ],
    },
    {
      id: "making",
      a: "Making",
      b: "it",
      blocks: [
        {
          t: "text",
          body: [
            "We drafted it with measurements, modelled the case in CAD and 3D printed it. The outside is fabric cut from an old umbrella, so it doesn't leak. The inside is cotton, to soak up water. We hammered the metal rings into shape at the Tinkering Lab and stitched the rest by hand.",
          ],
        },
        {
          t: "strip",
          items: [
            { src: ph("p35-81"), alt: "Measured drafting", caption: "Drafting" },
            { src: ph("p36-82"), alt: "CAD of the case", caption: "CAD" },
            { src: ph("p37-85"), alt: "Cutting fabric", caption: "Cutting" },
            { src: ph("p38-86"), alt: "Sewing the sleeve", caption: "Sewing" },
            { src: ph("p39-90"), alt: "Cutting umbrella fabric", caption: "Old umbrella fabric" },
            { src: ph("p40-92"), alt: "Hammering a metal ring", caption: "Hammering rings" },
            { src: ph("p40-95"), alt: "Working at the Tinkering Lab", caption: "Tinkering Lab" },
          ],
        },
      ],
    },
    {
      id: "final",
      a: "On the",
      b: "handle",
      blocks: [
        {
          t: "stats",
          items: [
            { v: "150 g", l: "in total" },
            { v: "Low force", l: "to collapse, so anyone can use it" },
            { v: "Built in", l: "so there's nothing to lose" },
          ],
        },
        {
          t: "row",
          items: [
            { src: ph("p42-100"), alt: "Holding the cover's case" },
            { src: ph("p42-98"), alt: "The cover hanging from the wrist strap" },
            { src: ph("p42-99"), alt: "The sleeve pulled over a closed umbrella" },
          ],
        },
        { t: "text", body: ["We checked that it doesn't get in the way of opening and closing the umbrella, and that it takes little force to collapse."] },
        { t: "row", items: [{ src: ph("p46-103"), alt: "Testing the pull up mechanism" }, { src: ph("p47-104"), alt: "Testing that the umbrella still works" }] },
        {
          t: "list",
          items: ["The sleeve fits medium umbrellas only.", "We tested it ourselves, not with the people we surveyed.", "Next: a moulded case instead of a printed one, to make it smaller."],
        },
      ],
    },
    {
      id: "refined",
      a: "The refined",
      b: "design",
      blocks: [
        {
          t: "text",
          body: [
            "After the course I took our own next step further and modelled a refined version in Fusion 360. It is a design proposal, not built or tested yet.",
            "The case gets slimmer, 60 × 40 mm instead of about 70 mm, as two moulded shells. A snap clip grips the shaft just above the handle. Six drain holes let water out of the case, the strap loop is moulded in, and a pull tab on the top ring makes the sleeve easy to grab with wet hands.",
          ],
        },
        {
          t: "scrub",
          frames: Array.from({ length: 12 }, (_, i) => `${U}/refined/fold/fold-f${String(i + 1).padStart(2, "0")}.webp`),
          alt: "The refined cover's sleeve folding down into its case",
          labels: ["Sleeve pulled up", "Folding down", "Folding down", "Folding down", "Rings stacking", "Rings stacking", "Rings stacking", "Rings stacking", "Almost in", "Almost in", "Into the case", "Packed"],
        },
        {
          t: "row",
          items: [
            { src: `${U}/refined/hero.webp`, alt: "Refined cover pulled over a closed umbrella", caption: "Pulled over a closed umbrella" },
            { src: `${U}/refined/collapsed.webp`, alt: "Refined cover folded into its case on the handle", caption: "Folded away on the handle" },
          ],
        },
        { t: "img", src: `${U}/refined/exploded.webp`, alt: "Exploded view: clip, two case shells, sleeve on rings, top ring with pull tab", size: "wide", caption: "Clip, two moulded case shells, sleeve on rings, top ring with pull tab" },
      ],
    },
  ],
  credits: "Rutuja & Siddhesh Nagawade. Mentors: Prof. Ranjit Konkar & Prof. Apurbba Kumar Sharma, IIT Roorkee",
}
