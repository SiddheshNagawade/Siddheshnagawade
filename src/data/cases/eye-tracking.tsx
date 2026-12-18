import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/eye-tracking"
const ph = (n: string) => `${F}/photos/eye-tracking-${n}.webp`
const look = (n: string) => `${F}/look/${n}.webp`

// the class deck's chocolate and cream
const BROWN = "#4A2511"
const CREAM = "#F6EEE3"
const SERIF = "'DM Serif Display', serif"
// one colour per area of interest, kept the same everywhere on the page
const AOI = { title: "#6FA8BC", face: "#D9CBB5", author: "#6E7FB8", label: "#D8BF8F" }

/* ---- hero: five covers, each one getting read ---------------------------------- */

const ROW = ["b4", "b5", "b6", "b7", "b8"]

function Hero() {
  const [seen, setSeen] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => setSeen((s) => (s >= ROW.length + 2 ? 0 : s + 1)), 900)
    return () => window.clearInterval(t)
  }, [])
  return (
    <div className="overflow-hidden rounded-[8px] px-4 py-8 md:px-10 md:py-12" style={{ background: BROWN }}>
      <div className="mx-auto grid max-w-[980px] grid-cols-5 gap-2 md:gap-4">
        {ROW.map((k, i) => (
          <div key={k} className="relative overflow-hidden rounded-[3px] shadow-[0_14px_30px_-10px_rgba(0,0,0,.6)]" style={{ aspectRatio: "480/740" }}>
            <img src={look(`${k}-clean`)} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <motion.img
              src={look(`${k}-heat`)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              initial={false}
              animate={{ opacity: seen > i && seen <= ROW.length ? 1 : 0 }}
              transition={{ duration: 0.6 }}
            />
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-[13px] tracking-[0.04em]" style={{ color: "rgba(246,238,227,.7)" }}>
        Real gaze heat maps from 13 people, 6 seconds per cover
      </p>
    </div>
  )
}

/* ---- your first look: try it before seeing the data ----------------------------- */

const GAME = [
  { k: "b4", n: "Hysteria", d: "A face in the middle. Eyes landed on it at once, then ran up and down between the face and the title." },
  { k: "b5", n: "Atomic Habits", d: "No face. People read it like a page, top to bottom, and the round sales sticker got a late glance." },
  { k: "b6", n: "Fairy Tale", d: "No face, but a name readers know. Stephen King drew more author time than any other cover." },
  { k: "b7", n: "A Flicker in the Dark", d: "No face. The big title took the eye straight down the middle." },
  { k: "b8", n: "Wrong Place Wrong Time", d: "No clear anchor, and the most scattered heat map of all eight." },
]

function FirstLook() {
  const [i, setI] = useState(0)
  const [dot, setDot] = useState<[number, number] | null>(null)
  const g = GAME[i]
  const next = () => {
    setDot(null)
    setI((i + 1) % GAME.length)
  }
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:gap-12">
      <div className="mx-auto w-full max-w-[min(100%,46vh)]">
        <button
          type="button"
          className="relative block w-full cursor-crosshair overflow-hidden rounded-[4px] shadow-[0_20px_40px_-16px_rgba(0,0,0,.45)]"
          style={{ aspectRatio: "480/740" }}
          onClick={(e) => {
            if (dot) return
            const r = e.currentTarget.getBoundingClientRect()
            setDot([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100])
          }}
          aria-label={`Click where your eye went first on ${g.n}`}
        >
          <img src={look(`${g.k}-clean`)} alt={`Cover of ${g.n}`} className="absolute inset-0 h-full w-full object-cover" />
          <motion.img
            key={g.k}
            src={look(`${g.k}-heat`)}
            alt={`Heat map of where participants looked on ${g.n}`}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: dot ? 1 : 0 }}
            transition={{ duration: 0.8, delay: dot ? 0.3 : 0 }}
          />
          {dot ? (
            <motion.span
              className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white"
              style={{ left: `${dot[0]}%`, top: `${dot[1]}%`, boxShadow: "0 0 0 2px rgba(0,0,0,.5)" }}
              initial={{ scale: 2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            />
          ) : null}
        </button>
      </div>
      <div>
        <p className="text-[13px] uppercase tracking-[0.1em] opacity-60">
          Cover {i + 1} of {GAME.length}
        </p>
        <AnimatePresence mode="wait">
          <motion.div key={`${g.k}${dot ? 1 : 0}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {dot ? (
              <>
                <p className="mt-2 text-[30px] leading-tight md:text-[38px]" style={{ fontFamily: SERIF }}>
                  That's you. The heat is everyone else.
                </p>
                <p className="mt-3 max-w-[440px] text-[16px] leading-snug">{g.d}</p>
              </>
            ) : (
              <>
                <p className="mt-2 text-[30px] leading-tight md:text-[38px]" style={{ fontFamily: SERIF }}>
                  Click where your eye went first.
                </p>
                <p className="mt-3 max-w-[440px] text-[16px] leading-snug opacity-70">Don't think about it. That first spot is what the study measured.</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        {dot ? (
          <button type="button" onClick={next} className="mt-6 rounded-full px-5 py-2.5 text-[14px] font-[600]" style={{ background: BROWN, color: CREAM }}>
            Next cover →
          </button>
        ) : null}
      </div>
    </div>
  )
}

/* ---- the three cues ------------------------------------------------------------- */

const CUES = [
  { k: "b4", t: "A human face", d: "The brain has a fast, automatic system for faces. If anything grabs the eye before we choose to look, it should be this." },
  { k: "b5", t: "A bestseller label", d: "Social proof: if everyone bought it, maybe I want it too. It's a small sticker, so does anyone see it?" },
  { k: "b6", t: "A famous author", d: "A name you already trust. It only works if you know the name, so it should take a moment longer to matter." },
]

function Cues() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-3 md:gap-8">
      {CUES.map((c) => (
        <div key={c.t}>
          <img src={look(`${c.k}-clean`)} alt="" className="block w-[58%] rounded-[3px] shadow-[0_14px_30px_-14px_rgba(0,0,0,.5)]" />
          <p className="mt-4 text-[24px] leading-tight" style={{ fontFamily: SERIF }}>
            {c.t}
          </p>
          <p className="mt-1.5 text-[15px] leading-snug opacity-80">{c.d}</p>
        </div>
      ))}
    </div>
  )
}

/* ---- six seconds, played back ---------------------------------------------------- */

const FIRST = [
  { k: "face", n: "Face", t: 0.0, note: "33 of 50 first face looks were already there at 0 s: the face sat where the fixation cross had been." },
  { k: "title", n: "Title", t: 0.34, note: "Reached almost at once, on every cover." },
  { k: "author", n: "Author name", t: 2.28, note: "A third of the way in." },
  { k: "label", n: "Bestseller label", t: 3.82, note: "More than half the viewing gone, and about half the people never looked at it." },
] as const

function SixSeconds() {
  const [t, setT] = useState(0)
  const [run, setRun] = useState(false)
  const raf = useRef(0)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!run) return
    const start = performance.now() - t * 1000
    const tick = (now: number) => {
      const s = (now - start) / 1000
      if (s >= 6) {
        setT(6)
        setRun(false)
        return
      }
      setT(s)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run])
  // start by itself the first time it comes into view
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setT(0)
        setRun(true)
        io.disconnect()
      }
    }, { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const last = [...FIRST].reverse().find((f) => t >= f.t)
  return (
    <div ref={box} className="w-full">
      <div className="flex items-baseline justify-between">
        <p className="tabular-nums" style={{ fontFamily: SERIF, fontSize: "clamp(56px,7vw,96px)", lineHeight: 1 }}>
          {t.toFixed(2)}
          <span className="ml-1 text-[0.4em]">s</span>
        </p>
        <button
          type="button"
          onClick={() => {
            setT(0)
            setRun(true)
          }}
          className="rounded-full px-5 py-2.5 text-[14px] font-[600]"
          style={{ background: BROWN, color: CREAM }}
        >
          {run ? "Playing…" : "Play the 6 seconds"}
        </button>
      </div>
      <div className="relative mt-6 h-[4px] rounded-full bg-black/10">
        <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(t / 6) * 100}%`, background: BROWN }} />
        {FIRST.map((f) => (
          <span
            key={f.k}
            className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-transform"
            style={{ left: `${(f.t / 6) * 100}%`, background: t >= f.t ? AOI[f.k] : "#ccc", transform: `translate(-50%,-50%) scale(${t >= f.t ? 1.25 : 1})` }}
          />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((s) => (
          <span key={s} className="absolute top-4 -translate-x-1/2 text-[11px] opacity-50" style={{ left: `${(s / 6) * 100}%` }}>
            {s} s
          </span>
        ))}
      </div>
      <div className="mt-12 grid grid-cols-2 gap-2 md:grid-cols-4">
        {FIRST.map((f) => {
          const on = t >= f.t
          return (
            <div key={f.k} className="rounded-[6px] p-4 transition-all duration-300" style={{ background: on ? AOI[f.k] : "rgba(0,0,0,.04)", opacity: on ? 1 : 0.45 }}>
              <p className="text-[13px] font-[600]">{f.n}</p>
              <p className="mt-1 text-[28px] leading-none" style={{ fontFamily: SERIF }}>
                {f.t.toFixed(2)} s
              </p>
            </div>
          )
        })}
      </div>
      <p className="mt-4 min-h-[44px] text-[15px] leading-snug opacity-80">{last?.note}</p>
      <p className="text-[12px] opacity-50">Median time from the cover appearing to the first look at each area, from the raw Tobii export.</p>
    </div>
  )
}

/* ---- attention is a competition ----------------------------------------------------- */

function Share() {
  const [noTitle, setNoTitle] = useState(false)
  const rows = noTitle
    ? [
        { k: "face", n: "Face", v: 50.8 },
        { k: "author", n: "Author", v: 26.8 },
        { k: "label", n: "Label", v: 22.4 },
      ]
    : [
        { k: "title", n: "Title", v: 36.2 },
        { k: "face", n: "Face", v: 32.4 },
        { k: "author", n: "Author", v: 17.1 },
        { k: "label", n: "Label", v: 14.3 },
      ]
  return (
    <div className="w-full">
      <div className="flex h-[96px] w-full overflow-hidden rounded-[6px]">
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.div
              key={r.k}
              layout
              className="flex flex-col justify-end overflow-hidden p-3"
              style={{ background: AOI[r.k as keyof typeof AOI] }}
              initial={{ width: 0 }}
              animate={{ width: `${r.v}%` }}
              exit={{ width: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="whitespace-nowrap text-[22px] leading-none md:text-[28px]" style={{ fontFamily: SERIF }}>
                {r.v}%
              </span>
              <span className="mt-1 whitespace-nowrap text-[12px]">{r.n}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <button type="button" onClick={() => setNoTitle((v) => !v)} className="mt-4 rounded-full border px-4 py-2 text-[14px] font-[600]" style={{ borderColor: BROWN }}>
        {noTitle ? "Put the title back" : "Take the title away"}
      </button>
    </div>
  )
}

/* ---- said vs seen ---------------------------------------------------------------------- */

function SaidSeen() {
  const S = [
    { img: look("b4-clean"), n: "4 of 10", d: "named Hysteria the cover they noticed fastest. It also had the longest face dwell, 1.80 s." },
    { img: look("b5-clean"), n: "8 of 10", d: "remembered Atomic Habits, most likely because they already knew the book." },
    { img: look("b6-clean"), n: "7 of 10", d: "said they noticed the bestseller sticker. Their eyes agreed: they had looked at it for 2.5 s, against 0.3 s for the rest." },
  ]
  return (
    <div className="grid w-full gap-6 md:grid-cols-3">
      {S.map((s) => (
        <div key={s.n} className="flex gap-4">
          <img src={s.img} alt="" className="h-[120px] w-auto rounded-[3px]" />
          <div>
            <p className="text-[34px] leading-none" style={{ fontFamily: SERIF }}>
              {s.n}
            </p>
            <p className="mt-2 text-[14px] leading-snug opacity-80">{s.d}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export const eyeTracking: CaseStudy = {
  slug: "eye-tracking",
  intro:
    "Everyone says not to judge a book by its cover, and everyone does. We put 8 covers in front of an eye tracker to see which part of a cover catches the eye first and which part keeps it.",
  facts: [
    ["Course", "DEC206 Cognition and Emotion"],
    ["Team", "Shobhana Nagarkar and Siddhesh Nagawade"],
    ["Measured", "13 people, 8 covers, 6 seconds each"],
  ],
  hero: { src: `${F}/cover.webp`, alt: "Heat maps on eight book covers" },
  heroNode: <Hero />,
  skin: {
    paper: CREAM,
    paper2: "#EDE0CE",
    ink: BROWN,
    night: BROWN,
    accent: BROWN,
    accentInk: CREAM,
    display: SERIF,
    titleWeight: 400,
    titleTracking: "-0.01em",
    second: "italic",
    motion: "blur",
    radius: "4px",
  },
  chapters: [
    {
      id: "try",
      a: "Try it",
      b: "first",
      blocks: [
        { t: "text", lead: true, body: ["Before any numbers, see what you do. These are five of the covers from the study."] },
        { t: "custom", node: <FirstLook />, bleed: true },
      ],
    },
    {
      id: "cues",
      a: "Three",
      b: "cues",
      blocks: [
        {
          t: "text",
          body: [
            "Covers mix what you see with what others think. We picked the three cues publishers lean on most and asked which of them pulls the eye first and which one holds it.",
          ],
        },
        { t: "custom", node: <Cues />, bleed: true },
        {
          t: "text",
          body: [
            "To keep the cues apart, the 8 covers cover every combination: face or none, sticker or none, famous author or not. So any difference has one cause.",
          ],
        },
        { t: "img", src: `${F}/05-stimuli.webp`, alt: "The eight covers, one for each combination of the three cues", size: "wide" },
      ],
    },
    {
      id: "setup",
      a: "Measuring,",
      b: "not asking",
      blocks: [
        {
          t: "text",
          body: [
            "People can't tell you what they looked at first. They remember what they decided, not where their eyes went. An eye tracker records it instead.",
            "Each of 13 students sat alone about 60 cm from the screen. A cross showed for 2 seconds so every look started from the same point, then a cover for 6 seconds with no task, all 8 in random order so none got an unfair head start.",
          ],
        },
        {
          t: "row",
          items: [
            { src: ph("p01-03"), alt: "A participant at the eye tracking setup", caption: "The setup" },
            { src: ph("p12-31"), alt: "Gaze points over The Alchemist in Tobii Pro Lab", caption: "Gaze in Tobii Pro Lab" },
          ],
        },
        {
          t: "text",
          body: ["On every cover we marked four areas: face, title, author name and bestseller label. Every number below is about those four."],
        },
        { t: "img", src: ph("p05-09"), alt: "The Alchemist with its four areas of interest marked", size: "small" },
      ],
    },
    {
      id: "seconds",
      a: "The first",
      b: "six seconds",
      blocks: [{ t: "custom", node: <SixSeconds />, bleed: true }],
    },
    {
      id: "held",
      a: "What",
      b: "holds the eye",
      blocks: [
        {
          t: "text",
          body: [
            "Catching the eye and keeping it turned out to be different jobs. Across all covers the title held the most looking time, with the face close behind.",
            "Then we took the title out of the sums. The face jumped to half of everything left. Attention behaves like a fixed budget: remove one anchor and the others take its share.",
          ],
        },
        { t: "custom", node: <Share /> },
      ],
    },
    {
      id: "cueing",
      a: "Follow",
      b: "the gaze",
      blocks: [
        {
          t: "text",
          body: [
            "When the eye left a face, it went to the title 71 times out of 95. On these two covers the heat runs from the eyes on the cover straight to the words.",
            "Psychologists call it gaze cueing. For a designer it's a free arrow: put the face where it leads to the title.",
          ],
        },
        {
          t: "row",
          items: [
            { src: look("b3-heat"), alt: "Heat map on Where the Crawdads Sing", caption: "Where the Crawdads Sing" },
            { src: look("b4-heat"), alt: "Heat map on Hysteria", caption: "Hysteria" },
          ],
        },
      ],
    },
    {
      id: "said",
      a: "Said",
      b: "vs seen",
      blocks: [
        { t: "text", body: ["10 people filled a questionnaire afterwards. Mostly, what they said matched what their eyes did."] },
        { t: "custom", node: <SaidSeen />, bleed: true },
      ],
    },
    {
      id: "design",
      a: "For",
      b: "designers",
      blocks: [
        {
          t: "list",
          items: [
            "**Give a cover one strong anchor**, a big title or a clear face. The cover with neither got the most scattered looking.",
            "**Let the title carry the message.** It holds attention longest.",
            "**Use a face as the way in**, ideally looking toward the title.",
            "**Don't count on the bestseller sticker.** Half the viewers never reached it. If it matters, put it where the eye already goes.",
            "**A famous name helps only next to a strong title.** It works through what readers already know.",
          ],
        },
        {
          t: "note",
          text: "13 students from one institute, so these results are a first look, not a rule. Design students also read covers differently from most buyers.",
        },
      ],
    },
  ],
  credits: "Team project by Shobhana Nagarkar and Siddhesh Nagawade. DEC206 Cognition and Emotion, IIT Roorkee",
}
