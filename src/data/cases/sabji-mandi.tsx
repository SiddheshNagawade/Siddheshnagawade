import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/sabji-mandi"
const cad = (n: string) => `${F}/cad/${n}.webp`
const field = (n: string) => `${F}/field/${n}.webp`
const sim = (n: string) => `${F}/sim/${n}.webp`

// the stall's own colours: crate green and frame red, straight from the CAD
const GREEN = "#2F6B35"
const RED = "#B5382C"
const INK = "#1E241B"
const SANS = "'Archivo Variable', system-ui, sans-serif"

/* ---- hero: the stall packed and open, as one picture ----------------------------- */

function Hero() {
  return (
    <div className="relative overflow-hidden rounded-[10px] bg-[#EEF0E8] px-4 pt-6 md:px-10 md:pt-8">
      <img loading="lazy" decoding="async" src={`${F}/cover.webp`} alt="The final stall packed into a box on the left and pulled open with its canopy up on the right" className="mx-auto block w-full max-w-[1100px]" />
      <div className="flex justify-between pb-4 text-[12px] font-[600] uppercase tracking-[0.1em] md:pb-6 md:text-[13px]" style={{ color: INK }}>
        <span>Packed for the night</span>
        <span>Open for trade</span>
      </div>
    </div>
  )
}

/* ---- what we saw: one problem at a time, on our own photos ----------------------- */

const SEEN = [
  { img: "IMG_5591", t: "Crates stacked by hand", d: "Each morning the seller builds the display from loose crates, and takes it apart again at night." },
  { img: "IMG_5601", t: "Goods in the lane", d: "Crates and sacks creep 0.5 to 1 m into the aisle. A 2.5 m lane ends up working like a 1 m one." },
  { img: "IMG_5612", t: "Restocking mid trade", d: "Carts and small trucks unload inside the aisles while people are shopping." },
  { img: "IMG_5597", t: "Bikes inside", d: "Two wheelers park right inside the market and take the walking space." },
  { img: "IMG_5604", t: "Dead ends", d: "Waste piles up at the end of side lanes. The stalls behind it go unseen." },
  { img: "IMG_6431", t: "Selling from the ground", d: "At the wholesale mandi many sellers lay produce on sheets in the open sun." },
]

function Seen() {
  const [on, setOn] = useState(0)
  const s = SEEN[on]
  return (
    <div className="grid w-full items-start gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-10">
      <div className="relative overflow-hidden rounded-[10px] bg-black/5" style={{ aspectRatio: "4/3" }}>
        <AnimatePresence initial={false}>
          <motion.img
            key={s.img}
            src={field(s.img)}
            alt={s.t}
            className="absolute inset-0 h-full w-full object-contain"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        </AnimatePresence>
      </div>
      <ol>
        {SEEN.map((x, k) => (
          <li key={x.t}>
            <button
              type="button"
              onMouseEnter={() => setOn(k)}
              onClick={() => setOn(k)}
              className="flex w-full gap-4 border-t border-black/10 py-3 text-left"
            >
              <span className="text-[13px] font-[600] tabular-nums" style={{ color: on === k ? RED : "#a3a89c" }}>
                0{k + 1}
              </span>
              <span>
                <span className="case-display block text-[19px] font-[650] leading-tight tracking-[-0.01em] transition-colors md:text-[21px]" style={{ color: on === k ? INK : "#9aa093" }}>
                  {x.t}
                </span>
                {on === k ? <span className="mt-1 block text-[15px] leading-snug">{x.d}</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ---- the simulator: switch the view on the same run ------------------------------ */

const VIEWS = [
  { k: "sim_d3_agents", t: "People", d: "Each dot is one shopper. Green dots are buying at a stall front. Red dots want to walk on but can't." },
  { k: "sim_d3_stuck", t: "Stuck time", d: "The warm patches show where people stood still the longest. They sit right on the stall fronts." },
  { k: "sim_d2_density", t: "Two rows", d: "In a busier layout the queues spread until the lane is full from side to side." },
]

function SimViews() {
  const [on, setOn] = useState(0)
  const v = VIEWS[on]
  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap gap-2">
        {VIEWS.map((x, k) => (
          <button
            key={x.k}
            type="button"
            onClick={() => setOn(k)}
            className="rounded-full border px-4 py-2 text-[14px] font-[600] transition-colors"
            style={{ borderColor: INK, background: on === k ? INK : "transparent", color: on === k ? "#F4F2EA" : INK }}
          >
            {x.t}
          </button>
        ))}
      </div>
      <div className="relative overflow-hidden rounded-[10px] bg-[#F4F2EA]" style={{ aspectRatio: "940/600" }}>
        <AnimatePresence initial={false}>
          <motion.img
            key={v.k}
            src={sim(v.k)}
            alt={`Mandi Flow Simulator, ${v.t} view`}
            className="absolute inset-0 h-full w-full object-contain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          />
        </AnimatePresence>
      </div>
      <p className="mt-3 min-h-[44px] max-w-[560px] text-[15px] leading-snug">{v.d}</p>
    </div>
  )
}

/* ---- four CAD rounds, each one packed and open ----------------------------------- */

const ROUNDS = [
  {
    n: 1,
    t: "A cabinet of crates",
    did: "Straight from the sketches. A tall sheet cabinet holds nine small crates in a 3 by 3 grid. The crates tilt out of the front and the roof hangs from two hooked poles.",
    why: "The crates were small and the top row sat high, so the display held little and showed less.",
  },
  {
    n: 2,
    t: "Wider and lower",
    did: "The body got wider and shorter. Three long rows of crates replaced the grid, and the roof moved to straight poles with a tilt.",
    why: "The rows still only tipped a little out of the box. From the front, each level hid most of the one below.",
  },
  {
    n: 3,
    t: "Levels that step out",
    did: "Each level now slides forward on rails onto a floor frame, so the three rows form real steps. The canopy grew and folds down behind the stall when packed.",
    why: "The closed sheet body was heavy and hid the sliding parts that needed checking and fixing.",
  },
  {
    n: 4,
    t: "Open frame, folding lid",
    did: "An open red tube frame replaced the sheet body. The canopy splits into hinged leaves that fold flat on top as a lid. A front bar locks every level shut for the night.",
    why: "This is the version we presented.",
  },
]

function Rounds() {
  const [r, setR] = useState(0)
  const [open, setOpen] = useState(true)
  const x = ROUNDS[r]
  const src = cad(`v${x.n}-${open ? "open" : "packed"}`)
  return (
    <div className="grid w-full items-start gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-10">
      <div>
        <div className="relative overflow-hidden rounded-[10px] bg-[#2B303C]" style={{ aspectRatio: "1400/875" }}>
          <AnimatePresence initial={false}>
            <motion.img
              key={src}
              src={src}
              alt={`Round ${x.n} of the stall CAD, ${open ? "open" : "packed"}`}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            />
          </AnimatePresence>
          <div className="absolute bottom-3 left-3 flex overflow-hidden rounded-full bg-white/90 p-1 text-[13px] font-[600]">
            {(["packed", "open"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setOpen(m === "open")}
                className="rounded-full px-4 py-1.5 capitalize transition-colors"
                style={{ background: (m === "open") === open ? GREEN : "transparent", color: (m === "open") === open ? "#fff" : INK }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {ROUNDS.map((y, k) => (
            <button
              key={y.n}
              type="button"
              onClick={() => setR(k)}
              className="overflow-hidden rounded-[6px] border-2 transition-opacity"
              style={{ borderColor: r === k ? RED : "transparent", opacity: r === k ? 1 : 0.6 }}
              aria-label={`Round ${y.n}`}
            >
              <img loading="lazy" decoding="async" src={cad(`v${y.n}-open`)} alt="" className="block w-full" />
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={x.n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          <p className="text-[13px] font-[600] uppercase tracking-[0.1em]" style={{ color: RED }}>
            Round {x.n} of 4
          </p>
          <p className="case-display mt-2 text-[28px] font-[700] leading-tight tracking-[-0.02em] md:text-[34px]">{x.t}</p>
          <p className="mt-3 text-[16px] leading-snug">{x.did}</p>
          <p className="mt-4 border-t border-black/10 pt-3 text-[15px] leading-snug opacity-75">
            <span className="font-[600]">{x.n < 4 ? "Why it changed: " : ""}</span>
            {x.why}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---- the final stall, part by part ----------------------------------------------- */

const PARTS = [
  { x: 52, y: 28, t: "Folding canopy", d: "Two hinged leaves on the poles. Open, they shade the produce. Packed, they fold flat as a lid over the crates." },
  { x: 25, y: 21, t: "Pivot on the pole", d: "The canopy turns on this joint, so one person can swing it up or down." },
  { x: 60, y: 66, t: "Inclined crates", d: "Each crate leans toward the buyer so the produce faces them. The angle stops short of letting vegetables roll out." },
  { x: 47, y: 83, t: "Sliding levels", d: "The three levels run on rails and stop at different depths, so they form steps." },
  { x: 61.5, y: 91, t: "Front locking bar", d: "One bar holds every level shut. Release it and the crates pull out together." },
  { x: 28, y: 72, t: "Tube frame", d: "The red frame carries the whole load and stays fixed while everything else moves." },
]

function Parts() {
  const [on, setOn] = useState(0)
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-10">
      <div className="relative overflow-hidden rounded-[10px]">
        <img loading="lazy" decoding="async" src={cad("v4-open")} alt="Final stall, open, with its parts marked" className="block w-full" />
        {PARTS.map((p, k) => (
          <button
            key={p.t}
            type="button"
            onMouseEnter={() => setOn(k)}
            onClick={() => setOn(k)}
            className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[13px] font-[700] transition-transform"
            style={{ left: `${p.x}%`, top: `${p.y}%`, background: on === k ? RED : "#fff", color: on === k ? "#fff" : INK, boxShadow: "0 4px 14px rgba(0,0,0,.35)" }}
            aria-label={p.t}
          >
            {k + 1}
          </button>
        ))}
      </div>
      <div>
        <AnimatePresence mode="wait">
          <motion.div key={on} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <p className="text-[13px] font-[600] tabular-nums" style={{ color: RED }}>
              0{on + 1} / 0{PARTS.length}
            </p>
            <p className="case-display mt-1 text-[26px] font-[700] leading-tight tracking-[-0.02em] md:text-[30px]">{PARTS[on].t}</p>
            <p className="mt-2 text-[16px] leading-snug">{PARTS[on].d}</p>
          </motion.div>
        </AnimatePresence>
        {on === 4 ? <img loading="lazy" decoding="async" src={cad("lock")} alt="Close up of the locking bar in CAD" className="mt-5 block w-full rounded-[8px]" /> : null}
      </div>
    </div>
  )
}

export const sabjiMandi: CaseStudy = {
  slug: "sabji-mandi",
  intro:
    "Vegetable sellers in Roorkee build their stall from loose crates every morning and pull it apart every night. We spent time in both town mandis, built a crowd simulator to see where the market jams, and designed a stall that slides open from one box.",
  facts: [
    ["Course", "DEC-399 Community Outreach"],
    ["Brief", "CORE-MKT-029, walkable sabji mandis"],
    ["Team", "Two students"],
    ["Live", "sabji-mandi-pi.vercel.app"],
  ],
  hero: { src: `${F}/cover.webp`, alt: "The vegetable stall packed and open" },
  heroNode: <Hero />,
  skin: {
    paper: "#F4F2EA",
    paper2: "#E8E6DC",
    ink: INK,
    night: INK,
    accent: GREEN,
    accentInk: "#fff",
    display: SANS,
    titleWeight: 760,
    titleTracking: "-0.04em",
    second: "accent",
    motion: "rise",
    radius: "10px",
  },
  chapters: [
    {
      id: "mandi",
      a: "At the",
      b: "mandi",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "Roorkee has two mandis. Farmers sell in bulk at the new mandi from 5 AM to noon. Sellers then carry their stock to the old mandi, where the town shops until 9 PM.",
          ],
        },
        { t: "video", src: `${F}/video/mandi.mp4`, poster: `${F}/video/mandi-poster.webp`, loop: true, caption: "The new mandi on our first visit" },
        {
          t: "text",
          body: [
            "We walked both markets with a phone and a notebook. We photographed the lanes and drew the site plan by hand.",
          ],
        },
        {
          t: "row",
          items: [
            { src: field("IMG_6454"), alt: "Hand drawn site plan of the mandi" },
            { src: field("IMG_6455"), alt: "Second hand drawn plan with notes" },
          ],
          caption: "Our site sketches",
        },
      ],
    },
    {
      id: "saw",
      a: "What we",
      b: "saw",
      blocks: [
        { t: "text", body: ["Two groups lose time here. Sellers lose sales when buyers can't reach them, and buyers squeeze through lanes narrowed by goods."] },
        { t: "custom", node: <Seen />, bleed: true },
      ],
    },
    {
      id: "sim",
      a: "Simulating",
      b: "the crowd",
      blocks: [
        {
          t: "text",
          body: [
            "Photos showed us the jams. They couldn't show why a lane locks or which change would help. So we built a crowd simulator that runs in the browser.",
            "You trace the market on a 1 m grid, place stalls and gates, and run shoppers and carts through it. Our trace of the old mandi is 84 by 56 m with 128 stalls.",
          ],
        },
        { t: "img", src: sim("app_editor"), alt: "Simulator editor with the old mandi traced on a grid", size: "wide" },
        {
          t: "text",
          body: [
            "In our runs, people stopped to buy at a stall front and the people behind them had nowhere to go. The jam started at the stall front.",
          ],
        },
        { t: "custom", node: <SimViews />, bleed: true },
        {
          t: "text",
          body: [
            "So the stall had to do two things. It had to keep its goods on its own frame, off the lane. And it had to set up fast, so restocking didn't spill into trading hours.",
          ],
        },
        { t: "img", src: sim("sim_full_ui"), alt: "Full simulator window during a run, with the warning banner and live charts", size: "wide" },
        {
          t: "note",
          text: "Every value in these runs was still a guess, 66 of 66. The tool says so on every screen. It compares layouts. It doesn't predict real numbers.",
        },
        {
          t: "text",
          body: ["We made it for more than this one market. Anyone can trace their own mandi and test a change before moving a single stall. We designed the tool and what it measures, and AI wrote the code. Marking every number as measured, assumed or from a paper was our rule, so a good looking heat map can't pass for proof."],
        },
        {
          t: "steps",
          items: [
            { k: "Trace", d: "Draw any market over a site sketch, with stalls you can move, turn and resize." },
            { k: "Compare", d: "Run two layouts side by side and watch where each one jams." },
            { k: "Share", d: "Send a read only link or a one page report." },
          ],
        },
        { t: "links", items: [{ label: "Try the simulator", href: "https://sabji-mandi-pi.vercel.app", note: "Live in the browser" }] },
      ],
    },
    {
      id: "brief",
      a: "One",
      b: "stall",
      blocks: [
        {
          t: "text",
          body: [
            "Redesigning the whole mandi was too big for one term. We picked the smallest unit that touches both sellers and buyers: one vegetable stall.",
          ],
        },
        {
          t: "pairs",
          heads: ["What we saw", "What the stall does"],
          items: [
            ["Crates rearranged by hand every day", "Crates live inside the stall and pull out like drawers"],
            ["Lower crates hard to reach", "Each level slides out on its own rail"],
            ["Produce hard to see from the lane", "Crates lean toward the buyer"],
            ["Produce and sellers in direct sun", "A canopy that folds out over the display"],
            ["No room to store a stall at night", "Everything folds back into one box"],
          ],
        },
        {
          t: "text",
          body: ["I started on paper. The hooked poles, the sliding crates and the hinged roof all show up here first."],
        },
        {
          t: "row",
          items: [
            { src: `${F}/sketch/crate-grid.webp`, alt: "Pencil sketch: a box of crates on legs with two hooked poles, crates kept in a grid", caption: "First idea: crates kept in a grid inside one box" },
            { src: `${F}/sketch/numbered-parts.webp`, alt: "Pencil sketch with numbered panels that open into stepped crates under a roof", caption: "Panels 1, 2, 3 fold open into steps under a roof" },
          ],
        },
        {
          t: "row",
          items: [
            { src: `${F}/sketch/sliding-baskets.webp`, alt: "Pencil sketch of baskets sliding out of a packed frame", caption: "Baskets slide out like drawers: this became the pull out crates" },
            { src: `${F}/sketch/hinged-shade.webp`, alt: "Pencil sketch of a one piece hinged shade, with a figure for scale", caption: "One piece shade on hinges, checked against a person" },
            { src: `${F}/sketch/canopy-pole.webp`, alt: "Pencil sketch of the canopy pole and its lock, marked in red", caption: "The pole and the lock that holds the shade up" },
          ],
        },
        { t: "text", body: ["Two sketches carried straight into CAD: the drawers became the sliding crate levels, and the hinged shade became the folding canopy."] },
      ],
    },
    {
      id: "rounds",
      a: "Four",
      b: "rounds",
      blocks: [
        { t: "text", body: ["The stall went through four rounds in Fusion 360. Switch between them, and between packed and open."] },
        { t: "custom", node: <Rounds />, bleed: true },
        { t: "text", body: ["Scroll to open the final stall, driven by the real joints in our model: the front cage drops, the crate levels slide out, then the canopy rises and unfolds."] },
        {
          t: "scrub",
          frames: Array.from({ length: 12 }, (_, i) => `${F}/open/open-f${String(i + 1).padStart(2, "0")}.webp`),
          alt: "The final stall opening from a packed box in Fusion 360",
          labels: ["Packed", "Front cage swings down", "Base frame out", "Base frame out", "Bottom crates out", "Middle crates out", "Top crates out", "Canopy rises", "Canopy up", "Canopy unfolds", "Canopy unfolds", "Open for business"],
        },
      ],
    },
    {
      id: "final",
      a: "The final",
      b: "stall",
      blocks: [
        { t: "custom", node: <Parts />, bleed: true },
        {
          t: "text",
          body: ["Release the bar and the three levels come out one after another. Push them back and the stall is a box again."],
        },
        {
          t: "row",
          items: [
            { src: cad("slide-1"), alt: "Stall packed, all levels inside the frame" },
            { src: cad("slide-2"), alt: "Levels partly pulled out" },
            { src: cad("slide-3"), alt: "Levels fully out as steps" },
          ],
          frame: "night",
        },
        {
          t: "steps",
          items: [
            { k: "Bring it packed", d: "The stall arrives folded into one box." },
            { k: "Place it", d: "Set it down on the seller's own spot." },
            { k: "Release the bar", d: "The front lock lets the levels move." },
            { k: "Pull the crates out", d: "Three inclined levels come forward as steps." },
            { k: "Open the canopy", d: "The leaves swing up over the display." },
            { k: "Close at night", d: "Push the crates in and fold the canopy down as a lid." },
          ],
        },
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
            ["Frame", "Steel tube, bent and welded, painted red"],
            ["Crate levels", "Standard plastic vegetable crates, so sellers can use the ones they already own"],
            ["Sliding levels", "Drawer rails under each level, with stops at three depths to form steps"],
            ["Canopy", "Two hinged leaves on a pivot at the pole"],
            ["Front locking bar", "One bar that holds all levels shut for the night"],
          ],
        },
        {
          t: "text",
          body: ["The stall exists in CAD only. Next is one level built full size to test the rails with a real load of vegetables, and the canopy pivot in wind."],
        },
      ],
    },
    {
      id: "before",
      a: "What",
      b: "exists",
      blocks: [
        {
          t: "text",
          body: [
            "We checked four patents for display stands and racks, from 1978 to 2012. Several fold, and some have inclined shelves. None of them has shade built in, which is what sellers at an open mandi need most.",
          ],
        },
        { t: "img", src: cad("v4-side"), alt: "Side view of the final stall, open, showing the stepped crates under the canopy", size: "wide" },
      ],
    },
    {
      id: "learned",
      a: "What I",
      b: "learned",
      blocks: [
        {
          t: "list",
          items: [
            "**A simulator is worth it even when every number is a guess.** It showed us where to look. The fixes still had to come from the field.",
            "**Packed matters as much as open.** Half of a seller's day with a stall is setting it up and closing it.",
          ],
        },
        {
          t: "note",
          text: "The stall exists only in CAD. Next I would build one level at full size and time a real seller setting it up.",
        },
      ],
    },
  ],
  credits: "Team project, DEC-399 Community Outreach, IIT Roorkee",
}
