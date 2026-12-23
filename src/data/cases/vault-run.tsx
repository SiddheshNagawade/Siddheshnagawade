import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import type { CaseStudy } from "./types"

const V = "/projects/vault-run"
const ph = (n: string) => `${V}/photos/vault-run-${n}.webp`

// the poster's own colours: sky blue, dark wood, cream, mustard
const WOOD = "#3B1A16"
const CREAM = "#FFE8BC"
const MUSTARD = "#F5C542"
const ROUND = "'Baloo 2 Variable', sans-serif"

/* ---- text beside a picture ------------------------------------------------------ */

function Side({ img, alt, children, flip, caption }: { img: string; alt: string; children: ReactNode; flip?: boolean; caption?: string }) {
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-2 md:gap-12">
      <figure className={flip ? "md:order-2" : ""}>
        <img src={img} alt={alt} loading="lazy" className="mx-auto max-h-[72vh] w-auto rounded-[1rem]" />
        {caption ? <figcaption className="mt-2 text-[13px] opacity-60">{caption}</figcaption> : null}
      </figure>
      <div className="max-w-[460px] text-[17px] leading-relaxed">{children}</div>
    </div>
  )
}

/* ---- play a round: the real Fusion frames of the door coming down ---------------- */

const DOOR = Array.from({ length: 14 }, (_, i) => `${V}/door/door-f${String(i + 1).padStart(2, "0")}.webp`)
const LEVELS = [
  { s: 30, t: 3 },
  { s: 60, t: 6 },
  { s: 90, t: 9 },
]

function MemoryRound() {
  const [lv, setLv] = useState(1)
  const [f, setF] = useState(0)
  const [running, setRunning] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const L = LEVELS[lv]
  const last = DOOR.length - 1

  // the frames are lazy <img>s below, so they load only as the block nears
  useEffect(() => () => window.clearInterval(timer.current), [])

  const drop = () => {
    window.clearInterval(timer.current)
    setRunning(true)
    setF(0)
    const start = performance.now()
    timer.current = window.setInterval(() => {
      const done = (performance.now() - start) / (L.t * 1000)
      if (done >= 1) {
        window.clearInterval(timer.current)
        setF(last)
        setRunning(false)
      } else setF(Math.floor(done * last))
    }, 50)
  }
  const left = Math.round(L.s * (1 - f / last))
  const phase = f === 0 ? "look" : f === last ? "shut" : "closing"

  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:gap-12">
      <figure>
        <div className="relative mx-auto w-full max-w-[min(100%,52vh)] overflow-hidden rounded-[1rem] bg-white" style={{ aspectRatio: "904/1335" }}>
          {DOOR.map((src, i) => (
            <img loading="lazy" decoding="async" key={src} src={src} alt={i === 0 ? "Vault Run in Fusion 360 with the door raised" : ""} className="absolute inset-0 h-full w-full object-contain" style={{ opacity: i === f ? 1 : 0 }} />
          ))}
        </div>
        <figcaption className="mt-2 text-center text-[13px] opacity-60">Frames from our Fusion 360 model. The door, its steel weight and the cord move down 212 mm.</figcaption>
      </figure>
      <div>
        <p className="text-[13px] uppercase tracking-[0.1em] opacity-60">Try a round</p>
        <AnimatePresence mode="wait">
          <motion.p key={phase} className="mt-2 text-[30px] leading-tight md:text-[38px]" style={{ fontFamily: ROUND, fontWeight: 700 }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {phase === "look" ? "Look at the maze. Find the way out." : phase === "closing" ? "The door is coming down." : "Now the path lives in your head."}
          </motion.p>
        </AnimatePresence>
        <p className="mt-3 max-w-[440px] text-[16px] leading-snug opacity-75">
          The door is frosted red acrylic. You can still see the ball through it, but not the walls. Pick a time and drop the door, or drag the slider to step through it.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {LEVELS.map((l, i) => (
            <button
              key={l.s}
              type="button"
              disabled={running}
              onClick={() => {
                setLv(i)
                setF(0)
              }}
              className="rounded-full px-4 py-2 text-[15px] font-[600] transition-opacity disabled:opacity-40"
              style={{ background: i === lv ? WOOD : CREAM, color: i === lv ? CREAM : WOOD, fontFamily: ROUND }}
            >
              {l.s} sec
            </button>
          ))}
          <span className="ml-2 text-[28px] tabular-nums" style={{ fontFamily: ROUND, fontWeight: 700 }}>
            {left}s
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={last}
          value={f}
          disabled={running}
          onChange={(e) => setF(Number(e.target.value))}
          aria-label="Door position"
          className="mt-5 w-full max-w-[440px]"
          style={{ accentColor: WOOD }}
        />
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={drop} disabled={running} className="rounded-full px-5 py-2.5 text-[14px] font-[600] disabled:opacity-50" style={{ background: MUSTARD, color: WOOD }}>
            Drop the door
          </button>
          <button type="button" onClick={() => setF(0)} disabled={running || f === 0} className="rounded-full px-5 py-2.5 text-[14px] font-[600] disabled:opacity-40" style={{ border: `1.5px solid ${WOOD}`, color: WOOD }}>
            Lift it
          </button>
        </div>
        <p className="mt-3 text-[13px] opacity-55">Played here 10 times faster than on the toy.</p>
      </div>
    </div>
  )
}

/* ---- the parts, pointed out on the studio render ------------------------------- */

const PARTS = [
  { x: 48, y: 18, t: "Pulleys", d: "Printed pulleys on bearings carry the cord from the door, over the top, down to the spool on the clock side." },
  { x: 40, y: 36, t: "The door", d: "3 mm frosted red acrylic. Its own weight is the only power in the toy. Lift it to wind up the next round." },
  { x: 41, y: 66, t: "The maze", d: "3D printed PLA behind clear acrylic. A steel ball runs inside and follows a magnet in the stylus. The maze plate swaps out." },
  { x: 63, y: 46, t: "Flywheel", d: "Three laminated MDF discs. A link from the pendulum keeps it turning, so the motion stays smooth." },
  { x: 64, y: 61, t: "Escape wheel", d: "A toothed wheel on the spool. A pawl lets it turn one tooth per swing, so the door steps down instead of falling." },
  { x: 73, y: 74, t: "Pendulum bob", d: "A printed weight that slides on the pendulum arm. Higher means a shorter swing and a faster clock." },
]

function Parts() {
  const [on, setOn] = useState(0)
  const p = PARTS[on]
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:gap-12">
      <div className="relative mx-auto w-full max-w-[min(100%,56vh)] overflow-hidden rounded-[1rem]" style={{ background: "#F3F2EE", aspectRatio: "1600/2000" }}>
        <img src={`${V}/cad/hero.webp`} alt="Studio render of the Vault Run assembly from Fusion 360" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        {PARTS.map((q, i) => (
          <button
            key={q.t}
            type="button"
            aria-label={q.t}
            onClick={() => setOn(i)}
            onMouseEnter={() => setOn(i)}
            className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[14px] font-[700] transition-transform"
            style={{
              left: `${q.x}%`,
              top: `${q.y}%`,
              background: i === on ? MUSTARD : CREAM,
              color: WOOD,
              boxShadow: "0 0 0 3px rgba(59,26,22,.85)",
              transform: `translate(-50%,-50%) scale(${i === on ? 1.2 : 1})`,
              fontFamily: ROUND,
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div>
        <p className="text-[13px] uppercase tracking-[0.1em] opacity-60">
          Part {on + 1} of {PARTS.length}
        </p>
        <AnimatePresence mode="wait">
          <motion.div key={p.t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="mt-2 text-[32px] leading-tight md:text-[40px]" style={{ fontFamily: ROUND, fontWeight: 700 }}>
              {p.t}
            </p>
            <p className="mt-3 max-w-[440px] text-[16px] leading-snug">{p.d}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 flex flex-wrap gap-2">
          {PARTS.map((q, i) => (
            <button
              key={q.t}
              type="button"
              onClick={() => setOn(i)}
              className="rounded-full px-3 py-1.5 text-[13px] font-[600]"
              style={{ background: i === on ? WOOD : "transparent", color: i === on ? CREAM : WOOD, border: `1.5px solid ${WOOD}` }}
            >
              {q.t}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---- the real laser cutting sheets, drawn from our DXF --------------------------- */

const SHEETS = [
  { k: "mdf5-a", t: "5 mm MDF", d: "The stand, the box walls with their finger joints, and the plate that holds the clock. Sheet 1 of 2.", r: "1760/1132" },
  { k: "mdf3", t: "3 mm MDF", d: "The clock: three flywheel discs, two escape wheels, the pawls and the pendulum arms. Discs are cut in layers and glued.", r: "1760/581" },
  { k: "acrylic", t: "3 mm acrylic", d: "The frosted red door on the left, with slots for its cord plate. The clear front window on the right.", r: "1760/708" },
]

function Sheets() {
  const [on, setOn] = useState(0)
  const s = SHEETS[on]
  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2">
        {SHEETS.map((q, i) => (
          <button
            key={q.k}
            type="button"
            onClick={() => setOn(i)}
            className="rounded-full px-4 py-2 text-[14px] font-[600]"
            style={{ background: i === on ? WOOD : "transparent", color: i === on ? CREAM : WOOD, border: `1.5px solid ${WOOD}`, fontFamily: ROUND }}
          >
            {q.t}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.figure key={s.k} className="mt-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <img loading="lazy" decoding="async" src={`${V}/cut/${s.k}.webp`} alt={`Laser cutting layout for ${s.t}`} className="block w-full rounded-[1rem]" style={{ aspectRatio: s.r }} />
          <figcaption className="mt-3 max-w-[620px] text-[16px] leading-snug">{s.d}</figcaption>
        </motion.figure>
      </AnimatePresence>
    </div>
  )
}

/* ---- the case ------------------------------------------------------------------- */

export const vaultRun: CaseStudy = {
  slug: "vault-run",
  intro:
    "A maze toy for kids aged 7 and up, made with one teammate for a course on mechanisms. You look at the maze, then a frosted door slides down over it. A falling weight and a clock pendulum set how fast it closes, with no batteries.",
  facts: [
    ["Team", "Two students"],
    ["Course", "Product Modelling and Simulation"],
    ["Made with", "Fusion 360, laser cutting, 3D printing"],
  ],
  hero: { src: `${V}/cover.webp`, alt: "Studio render of Vault Run from our Fusion 360 model: a maze box with a red door and a pendulum clock on its side", ratio: "1600/1100" },
  skin: {
    paper: "#FBF6EC",
    paper2: "#E4F3FB",
    ink: WOOD,
    night: "#2A1410",
    accent: MUSTARD,
    accentInk: WOOD,
    muted: "#7A5A4E",
    display: ROUND,
    titleWeight: 700,
    titleTracking: "-0.02em",
    second: "accent",
    motion: "drop",
    radius: "1rem",
  },
  chapters: [
    {
      id: "brief",
      a: "The",
      b: "brief",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "The course asked for a toy built around one basic mechanism. The mechanism had to run the toy. A moving part added for show would not count.",
            "We had to model every part, simulate the motion, and build a working prototype with laser cutting and 3D printing.",
          ],
        },
        {
          t: "text",
          body: [
            "We started with puzzle toys kids already own. Most keep time with something separate, like a sand timer sitting beside the board. The timer has nothing to do with the game.",
            "Magnetic bead mazes are popular. Kids push beads along with a magnetic stylus. But nothing ever hurries them, so a round can drag on.",
          ],
        },
        {
          t: "row",
          items: [
            { src: ph("p02-02"), alt: "A wooden magnetic bead maze for kids" },
            { src: ph("p02-03"), alt: "How a bead maze is played, in three steps" },
          ],
          caption: "Bead mazes we looked at. These are store product photos, not our work.",
        },
        { t: "quote", text: "Can a mechanism be the clock and the opponent at once?", by: "The question we started with" },
      ],
    },
    {
      id: "lava",
      a: "Floor is",
      b: "lava",
      blocks: [
        {
          t: "custom",
          node: (
            <Side img={ph("p03-06")} alt="First concept sketch: weight, pulley, maze and stand" caption="Our first sketch: weight, pulley, maze, stand.">
              <p>Our first idea was a chase. A vertical maze stands on a base, with a weight and a pulley above it.</p>
              <p className="mt-4">You steer a steel ball behind clear acrylic with a magnetic stylus. A metal shield slides down from the top and slowly covers the maze.</p>
              <p className="mt-4">If the shield reaches the ball, it breaks the magnet's grip. The ball drops and the run ends.</p>
              <p className="mt-4">The shield's own weight powers its fall. A clock escapement keeps that fall slow and even.</p>
            </Side>
          ),
        },
      ],
    },
    {
      id: "clock",
      a: "A clock you",
      b: "can watch",
      blocks: [
        {
          t: "text",
          body: [
            "A falling weight on its own would drop in a second. An escapement stops that. It lets a toothed wheel turn one tooth at a time, once per swing of a pendulum.",
            "We set up the whole escapement in Fusion 360 with working joints. That let us drive the motion on screen and check it before cutting a single part.",
          ],
        },
        { t: "text", body: ["Scroll to let the door down 212 mm over the maze, as in our Fusion model. On the toy, the pendulum lets it through one tick at a time."] },
        {
          t: "scrub",
          frames: DOOR,
          alt: "The Vault Run door coming down in our Fusion 360 model",
          labels: ["Door up, maze open", "First tick", "Ticking down", "Ticking down", "A quarter down", "A quarter down", "Ticking down", "Halfway", "Halfway", "Ticking down", "Three quarters", "Three quarters", "Almost shut", "Door shut"],
        },
        { t: "video", src: `${V}/escapement.mp4`, poster: `${V}/escapement.webp`, loop: true, size: "wide", ratio: "16/9", caption: "The escapement simulation in Fusion 360. Full view on the left, close up of the escape wheel on the right." },
        {
          t: "steps",
          items: [
            { k: "Weight", d: "The door hangs on a cord wound around a spool. Its weight turns the spool." },
            { k: "Escape wheel", d: "A 12 tooth wheel on the spool. Left alone it would spin freely." },
            { k: "Pawl", d: "A rocking lever catches one tooth at a time, so the wheel moves in small steps." },
            { k: "Pendulum", d: "Its steady swing rocks the pawl. One swing, one tick." },
          ],
        },
        {
          t: "custom",
          node: (
            <Side img={`${V}/cad/exploded.webp`} alt="Exploded render of the clock side: flywheel discs, escape wheels, pawl, pendulum arms and printed hubs" flip caption="The clock side, pulled apart in our Fusion model.">
              <p>The pendulum sets the speed. The weight only gives the push.</p>
              <p className="mt-4">That matters for a toy. Every round runs at the same pace, so a kid can compare one run with the last.</p>
              <p className="mt-4">The whole clock sits on the side of the toy, out in the open. Kids can see why the door moves.</p>
            </Side>
          ),
        },
      ],
    },
    {
      id: "memory",
      a: "From chase to",
      b: "memory",
      blocks: [
        {
          t: "text",
          lead: true,
          body: ["Halfway through, we changed what the falling shield does. It stopped chasing the ball and started hiding the maze."],
        },
        {
          t: "text",
          body: [
            "In the chase, the timer only pushed kids to move faster. We wanted the toy to work on planning and spatial memory, the goals we had set for ages 7 and up.",
            "So the shield became a frosted door. You study the maze while it is open. Once the door closes you can still see the ball, but not the walls. You steer from memory.",
          ],
        },
        {
          t: "pairs",
          heads: ["Floor is lava", "Vault Run"],
          items: [
            ["A metal shield chases the ball down", "A frosted door hides the maze"],
            ["Caught ball drops and you lose", "You keep going, guided by memory"],
            ["Rewards fast hands", "Rewards looking ahead"],
          ],
        },
        { t: "custom", node: <MemoryRound /> },
      ],
    },
    {
      id: "levels",
      a: "One clock,",
      b: "three levels",
      blocks: [
        {
          t: "text",
          body: [
            "A pendulum's swing time depends on its length: T = 2π√(L/g). A shorter pendulum ticks faster, so the door closes sooner.",
            "That gave us difficulty without any extra parts. Slide the bob up the arm for a harder round. The maze card also swaps out, so one clock serves many mazes.",
          ],
        },
        {
          t: "stats",
          items: [
            { v: "30 s", l: "Hard" },
            { v: "60 s", l: "Medium" },
            { v: "90 s", l: "Easy" },
          ],
        },
      ],
    },
    {
      id: "build",
      a: "The",
      b: "build",
      blocks: [
        {
          t: "text",
          body: [
            "We modelled the whole toy in Fusion 360, from V1 to V11 of the assembly, until the frame, maze and clock fit together.",
            "The frame is laser cut MDF. The maze and the small clock parts are 3D printed in PLA. The stylus hides its magnet in a rounded grip, and the ball stays sealed behind acrylic, so there are no small loose parts.",
          ],
        },
        { t: "custom", node: <Parts /> },
        { t: "img", src: `${V}/cad/mazes.webp`, alt: "Two maze plates rendered side by side: the first with orange pads, the later one with a simpler layout", size: "wide", caption: "Two maze plates from the model. The maze plate slides out, so one clock serves many mazes." },
      ],
    },
    {
      id: "cut",
      a: "Cut and",
      b: "printed",
      blocks: [
        {
          t: "text",
          body: [
            "Every flat part came out of the model as a laser cutting layout on A2 sheets. These are our real cutting files, drawn straight from the DXF.",
            "We nested the parts by material: 5 mm MDF for the stand and box, 3 mm MDF for the clock, 3 mm acrylic for the door and window, and one steel strip as extra weight on the door.",
          ],
        },
        { t: "custom", node: <Sheets />, bleed: true },
        {
          t: "text",
          body: ["Round and small parts were 3D printed in PLA: the spool, pulleys, bearing hubs, axle posts, the pendulum bob and the maze plates."],
        },
        {
          t: "row",
          items: [
            { src: `${V}/print/parts.webp`, alt: "All the 3D printed parts of the clock laid out on one print plate", caption: "The full print plate for the clock" },
            { src: `${V}/print/maze1.webp`, alt: "The first maze plate as printed, with holes the ball can fall through", caption: "Maze plate 1. The holes are where the ball can drop." },
          ],
        },
        {
          t: "stats",
          items: [
            { v: "506 mm", l: "Tall" },
            { v: "~2 kg", l: "Weight" },
            { v: "0", l: "Batteries or electronics" },
            { v: "7+", l: "Age" },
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
          heads: ["Part", "Material and process"],
          items: [
            ["Stand, box walls, clock plate", "5 mm MDF, laser cut on two A2 sheets, finger joints glued"],
            ["Flywheel, escape wheels, pawls, pendulum arms", "3 mm MDF, laser cut, discs laminated in layers"],
            ["Door and front window", "3 mm acrylic, laser cut: frosted red door, clear window"],
            ["Extra door weight", "Steel strip, 145 × 20 × 5 mm"],
            ["Spool, pulleys, hubs, axle posts, bob, maze plates", "PLA, 3D printed"],
            ["Bought parts", "625ZZ bearings, E clips, 3 mm dowel pins, cord"],
          ],
        },
        {
          t: "text",
          body: ["Every flat part came straight from the Fusion model as a cutting file, and every round part as a print file. Bearings sit in the printed pulleys so the cord runs freely and the door's weight is enough to drive the clock."],
        },
      ],
    },
    {
      id: "built",
      a: "We",
      b: "built it",
      blocks: [
        {
          t: "text",
          body: [
            "Then we cut, glued and assembled it. The MDF parts came off the laser in flat sheets, and we fitted the finger joints by hand on the floor.",
          ],
        },
        {
          t: "row",
          items: [
            { src: `${V}/real/7319.webp`, alt: "Laser cut MDF parts laid out on the floor before assembly" },
            { src: `${V}/real/7321.webp`, alt: "Gluing the box walls together" },
            { src: `${V}/real/7322.webp`, alt: "The box assembled next to the clock parts" },
          ],
          caption: "Assembly, straight off the laser cutter",
        },
        {
          t: "text",
          body: ["We painted it white so the red door and the maze read clearly. Here it is working outside: the door starts up, and the clock lets it down over the maze."],
        },
        {
          t: "row",
          items: [
            { src: `${V}/real/7463.webp`, alt: "The finished toy outdoors with the red door raised above the maze" },
            { src: `${V}/real/7464.webp`, alt: "The door partway down" },
            { src: `${V}/real/7461.webp`, alt: "The door fully down over the maze" },
          ],
          caption: "Door up, halfway, shut. The real prototype.",
        },
        {
          t: "row",
          items: [
            { src: `${V}/real/7462.webp`, alt: "The finished toy from the side" },
            { src: `${V}/real/7465.webp`, alt: "Close up of the clock: flywheel, escape wheel, pawl and pendulum bob" },
            { src: `${V}/real/7456.webp`, alt: "The first full build indoors with the door raised" },
          ],
        },
      ],
    },
    {
      id: "next",
      a: "What we'd",
      b: "test next",
      blocks: [
        {
          t: "list",
          items: [
            "**The memory part, with kids aged 7 and up.** Do they plan a route while the door is open, or guess once it shuts?",
            "**The three speeds on the real toy.** Time the door at each bob position and compare it with 30, 60 and 90 seconds.",
            "**Setting up a round.** See if a child can lift the door and start again without help.",
          ],
        },
      ],
    },
    {
      id: "poster",
      a: "Wind it up.",
      b: "Remember. Run.",
      blocks: [
        {
          t: "custom",
          node: (
            <Side img={`${V}/poster.webp`} alt="The final Vault Run poster">
              <p>The last deliverable was a product poster.</p>
              <p className="mt-4">It leads with the steps of a round, because a parent should get the game before the mechanism. The clock comes next, as the part that makes the toy different.</p>
            </Side>
          ),
        },
      ],
    },
  ],
  credits: "Made with one teammate for Product Modelling and Simulation, B.Des, IIT Roorkee, 2026.",
}
