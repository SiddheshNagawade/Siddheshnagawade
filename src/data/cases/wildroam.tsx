import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/wildroam"
const SAVANNA = "#C9A24A"
const DUSK = "#1D2418"

/* ---- the turns: every time the direction changed, and why ------------------------ */

const TURNS = [
  {
    d: "26 Oct",
    t: "Be the animal",
    img: "zebras",
    push: "I wanted the cheerful low poly look of a ride-the-animals mobile game, Minecraft's freedom, and one thing no wildlife game gives you: being an animal inside its own herd.",
    change: "A wide world where you start as a human researcher and can become the animals you find.",
  },
  {
    d: "27 Oct",
    t: "Our own engine",
    img: "plain",
    push: "The first web version looked like a toy. If it isn't satisfying to play or look at, it's useless.",
    change: "Moved to Godot with real 3D terrain. The savanna started to look like a place.",
  },
  {
    d: "3 Nov",
    t: "Too many rules",
    img: "jeep",
    push: "A Jeep, darts, a neural link, echo cores. Reading the plan felt like reading a rule book.",
    change: "Cut back to a small version: the savanna, a human who is also prey, and two or three animals.",
  },
  {
    d: "4 Nov",
    t: "The Day",
    img: "herd",
    push: "Touching an animal to become it was too easy. Nothing was earned.",
    change: "To become an animal you live its hardest day and survive to sunrise. A zebra escapes one way, a lion another.",
  },
  {
    d: "11 Nov",
    t: "Nothing scripted",
    img: "aerial",
    push: "I want a true sandbox, and a game that doesn't ship slow and buggy like so many on Steam.",
    change: "Animals run on needs and senses, and hunts happen on their own. Every piece of work ends with a speed check, aiming for a steady 60 FPS.",
  },
  {
    d: "11 Nov",
    t: "No touch and die",
    img: "hunt",
    push: "The test hunt wasn't a hunt. The lion's mouth never touched the zebra, and the zebra had no chance.",
    change: "A real fight: grab, hold, the prey resisting and sometimes escaping, damage that builds up. Who wins comes from bodies and strength, not a distance check.",
  },
  {
    d: "11 Dec",
    t: "Never stuck",
    img: "walk",
    push: "The player should never feel frustrated. Always a way on, and always something far off pulling you further.",
    change: "Every Jeep road that stops below a summit carries on as a path on foot, then a climb. The last metres become the reward.",
  },
  {
    d: "15 Dec",
    t: "Fun, not chores",
    img: "fab",
    push: "A game built on good deeds turns into a routine people hate. Players remember risk and things going wrong.",
    change: "Every good reward costs risk, skill or a plan. Scrap waits near the lions, and a bench folds out of the Jeep to build what you find.",
  },
  {
    d: "16 Dec",
    t: "The wild learns you",
    img: "night",
    push: "A list of missions makes the world smaller. Once it's done, it's boring.",
    change: "The core: the wild has forgotten people, and every animal learns what a human is from what it sees you do. Herds pass it on to their young.",
  },
]

function Turns() {
  const [i, setI] = useState(0)
  const t = TURNS[i]
  return (
    <div className="w-full">
      <div className="relative -mx-1 overflow-x-auto pb-2">
        <div className="flex min-w-max gap-1.5 px-1">
          {TURNS.map((k, n) => (
            <button
              key={k.t}
              type="button"
              onClick={() => setI(n)}
              className="rounded-[8px] px-3 py-2 text-left transition-colors"
              style={{ background: n === i ? DUSK : "rgba(0,0,0,.05)", color: n === i ? "#F1EBDD" : undefined }}
            >
              <span className="block text-[11px] tabular-nums opacity-60">{k.d}</span>
              <span className="block whitespace-nowrap text-[14px] font-[600]">{k.t}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 grid items-start gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10">
        <div className="relative aspect-video w-full overflow-hidden rounded-[10px]" style={{ background: DUSK }}>
          <AnimatePresence initial={false}>
            <motion.img
              key={t.img}
              src={`${F}/${t.img}.webp`}
              alt={t.t}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            />
          </AnimatePresence>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="text-[12px] uppercase tracking-[0.14em] opacity-50">What bothered me</p>
            <p className="mt-1 text-[17px] leading-snug">{t.push}</p>
            <p className="mt-6 text-[12px] uppercase tracking-[0.14em]" style={{ color: "#8A6A1F" }}>
              What changed
            </p>
            <p className="mt-1 text-[17px] leading-snug">{t.change}</p>
            <div className="mt-6 flex gap-2">
              <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="rounded-full border px-3 py-1 text-[13px] disabled:opacity-30">
                ←
              </button>
              <button
                type="button"
                disabled={i === TURNS.length - 1}
                onClick={() => setI(i + 1)}
                className="rounded-full border px-3 py-1 text-[13px] disabled:opacity-30"
              >
                Next turn →
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export const wildroam: CaseStudy = {
  slug: "wildroam",
  intro:
    "An open world game set on a wild planet that has forgotten people. You arrive in a suit, the first human in a long time, and every animal decides what humans are from what it sees you do.",
  facts: [
    ["Engine", "Godot"],
    ["Status", "In progress, started October 2026"],
  ],
  hero: { src: `${F}/title.webp`, alt: "WildRoam title screen over the savanna" },
  skin: {
    paper: "#F4F0E6",
    paper2: "#EAE2CE",
    ink: DUSK,
    night: DUSK,
    accent: SAVANNA,
    accentInk: DUSK,
    display: "'Bricolage Grotesque Variable', sans-serif",
    titleWeight: 700,
    titleTracking: "-0.03em",
    second: "italic",
    motion: "rise",
    radius: "10px",
  },
  chapters: [
    {
      id: "arrive",
      a: "The first",
      b: "minute",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "No menu tells you where you are. You fall out of a helicopter, open a canopy, and land in tall grass next to a herd that has never seen a person.",
            "I wanted the world to explain itself through the drop: from the sky you see rivers, hills and herds, so you already know where you want to walk.",
          ],
        },
        {
          t: "scrub",
          alt: "The opening of the game, from helicopter to the ground",
          frames: ["heli", "side", "door", "sky", "canopy", "fall", "walk", "herd"].map((n) => `${F}/${n}.webp`),
          labels: ["The helicopter", "Stepping out", "The door", "Falling", "Canopy open", "Coming down", "On foot", "The first herd"],
        },
      ],
    },
    {
      id: "turns",
      a: "Nine",
      b: "turns",
      blocks: [
        {
          t: "text",
          body: [
            "The game has changed direction many times. I keep a written chapter for each turn: what we had, what bothered me, what changed. These are the ones that shaped it most.",
          ],
        },
        { t: "custom", node: <Turns />, bleed: true },
      ],
    },
    {
      id: "land",
      a: "Real",
      b: "ground",
      blocks: [
        {
          t: "text",
          body: [
            "Mountains made from noise looked fake, all the same steepness and too sharp. Real Earth has already been carved by rain, ice and rivers, and the height data is free. So each world borrows the carving of real ranges, turned and mixed by the seed, so no two worlds share a mountain.",
            "Then the Jeep couldn't drive up them. Measured, our ranges were twice as steep as real ones, so I had them made gentler until they matched real mountains.",
          ],
        },
        {
          t: "compare",
          before: { src: `${F}/land-made.webp`, alt: "Mountains made from noise, seen from above", caption: "Made up" },
          after: { src: `${F}/land-real.webp`, alt: "The same range with real Earth carving", caption: "Real carving" },
          caption: "Drag to compare the same range",
        },
      ],
    },
    {
      id: "alive",
      a: "No two",
      b: "alike",
      blocks: [
        {
          t: "text",
          body: [
            "Herds looked like copies, so every animal now gets its own coat shade, its own build and its own dust or mud. Each one breathes at its kind's real resting pace and pants after a sprint.",
            "At night only their eyes show, in their kind's colour, blinking at their kind's pace. A cat's eyes are gold green, a grazer's blue green. In the dark that's how you tell what is watching you.",
          ],
        },
        {
          t: "row",
          frame: "night",
          items: [
            { src: `${F}/night.webp`, alt: "Night on the savanna with animal eyes shining in the dark", caption: "Eyes in the dark" },
            { src: `${F}/hunt.webp`, alt: "A predator and prey struggling on the plain", caption: "A hunt nobody scripted" },
          ],
        },
      ],
    },
    {
      id: "gear",
      a: "Earned,",
      b: "not given",
      blocks: [
        {
          t: "text",
          body: [
            "Rare animals have markings that glow. Helping their herd earns a gem, and a gem opens a new action, never a bigger number. Each gem can sit in one place at a time, on you or in a piece of gear, so every choice gives something up.",
          ],
        },
        { t: "img", src: `${F}/gems.webp`, alt: "Four gem cards: Dazzle, Sprint, Anchor and Wade, each with the action it opens", size: "wide" },
        {
          t: "text",
          body: [
            "The Jeep carries everything, so losing it should hurt. A bench folds out of its side and builds from scrap you find, mostly near the animals you'd rather avoid.",
          ],
        },
        {
          t: "row",
          items: [
            { src: `${F}/jeep.webp`, alt: "The Jeep on the savanna", caption: "The Jeep" },
            { src: `${F}/fab.webp`, alt: "The bench folded out of the Jeep", caption: "The bench" },
          ],
        },
        {
          t: "note",
          text: "Still being made. The animal models and many plants and rocks are free CC0 packs; the world, the systems and the look are mine.",
        },
      ],
    },
  ],
  credits: "Game design and direction by Siddhesh Nagawade. Animal and nature models by Quaternius and Kenney (CC0)",
}
