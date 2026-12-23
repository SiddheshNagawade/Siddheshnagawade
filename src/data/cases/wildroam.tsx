import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/wildroam"
const SAVANNA = "#C9A24A"
const DUSK = "#1D2418"
const GOLD_INK = "#8A6A1F"

/* ---- what's out there, and what none of it does ---------------------------------- */

const OUT = [
  { t: "Safari photography", e: "Seclusa", good: "Calm days photographing African animals up close.", miss: "No danger. The animals never notice who you are." },
  { t: "Hunting sims", e: "theHunter: Call of the Wild", good: "Tracking, wind and patience in huge, real looking worlds.", miss: "Animals are targets. Many players say the walk is the best part." },
  { t: "Play as one animal", e: "WolfQuest, The Isle", good: "Living one species' life and fears from inside.", miss: "One animal per game, and the daily loop soon repeats." },
  { t: "Zoo and story worlds", e: "Planet Zoo, Red Dead Redemption 2", good: "Animals that behave like the real ones.", miss: "They are exhibits or scenery. They never learn who you are." },
]

function OutThere() {
  const [i, setI] = useState(0)
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-2">
        {OUT.map((o, n) => (
          <button
            key={o.t}
            type="button"
            onClick={() => setI(n)}
            className="rounded-[10px] px-4 py-3 text-left transition-colors"
            style={{ background: n === i ? DUSK : "rgba(0,0,0,.05)", color: n === i ? "#F1EBDD" : undefined }}
          >
            <span className="block text-[15px] font-[650] leading-tight">{o.t}</span>
            <span className="mt-0.5 block text-[12px] opacity-60">{o.e}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <p className="text-[12px] uppercase tracking-[0.14em] opacity-50">Good at</p>
            <p className="mt-1 text-[17px] leading-snug">{OUT[i].good}</p>
          </div>
          <div>
            <p className="text-[12px] uppercase tracking-[0.14em]" style={{ color: GOLD_INK }}>
              Misses
            </p>
            <p className="mt-1 text-[17px] leading-snug">{OUT[i].miss}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---- the turns: every time the direction changed, and why ------------------------ */

const TURNS = [
  {
    d: "26 Oct",
    t: "Be the animal",
    img: "t-1027",
    shot: "The first web build, 27 Oct",
    push: "I wanted the cheerful low poly look of a ride-the-animals mobile game, Minecraft's freedom, and one thing no wildlife game gives you: being an animal inside its own herd.",
    change: "A wide world where you start as a human researcher and can become the animals you find.",
  },
  {
    d: "27 Oct",
    t: "Our own engine",
    img: "t-1028",
    shot: "The first Godot build, 28 Oct",
    push: "The first web version looked like a toy. If it isn't satisfying to play or look at, it's useless.",
    change: "Moved to Godot with real 3D terrain. The savanna started to look like a place.",
  },
  {
    d: "3 Nov",
    t: "Too many rules",
    img: "t-1104",
    shot: "A case screen, 4 Nov",
    push: "A Jeep, darts, a neural link, echo cores. Reading the plan felt like reading a rule book.",
    change: "Cut back to a small version: the savanna, a human who is also prey, and two or three animals.",
  },
  {
    d: "4 Nov",
    t: "The Day",
    img: "t-1115z",
    shot: "A zebra herd, 15 Nov",
    push: "Touching an animal to become it was too easy. Nothing was earned.",
    change: "To become an animal you live its hardest day and survive to sunrise. A zebra escapes one way, a lion another.",
  },
  {
    d: "11 Nov",
    t: "Nothing scripted",
    img: "t-1115l",
    shot: "Lions hunting on their own, 15 Nov",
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
    img: "t-1218",
    shot: "The suit in the current build, 18 Dec",
    push: "A list of missions makes the world smaller. Once it's done, it's boring.",
    change: "The core: the wild has forgotten people, and every animal learns what a human is from what it sees you do. Herds pass it on to their young.",
  },
  {
    d: "22 Dec",
    t: "One map, one tower",
    img: "t-1218r",
    shot: "The build just before this turn, 18 Dec",
    push: "I played for 49 minutes. Every place was interesting and I still felt lost. There was nothing to head for.",
    change: "One designed map takes the place of the endless random one. A dark tower stands on the ridge from the first second, so you always have somewhere to go.",
  },
]

function Turns() {
  const [i, setI] = useState(0)
  const t = TURNS[i]
  return (
    <div className="w-full">
      <div className="relative -mx-1 overflow-x-auto pb-2 [scrollbar-width:none]" data-lenis-prevent>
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
        <div>
          <div className="relative aspect-video w-full overflow-hidden rounded-[10px]" style={{ background: DUSK }}>
            <AnimatePresence initial={false}>
              <motion.img
                key={t.img}
                src={`${F}/${t.img}.webp`}
                alt={t.shot ?? t.t}
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
            </AnimatePresence>
          </div>
          <p className="mt-2 min-h-[18px] text-[12px] opacity-50">{t.shot ? `Screenshot: ${t.shot}` : ""}</p>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="text-[12px] uppercase tracking-[0.14em] opacity-50">What bothered me</p>
            <p className="mt-1 text-[17px] leading-snug">{t.push}</p>
            <p className="mt-6 text-[12px] uppercase tracking-[0.14em]" style={{ color: GOLD_INK }}>
              What changed
            </p>
            <p className="mt-1 text-[17px] leading-snug">{t.change}</p>
            <div className="mt-6 flex items-center gap-2">
              <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="rounded-full border px-3 py-1 text-[13px] disabled:opacity-30" aria-label="Previous turn">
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
              <span className="ml-2 text-[12px] tabular-nums opacity-50">
                {i + 1} / {TURNS.length}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---- the core: what an animal learns from what it sees you do --------------------- */

const LEARN = [
  {
    k: "Zebras",
    img: "t-1115z",
    acts: [
      { did: "You walk up slowly and never chase them", learn: "They let you walk among them, and their alarm calls start warning you of lions too." },
      { did: "You dart one from cover, unseen", learn: "The herd panics but can't tell where it came from. They blame the place, not you." },
    ],
  },
  {
    k: "Lions",
    img: "t-1115l",
    acts: [
      { did: "You run away from them", learn: "They learn people are prey, and they start to stalk you." },
      { did: "You hold your ground with lights and flares", learn: "They learn to keep off." },
    ],
  },
  {
    k: "Elephants",
    img: "t-1115e",
    acts: [
      { did: "A herd member feels your dart, and they see you", learn: "They charge the Jeep on sight, for years." },
      { did: "You free a calf stuck in mud", learn: "They walk past your tent at night." },
    ],
  },
]

function Learns() {
  const [s, setS] = useState(0)
  const [a, setA] = useState(0)
  const sp = LEARN[s]
  const act = sp.acts[a]
  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2">
        {LEARN.map((l, n) => (
          <button
            key={l.k}
            type="button"
            onClick={() => {
              setS(n)
              setA(0)
            }}
            className="rounded-full px-4 py-1.5 text-[14px] font-[600] transition-colors"
            style={{ background: n === s ? DUSK : "rgba(0,0,0,.06)", color: n === s ? "#F1EBDD" : undefined }}
          >
            {l.k}
          </button>
        ))}
      </div>
      <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-[10px]" style={{ background: DUSK }}>
        <AnimatePresence initial={false}>
          <motion.img
            key={sp.img}
            src={`${F}/${sp.img}.webp`}
            alt={`${sp.k} in the game`}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        </AnimatePresence>
      </div>
      <p className="mt-5 text-[12px] uppercase tracking-[0.14em] opacity-50">What you do</p>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        {sp.acts.map((x, n) => (
          <button
            key={x.did}
            type="button"
            onClick={() => setA(n)}
            className="rounded-[10px] border px-4 py-3 text-left text-[15px] leading-snug transition-colors"
            style={{ borderColor: n === a ? GOLD_INK : "rgba(0,0,0,.12)", background: n === a ? "rgba(201,162,74,.16)" : "transparent" }}
          >
            {x.did}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={`${s}${a}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5">
          <p className="text-[12px] uppercase tracking-[0.14em]" style={{ color: GOLD_INK }}>
            What they learn
          </p>
          <p className="mt-1 text-[20px] leading-snug md:text-[22px]">{act.learn}</p>
          <p className="mt-2 text-[14px] opacity-60">The herd learns it from them, and their young learn it from their mothers.</p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---- night: the whole frame, then the eyes up close ------------------------------- */

function Night() {
  return (
    <figure className="grid w-full items-end gap-3 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-5">
      <div>
        <img src={`${F}/night.webp`} alt="Night on the savanna, the player standing in the dark grass" className="block w-full rounded-[10px]" loading="lazy" />
        <p className="label mt-3 text-ink/55">Night, as the player sees it</p>
      </div>
      <div>
        <img src={`${F}/night-eyes.webp`} alt="The same frame zoomed in: pairs of animal eyes shining in the dark" className="block w-full rounded-[10px]" loading="lazy" />
        <p className="label mt-3 text-ink/55">The same frame, zoomed in on the eyes</p>
      </div>
    </figure>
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
            "I wanted the world to explain itself through the drop. From the sky you see rivers, hills and herds, so you already know where you want to walk.",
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
      id: "gap",
      a: "Why another",
      b: "animal game",
      blocks: [
        {
          t: "text",
          body: [
            "Wildlife games already let you watch animals, hunt them or be one of them. I went through the main kinds and what their players say about them.",
            "In all of them, a lion treats you the same in hour one and hour fifty. The animals never form a view of you. That is the gap WildRoam is built around.",
          ],
        },
        { t: "custom", node: <OutThere /> },
      ],
    },
    {
      id: "turns",
      a: "Ten",
      b: "turns",
      blocks: [
        {
          t: "text",
          body: [
            "The game has changed direction many times. I keep a written chapter for every turn, 118 so far: what we had, what bothered me, what changed. These ten shaped it most.",
            "Each picture is a real screenshot from that week, so you can watch it grow from a flat toy into a place.",
          ],
        },
        { t: "custom", node: <Turns />, bleed: true },
      ],
    },
    {
      id: "core",
      a: "The wild",
      b: "learns you",
      blocks: [
        {
          t: "text",
          body: [
            "The last turn gave the game its core. The wild has forgotten people, so no animal knows what you are. Every animal learns it from what it sees, hears or smells you do.",
            "It remembers, its herd learns from it, and its young inherit half of it. Fear fades over about ten game days if you don't renew it, so you can never lock yourself out.",
            "This is how it is designed to work. It is being built now.",
          ],
        },
        { t: "custom", node: <Learns /> },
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
            "Mountains made from noise looked fake, all the same steepness and too sharp. Real Earth has already been carved by rain, ice and rivers, and the height data is free. So the mountains in the game borrow their carving from real ranges.",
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
            "At night only their eyes show, in their kind's colour, blinking at their kind's pace. In the dark that's how you tell what is watching you.",
          ],
        },
        { t: "custom", node: <Night />, bleed: true },
        {
          t: "text",
          body: [
            "Some animals' skin stretched badly at the neck and shoulders when they moved. So I had a check sheet made for all of them: red where the skin stretches, blue where it squashes, next to the same pose as the player sees it.",
          ],
        },
        { t: "img", src: `${F}/skin-check.webp`, alt: "A check sheet of every animal mid move, with stretched skin marked red and squashed skin blue", caption: "Skin check, 12 Dec. Click to zoom" },
      ],
    },
    {
      id: "gear",
      a: "Gems and",
      b: "gear",
      blocks: [
        {
          t: "text",
          body: [
            "Rare animals have markings that glow. Helping their herd earns a gem that holds the animal's power. The power depends on where you put it. The zebra's Dazzle in your helmet makes lunges at you miss. In the Jeep, it makes lion leaps miss. Some pairs do nothing, and the gem sputters to show it.",
            "I chose this over fixed slots because choosing and combining is more fun, and you learn each power's logic by trying it.",
            "Each of you, the Jeep and the drone starts with one socket, so you choose and swap. Later more sockets open and gems stay where they work best. The rule for the whole game is effort early, ease later: upgrades should remove chores, not only add numbers.",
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
      ],
    },
    {
      id: "judgement",
      a: "What I",
      b: "decided",
      blocks: [
        {
          t: "text",
          body: [
            "I design the world, its rules, how the animals behave and what every piece of gear does. AI writes the code to that design. Here are three times the first version missed the idea, and what I decided instead.",
          ],
        },
        {
          t: "pairs",
          heads: ["First version from AI", "My decision, and why"],
          items: [
            ["A workbench full of blocky parts, floating hands and a grid", "Thin neon lines and one item at a time, because everything on it was fighting for attention"],
            ["Special animals that glow three times brighter at night", "You find them by signs and tracks at any hour, because the glow would make people hunt only at night"],
            ["Animal and world sounds made by code", "Real recordings with silence between them, because the wild itself should be the main sound"],
          ],
        },
      ],
    },
    {
      id: "next",
      a: "What",
      b: "comes next",
      blocks: [
        {
          t: "text",
          body: [
            "The world, the animals, the Jeep and the opening work today. The memory of people, the single map and its tower are being built now.",
            "**Prove the core before adding more.** The first test is one region and one hour of play, run three ways: gentle, careless and violent. If the wild doesn't treat you differently by the end, the core isn't working yet, and no new content gets built until it does.",
          ],
        },
        { t: "img", src: `${F}/t-1218r.webp`, alt: "The Jeep crossing a river in the current build", caption: "The current build, 18 Dec", size: "wide" },
        {
          t: "note",
          text: "Still being made. The animal models and many plants and rocks are free CC0 packs. The world, the systems and the look are mine.",
        },
      ],
    },
  ],
  credits: "Game design and direction by Siddhesh Nagawade. Animal and nature models by Quaternius and Kenney (CC0)",
}
