import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/bastet-lamp"
const B = `${F}/build`
const NIGHT = "#14110D"
const GOLD = "#D4A93C"
const GLOW = "#F3E27A"
const CINZEL = "'Cinzel Variable', serif"

/* ---- hero: the lamp waits in the dark until you clap ---------------------------- */

function Clap() {
  const [on, setOn] = useState(false)
  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      className="group relative block w-full overflow-hidden rounded-[6px] text-left"
      style={{ background: NIGHT }}
      aria-label={on ? "Clap to switch the lamp off" : "Clap to switch the lamp on"}
    >
      <div className="grid items-center md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <div className="relative mx-auto aspect-[1199/1600] w-full max-w-[min(100%,60svh)]">
          <img loading="lazy" decoding="async"
            src={`${F}/photo-lamp-lit.webp`}
            alt="The Bastet lamp lit in a dark room: a black seated cat with a glowing striped collar and glowing leg bands"
            className="absolute inset-0 h-full w-full object-cover transition-[filter] duration-[900ms]"
            style={{ filter: on ? "none" : "brightness(.16) saturate(0) contrast(1.2)" }}
          />
          <motion.span
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(circle at 50% 50%, ${GLOW}33, transparent 60%)` }}
            animate={{ opacity: on ? 1 : 0 }}
            transition={{ duration: 0.9 }}
          />
        </div>
        <div className="px-6 py-8 md:px-10" style={{ color: "#EDE4D3" }}>
          <p className="text-[12px] uppercase tracking-[0.2em]" style={{ color: GOLD }}>
            {on ? "Lit" : "Off"}
          </p>
          <p className="mt-3 text-[30px] leading-[1.1] md:text-[40px]" style={{ fontFamily: CINZEL }}>
            {on ? "She lights from the collar and the paws." : "Clap to wake her."}
          </p>
          <p className="mt-4 max-w-[34ch] text-[15px] leading-snug opacity-70">
            {on
              ? "A clap switch inside the body turns her on and off. No button breaks the black surface."
              : "Click anywhere here. The real lamp listens for a clap."}
          </p>
          <span
            className="mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[14px] transition-colors"
            style={{ borderColor: GOLD, color: on ? NIGHT : GOLD, background: on ? GOLD : "transparent" }}
          >
            👏 {on ? "Clap again" : "Clap"}
          </span>
        </div>
      </div>
    </button>
  )
}

/* ---- where each piece of research landed on the lamp ---------------------------- */

const SOURCES = [
  {
    k: "Bastet",
    x: 27,
    y: 72,
    was: "The cat goddess, shown as a black seated cat. Protection, grace, quiet strength.",
    so: "So the lamp is a black cat sitting upright and still, the pose of her temple statues.",
  },
  {
    k: "The Wesekh",
    x: 56,
    y: 42,
    was: "A wide collar worn by gods and pharaohs, shaped like spread wings of protection.",
    so: "So the collar became the main light. Black strips over a white sheet let light out like rays from a sun.",
  },
  {
    k: "The Ba",
    x: 42,
    y: 9,
    was: "The part of the soul that could travel, drawn as a bird between heaven and earth.",
    so: "So a small Ba bird is painted on her head, in white line work on black.",
  },
  {
    k: "Hieroglyphs",
    x: 34,
    y: 54,
    was: "Writing that was also a spell. Each sign joined sound, image and energy.",
    so: "So hand drawn script runs down her spine and spreads across her ribs, like a body full of words.",
  },
  {
    k: "Her path",
    x: 54,
    y: 74,
    was: "A goddess who walks and protects the home.",
    so: "So two lit bands sit on her front legs, lighting the ground where she would step.",
  },
]

function Sources() {
  const [i, setI] = useState(0)
  const s = SOURCES[i]
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:gap-12">
      <div className="relative mx-auto aspect-[969/1600] w-full max-w-[min(100%,48svh)] overflow-hidden rounded-[6px]" style={{ background: NIGHT }}>
        <img loading="lazy" decoding="async" src={`${F}/photo-final-lamp-1.webp`} alt="The lamp from the front three quarter view, lit" className="absolute inset-0 h-full w-full object-cover" />
        {SOURCES.map((p, n) => (
          <button
            key={p.k}
            type="button"
            onClick={() => setI(n)}
            onMouseEnter={() => setI(n)}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            aria-label={p.k}
          >
            <span
              className="block h-4 w-4 rounded-full border-2 transition-transform"
              style={{
                borderColor: GOLD,
                background: n === i ? GOLD : "rgba(20,17,13,.6)",
                transform: `scale(${n === i ? 1.3 : 1})`,
                boxShadow: n === i ? `0 0 0 6px ${GOLD}44` : "none",
              }}
            />
          </button>
        ))}
      </div>
      <div>
        <div className="flex flex-wrap gap-2">
          {SOURCES.map((p, n) => (
            <button
              key={p.k}
              type="button"
              onClick={() => setI(n)}
              className="rounded-full border px-3.5 py-1.5 text-[13px] transition-colors"
              style={{ borderColor: n === i ? GOLD : "rgba(0,0,0,.15)", background: n === i ? `${GOLD}22` : "transparent", fontFamily: CINZEL }}
            >
              {p.k}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8">
            <p className="text-[12px] uppercase tracking-[0.14em] opacity-50">What we read</p>
            <p className="mt-1 text-[17px] leading-snug opacity-80">{s.was}</p>
            <p className="mt-6 text-[12px] uppercase tracking-[0.14em]" style={{ color: GOLD }}>
              What we made
            </p>
            <p className="mt-1 text-[22px] leading-snug md:text-[26px]">
              {s.so}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export const bastet: CaseStudy = {
  slug: "bastet-lamp",
  intro:
    "A table lamp built from Ancient Egyptian belief. We read about Bastet the cat goddess, the Wesekh collar, the Ba bird and hieroglyphs, then gave each one a place on a seated black cat that glows.",
  facts: [
    ["Team", "Saksham Srivastava and Siddhesh Nagawade"],
    ["Era studied", "3100 BCE to 30 BCE"],
  ],
  hero: { src: `${F}/photo-lamp-lit.webp`, alt: "The Bastet lamp, lit" },
  heroNode: <Clap />,
  skin: {
    paper: "#F3EEE4",
    paper2: "#E8DFD0",
    ink: NIGHT,
    night: NIGHT,
    accent: GOLD,
    accentInk: NIGHT,
    display: CINZEL,
    titleWeight: 500,
    titleTracking: "0.01em",
    second: "wide",
    motion: "blur",
    radius: "6px",
  },
  chapters: [
    {
      id: "read",
      a: "Read",
      b: "first",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "We didn't want an Egyptian pattern stuck on a lampshade. Every part of this lamp had to come from something the Egyptians believed.",
            "Pick a part of the lamp to see where it came from.",
          ],
        },
        { t: "custom", node: <Sources />, bleed: true },
      ],
    },
    {
      id: "sketch",
      a: "Sketch",
      b: "to form",
      blocks: [
        {
          t: "text",
          body: [
            "The first sketches tried everything: round cats, folded paper cats with sharp facets, cats holding a glowing ball. The ball felt like a toy. The collar already had a reason to glow, so the light moved there.",
          ],
        },
        {
          t: "row",
          items: [
            { src: `${B}/sketch-a.webp`, alt: "Pencil sketches of simple and faceted cats" },
            { src: `${B}/sketch-b.webp`, alt: "Pencil sketches of geometric cats with light marked on the body" },
            { src: `${B}/sketch-c.webp`, alt: "Pencil sketches of cats holding glowing orbs" },
          ],
        },
        {
          t: "text",
          body: [
            "To fix the pose we drew the cat over a grid and a golden spiral. The curve runs from the ear down the back and around the haunch, so the long neck and the heavy base feel like one movement.",
          ],
        },
        {
          t: "row",
          items: [
            { src: `${B}/spiral.webp`, alt: "Cat sketch on a grid with a golden spiral drawn over it", caption: "Spiral study" },
            { src: `${F}/photo-lamp-structure.webp`, alt: "Final pencil drawing of the seated cat with collar and leg bands", caption: "Final drawing" },
          ],
        },
      ],
    },
    {
      id: "build",
      a: "Carved,",
      b: "wired, wrapped",
      blocks: [
        {
          t: "text",
          body: [
            "High density thermocol, because it carves fast and stays light enough for a table. We hollowed it out for the batteries and the clap circuit, built the lights in, and only then closed it with papier mâché, so every wire sits inside the body.",
          ],
        },
        {
          t: "strip",
          items: [
            { src: `${B}/01-carve.webp`, alt: "Head and body carved from thermocol", caption: "Head and body carved apart" },
            { src: `${B}/02-body.webp`, alt: "Thermocol body with centre lines", caption: "Centre lines keep both sides even" },
            { src: `${B}/03-shape.webp`, alt: "Shaping the haunch", caption: "Rounding the haunch" },
            { src: `${B}/04-join.webp`, alt: "Head joined to the body with toothpicks", caption: "Toothpicks hold the head on" },
            { src: `${B}/05-hollow.webp`, alt: "Batteries set into a cavity in the body", caption: "A pocket for the batteries" },
            { src: `${B}/06-circuit.webp`, alt: "Clap switch circuit with a microphone and capacitor inside the body", caption: "The clap circuit, buried inside" },
            { src: `${B}/07-neck.webp`, alt: "An LED strip pushed into the neck", caption: "LEDs up into the neck" },
            { src: `${B}/08-frame.webp`, alt: "LED strip on a triangular frame", caption: "A frame for the leg light" },
            { src: `${B}/09-bands.webp`, alt: "Two gold foil wrapped LED strips for the legs", caption: "Foil wrapped leg lights" },
            { src: `${B}/10-paper.webp`, alt: "Torn newspaper soaking in a bucket", caption: "Newspaper for papier mâché" },
            { src: `${B}/11-paste.webp`, alt: "Paste and torn newspaper strips", caption: "Paste, layer by layer" },
            { src: `${B}/12-glow.webp`, alt: "The paper covered cat glowing at the neck and leg", caption: "First light test" },
          ],
        },
      ],
    },
    {
      id: "collar",
      a: "A collar",
      b: "of light",
      blocks: [
        {
          t: "text",
          body: [
            "The Wesekh was made of gold and stone, so it couldn't glow. We kept its shape and changed what it's made of: black strips on a white sheet. Lit from behind, the gaps read as rays, and the strips keep the striped look of the real collars.",
            "A gold glitter band sits on top, where the old collars had their beads.",
          ],
        },
        {
          t: "row",
          items: [
            { src: `${B}/neck-c.webp`, alt: "Black strips laid over a white sheet", caption: "Strips on the sheet" },
            { src: `${B}/neck-a.webp`, alt: "The collar fitted on the painted cat, unlit", caption: "Fitted, off" },
            { src: `${B}/neck-b.webp`, alt: "The collar glowing in the dark", caption: "Lit" },
          ],
        },
      ],
    },
    {
      id: "skin",
      a: "Written",
      b: "on her",
      blocks: [
        {
          t: "text",
          body: [
            "Black spray paint for the body, then everything else by hand with a white Posca marker and gold glitter. On her ribs the script fans out from a line of gold chevrons, as if the words inside her are spilling out to protect the room.",
          ],
        },
        { t: "img", src: `${F}/photo-side-pattern.webp`, alt: "Hand drawn script and gold chevrons on the cat's side", size: "half" },
      ],
    },
    {
      id: "lit",
      a: "In the",
      b: "dark",
      blocks: [
        {
          t: "custom",
          node: (
            <div className="flex w-full justify-center gap-3 rounded-[6px] p-3 md:gap-4 md:p-6" style={{ background: NIGHT }}>
              {["photo-final-lamp-1", "photo-final-lamp-2", "photo-final-lamp-3"].map((n) => (
                <img loading="lazy" decoding="async" key={n} src={`${F}/${n}.webp`} alt="The lamp lit in a dark room" className="h-auto max-h-[72vh] w-[31%] rounded-[4px] object-contain" />
              ))}
            </div>
          ),
          bleed: true,
        },
        {
          t: "note",
          text: "Thermocol and paper made this quick to shape and cheap to change. A version to sell would need a cast body and proper heat and battery access.",
        },
      ],
    },
  ],
  credits: "Team project by Saksham Srivastava and Siddhesh Nagawade",
}
