import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/campus-dog"
const ROUND = "'Baloo 2 Variable', sans-serif"
const SKY = "#BFE3F5"

// the website's own ring colours
const RING = { friendly: "#22C55E", cautious: "#FACC15", aggressive: "#EF4444" } as const
type Mood = keyof typeof RING

const DOGS: { n: string; m: Mood }[] = [
  { n: "Goldie", m: "friendly" },
  { n: "Sonu", m: "aggressive" },
  { n: "Max", m: "friendly" },
  { n: "Bholu", m: "cautious" },
  { n: "Sheru", m: "aggressive" },
  { n: "Chai", m: "cautious" },
  { n: "Veer", m: "friendly" },
  { n: "Gudiya", m: "aggressive" },
  { n: "Toofan", m: "cautious" },
  { n: "Kaju", m: "aggressive" },
]

/* ---- hero: the dog wall, filtered by temperament, live ------------------------------ */

function DogWall() {
  const [f, setF] = useState<Mood | null>(null)
  const shown = DOGS.filter((d) => !f || d.m === f)
  return (
    <div className="rounded-[18px] px-4 py-8 md:px-10 md:py-10" style={{ background: SKY }}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[22px] leading-tight md:text-[28px]" style={{ fontFamily: ROUND, fontWeight: 700 }}>
          Who's safe to pet today?
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setF(null)}
            className="rounded-full bg-white px-4 py-1.5 text-[14px] font-[600] transition-opacity"
            style={{ opacity: f ? 0.55 : 1 }}
          >
            All
          </button>
          {(Object.keys(RING) as Mood[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setF(f === m ? null : m)}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[14px] font-[600] capitalize transition-opacity"
              style={{ opacity: !f || f === m ? 1 : 0.55 }}
            >
              <span className="h-3 w-3 rounded-full" style={{ background: RING[m] }} />
              {m}
            </button>
          ))}
        </div>
      </div>
      <motion.div layout className="mt-8 grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-5">
        <AnimatePresence initial={false}>
          {shown.map((d) => (
            <motion.div
              key={d.n}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.35 }}
              className="text-center"
            >
              <img loading="lazy" decoding="async"
                src={`${F}/dogs/${d.n.toLowerCase()}.webp`}
                alt={`${d.n}, marked ${d.m}`}
                className="mx-auto aspect-square w-full max-w-[150px] rounded-full bg-white"
                style={{ boxShadow: `0 0 0 5px ${RING[d.m]}` }}
              />
              <p className="mt-3 text-[16px]" style={{ fontFamily: ROUND, fontWeight: 600 }}>
                {d.n}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

/* ---- how much is enough: drag the share of waste saved -------------------------------- */

const WASTE = 521 // kg a day, all 22 messes
const PER_DOG = 0.5 // kg a day, as the slides work it out

function Saving() {
  const [p, setP] = useState(12)
  const kg = (WASTE * p) / 100
  const dogs = Math.floor(kg / PER_DOG)
  const inBand = p >= 10 && p <= 15
  return (
    <div className="w-full">
      <div className="grid grid-cols-3 gap-4">
        {[
          { v: `${p}%`, l: "of mess waste saved" },
          { v: `${kg.toFixed(0)} kg`, l: "of food a day" },
          { v: `${dogs}`, l: "dogs fed a day" },
        ].map((s) => (
          <div key={s.l}>
            <p className="tabular-nums text-[40px] leading-none md:text-[56px]" style={{ fontFamily: ROUND, fontWeight: 700 }}>
              {s.v}
            </p>
            <p className="mt-1 text-[13px] opacity-60">{s.l}</p>
          </div>
        ))}
      </div>
      <div className="relative mt-8">
        <div className="absolute top-1/2 h-[10px] -translate-y-1/2 rounded-full" style={{ left: "50%", width: "25%", background: "rgba(34,197,94,.25)" }} />
        <input
          type="range"
          min={0}
          max={20}
          value={p}
          onChange={(e) => setP(Number(e.target.value))}
          aria-label="Share of mess waste saved"
          className="relative w-full"
          style={{ accentColor: "#1E88B6" }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[11px] opacity-50">
        <span>0%</span>
        <span>our target, 10 to 15%</span>
        <span>20%</span>
      </div>
      <p className="mt-4 min-h-[48px] text-[15px] leading-snug opacity-80">
        {inBand
          ? "Inside the target. The mess gives only what is left over, so nobody has to change how they cook."
          : p < 10
            ? "Below the target, fewer dogs eat, and a slow day at the mess could leave the containers almost empty."
            : "Past the target, we would start asking for food that may not be fit for dogs."}
      </p>
    </div>
  )
}

/* ---- the tin sign that slides to today's meal ------------------------------------------- */

const MEALS = [
  { k: "Breakfast", d: "Bread and boiled egg" },
  { k: "Lunch", d: "Roti and salad" },
  { k: "Dinner", d: "Roti and salad" },
]

function TinSign() {
  const [i, setI] = useState(0)
  return (
    <div className="w-full max-w-[420px]">
      <div className="relative overflow-hidden rounded-[10px] border-[6px] border-[#9AA4AC] bg-[#E8ECEF] p-5 shadow-[inset_0_2px_0_#fff,0_14px_30px_-14px_rgba(0,0,0,.4)]">
        <p className="text-[11px] uppercase tracking-[0.2em] opacity-60">In the container now</p>
        <div className="relative mt-2 h-[64px] overflow-hidden">
          <motion.div animate={{ y: -i * 64 }} transition={{ type: "spring", stiffness: 220, damping: 26 }}>
            {MEALS.map((m) => (
              <p key={m.k} className="flex h-[64px] items-center text-[26px] leading-tight" style={{ fontFamily: ROUND, fontWeight: 700 }}>
                {m.d}
              </p>
            ))}
          </motion.div>
        </div>
        <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-[#9AA4AC]" />
        <span className="absolute left-3 top-3 h-2.5 w-2.5 rounded-full bg-[#9AA4AC]" />
      </div>
      <div className="mt-3 flex gap-2">
        {MEALS.map((m, n) => (
          <button
            key={m.k}
            type="button"
            onClick={() => setI(n)}
            className="rounded-full px-4 py-1.5 text-[13px] font-[600] transition-colors"
            style={{ background: n === i ? "#1E88B6" : "rgba(0,0,0,.06)", color: n === i ? "#fff" : undefined }}
          >
            {m.k}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---- the carrier, piece by piece ------------------------------------------------- */

const PARTS = [
  {
    k: "Quick model",
    img: "proto",
    alt: "Hand holding a quick paper and plastic container model",
    d: "Paper and plastic, to check the size in the hand before drawing anything.",
  },
  {
    k: "Two containers",
    img: "containers",
    alt: "Drawing of two lidded containers in a frame, with meal signs above",
    d: "One for the main meal, one for leftovers, both with lids. Students' biggest worry was hygiene, so the two never mix. They slide into one frame, so a worker lifts the frame and not each box.",
  },
  {
    k: "Bike hinge",
    img: "hinge",
    alt: "Drawing of the container frame fixed to a motorbike, with a close up of the hinge",
    d: "Workers already ride around campus. A hinge on the bike they have means no new vehicle, and the frame drops onto it without carrying food by hand.",
  },
]

function Carrier() {
  const [i, setI] = useState(1)
  const p = PARTS[i]
  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2">
        {PARTS.map((x, n) => (
          <button
            key={x.k}
            type="button"
            onClick={() => setI(n)}
            className="rounded-full px-4 py-1.5 text-[14px] font-[600] transition-colors"
            style={{ background: n === i ? "#1E88B6" : "rgba(0,0,0,.06)", color: n === i ? "#fff" : undefined }}
          >
            {x.k}
          </button>
        ))}
      </div>
      <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-white">
        <AnimatePresence initial={false}>
          <motion.img
            key={p.img}
            src={`${F}/${p.img}.webp`}
            alt={p.alt}
            className="absolute inset-0 h-full w-full object-contain p-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        </AnimatePresence>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 min-h-[72px] text-[16px] leading-snug opacity-80">
          {p.d}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export const campusDog: CaseStudy = {
  slug: "campus-dog",
  intro:
    "IIT Roorkee's messes throw away about 521 kg of food a day, while the campus dogs eat whenever someone remembers. We designed a way to carry a small share of that food to the dogs, and a website that tells people which dog is which.",
  facts: [
    ["Team", "Saksham Srivastava and Siddhesh Nagawade"],
    ["For", "Committee for Campus Fauna, IIT Roorkee"],
  ],
  hero: { src: `${F}/web-dogs.webp`, alt: "The website's dog directory" },
  heroNode: <DogWall />,
  skin: {
    paper: "#F6FAFC",
    paper2: SKY,
    ink: "#18323F",
    night: "#18323F",
    accent: "#1E88B6",
    accentInk: "#fff",
    display: ROUND,
    titleWeight: 700,
    titleTracking: "-0.02em",
    second: "accent",
    motion: "rise",
    radius: "16px",
  },
  chapters: [
    {
      id: "enough",
      a: "How much",
      b: "is enough",
      blocks: [
        {
          t: "text",
          body: [
            "22 messes, about 24 kg of waste each, every day. We didn't need all of it. A dog eats about half a kilo, so even a small share goes a long way.",
            "Drag to see why we aimed for 10 to 15 percent.",
          ],
        },
        { t: "custom", node: <Saving /> },
      ],
    },
    {
      id: "heard",
      a: "What we",
      b: "heard",
      blocks: [
        {
          t: "text",
          body: [
            "The food passes through three groups. So we interviewed, surveyed and watched all three: mess staff who throw it away, students who might donate, and the workers who would carry it.",
            "We asked staff how much is wasted and how they get rid of it. We asked students what would worry them about giving food. We asked workers how they move food today, and whether a bike attachment would help.",
            "Each group gave us one part of the design.",
          ],
        },
        {
          t: "pairs",
          heads: ["They told us", "So we made"],
          items: [
            ["Mess staff: a lot is wasted every day, and they'd use a safe way to pass it on.", "Containers that stay in each mess and fill up during service."],
            ["Students: happy to give, but worried about hygiene and misuse.", "Two lidded containers, so the main meal and the leftovers never mix."],
            ["Workers: carrying food around campus is tiring, and current methods are slow.", "A hinge on the worker's bike that holds both containers."],
            ["Everyone: no one knows where donated food actually goes.", "A QR code on every container that logs each donation on the website."],
          ],
        },
      ],
    },
    {
      id: "carrier",
      a: "The",
      b: "carrier",
      blocks: [
        {
          t: "text",
          body: [
            "The carrier is three parts. We started with a quick model, then drew the containers and the hinge.",
            "Tap through the parts to see why each one is the way it is.",
          ],
        },
        { t: "custom", node: <Carrier /> },
        {
          t: "text",
          body: [
            "Above the containers hangs a small tin sign that slides to the current meal. Anyone can see what's inside without opening the lid, which keeps the food covered and clean.",
          ],
        },
        { t: "custom", node: <TinSign /> },
      ],
    },
    {
      id: "loop",
      a: "Closing",
      b: "the loop",
      blocks: [
        {
          t: "text",
          body: [
            "Everyone asked where donated food actually goes. So every container carries its own QR code.",
            "A worker scans it at pickup and the donation is logged. Scan it later and you see when food was collected and where it went.",
          ],
        },
        {
          t: "custom",
          node: (
            <figure className="w-full">
              <img loading="lazy" decoding="async" src={`${F}/qr.webp`} alt="The QR code printed on each container" className="block w-[62%] max-w-[260px] rounded-[16px] bg-white shadow-[0_18px_40px_-22px_rgba(0,0,0,.4)]" />
              <figcaption className="label mt-3 text-ink/55">One code per container</figcaption>
            </figure>
          ),
        },
        {
          t: "steps",
          items: [
            { k: "During service", d: "Both containers sit in the mess and fill up, main meal in one, leftovers in the other." },
            { k: "Pickup", d: "The worker drops the frame onto the bike hinge and scans the QR code. The donation is logged." },
            { k: "Feeding point", d: "The food goes to the nearest feeding point on the campus map." },
            { k: "Back to the donor", d: "Students see when food was collected and where it went, and their mess moves up the leaderboard." },
          ],
        },
      ],
    },
    {
      id: "site",
      a: "A site for",
      b: "the people",
      blocks: [
        {
          t: "text",
          body: [
            "The carrier feeds the dogs. The website looks after the people around them: when food is collected, where the dogs eat, and which dogs are friendly.",
            "Each dog's photo sits in a green, yellow or red ring. A stranger can tell which dog is safe to pet without opening a profile.",
          ],
        },
        {
          t: "strip",
          items: [
            { src: `${F}/web-home.webp`, alt: "Website home with campaigns and FAQs", caption: "Home: campaigns and FAQs" },
            { src: `${F}/web-dogs-filter-2.webp`, alt: "Dog directory with the temperament filter open", caption: "Filter by temperament" },
            { src: `${F}/web-dog-profile.webp`, alt: "Goldie's profile with an illustrated portrait", caption: "Each dog gets a profile" },
            { src: `${F}/web-dog-primary-1.webp`, alt: "Map of feeding points on campus", caption: "Nearest feeding point" },
            { src: `${F}/web-food-drive.webp`, alt: "Food drive page with a mess leaderboard", caption: "Messes ranked by food saved" },
          ],
        },
        {
          t: "text",
          body: [
            "The food drive page ranks the messes by how much they save. We hoped a little competition between Bhawans would keep the containers filling after the first week.",
          ],
        },
      ],
    },
    {
      id: "next",
      a: "What I'd",
      b: "test next",
      blocks: [
        {
          t: "list",
          items: [
            "**The hinge on a real bike**, loaded with two full containers, over campus roads.",
            "**One mess first.** Weigh what really fills the containers before planning for all 22.",
            "**The rings with people who feed the dogs.** A wrong green ring is worse than no ring, so the Committee should own the temperament data.",
            "**Food safety.** Which leftovers are safe for dogs, and how long food can wait in a container.",
          ],
        },
      ],
    },
  ],
  credits: "Team project by Saksham Srivastava and Siddhesh Nagawade, for the Committee for Campus Fauna",
}
