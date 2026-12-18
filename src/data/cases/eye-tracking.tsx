import { AnimatePresence, motion } from "framer-motion"
import { Fragment, useEffect, useRef, useState } from "react"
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
            <img loading="lazy" decoding="async" src={look(`${k}-clean`)} alt="" className="absolute inset-0 h-full w-full object-contain" />
            <motion.img
              src={look(`${k}-heat`)}
              alt=""
              className="absolute inset-0 h-full w-full object-contain"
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
  { k: "b4", n: "Hysteria", d: "A face in the middle. It held the eye for 1.80 s, the longest face time of any cover. From the face, the eye kept going back to the title." },
  { k: "b5", n: "Atomic Habits", d: "No face. The title took most of the looking. Only 6 to 8 of the 13 people ever looked at the round sales sticker." },
  { k: "b6", n: "Fairy Tale", d: "No face, but a name readers know. Stephen King drew more author time than any other cover." },
  { k: "b7", n: "A Flicker in the Dark", d: "No face and no famous name. All 13 people looked at the title. Only 6 ever looked at the author's name." },
  { k: "b8", n: "Wrong Place Wrong Time", d: "No face, no famous name, no sticker. With nothing to compete, the title held the eye for 1.97 s, longer than on any other cover." },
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
          <img loading="lazy" decoding="async" src={look(`${g.k}-clean`)} alt={`Cover of ${g.n}`} className="absolute inset-0 h-full w-full object-contain" />
          <motion.img
            key={g.k}
            src={look(`${g.k}-heat`)}
            alt={`Heat map of where participants looked on ${g.n}`}
            className="absolute inset-0 h-full w-full object-contain"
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
          <img loading="lazy" decoding="async" src={look(`${c.k}-clean`)} alt="" className="block w-[58%] rounded-[3px] shadow-[0_14px_30px_-14px_rgba(0,0,0,.5)]" />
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

/* ---- the eight covers: every mix of the three cues ------------------------------ */

const COVERS = [
  { k: "b1", n: "The Alchemist", f: 1, l: 1, a: 1 },
  { k: "b2", n: "Harry Potter", f: 1, l: 0, a: 1 },
  { k: "b3", n: "Where the Crawdads Sing", f: 1, l: 1, a: 0 },
  { k: "b4", n: "Hysteria", f: 1, l: 0, a: 0 },
  { k: "b5", n: "Atomic Habits", f: 0, l: 1, a: 1 },
  { k: "b6", n: "Fairy Tale", f: 0, l: 0, a: 1 },
  { k: "b7", n: "A Flicker in the Dark", f: 0, l: 1, a: 0 },
  { k: "b8", n: "Wrong Place Wrong Time", f: 0, l: 0, a: 0 },
] as const

const CUE_KEYS = [
  { k: "f", n: "Face" },
  { k: "l", n: "Bestseller label" },
  { k: "a", n: "Famous author" },
] as const

function EightCovers() {
  const [cue, setCue] = useState<"f" | "l" | "a" | null>("f")
  const name = CUE_KEYS.find((c) => c.k === cue)?.n.toLowerCase()
  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2">
        {CUE_KEYS.map((c) => (
          <button
            key={c.k}
            type="button"
            onClick={() => setCue(cue === c.k ? null : c.k)}
            className="rounded-full border px-4 py-1.5 text-[14px] font-[600] transition-colors"
            style={{ borderColor: BROWN, background: cue === c.k ? BROWN : "transparent", color: cue === c.k ? CREAM : BROWN }}
          >
            {c.n}
          </button>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-4 gap-2 md:gap-3">
        {COVERS.map((c) => {
          const on = !cue || c[cue] === 1
          return (
            <div key={c.k} className="transition-opacity duration-300" style={{ opacity: on ? 1 : 0.22 }}>
              <img loading="lazy" decoding="async" src={look(`${c.k}-clean`)} alt={`Cover of ${c.n}`} className="block aspect-[188/292] w-full rounded-[3px] object-contain shadow-[0_10px_24px_-12px_rgba(0,0,0,.5)]" />
              <p className="mt-1.5 text-[11px] leading-tight opacity-70 md:text-[12px]">{c.n}</p>
            </div>
          )
        })}
      </div>
      <p className="mt-4 min-h-[44px] text-[15px] leading-snug opacity-80">
        {cue
          ? `4 of the 8 covers have a ${name}. The other 4 are the same mix without it, so a difference between the two halves points to the ${name}.`
          : "Pick a cue to see which covers carry it."}
      </p>
    </div>
  )
}

/* ---- the four areas on every cover ------------------------------------------------ */

function Areas() {
  const A = [
    { k: "title", n: "Title" },
    { k: "face", n: "Face" },
    { k: "author", n: "Author name" },
    { k: "label", n: "Bestseller label" },
  ] as const
  return (
    <div className="flex w-full items-start gap-5 md:gap-8">
      <img loading="lazy" decoding="async" src={ph("p05-09")} alt="The Alchemist with its four areas of interest drawn in Tobii Pro Lab" className="block w-[46%] max-w-[300px] rounded-[3px] shadow-[0_16px_34px_-16px_rgba(0,0,0,.5)]" />
      <div className="pt-1">
        <p className="text-[12px] uppercase tracking-[0.12em] opacity-60">Areas of interest</p>
        <ul className="mt-3 space-y-2.5">
          {A.map((a) => (
            <li key={a.k} className="flex items-center gap-2.5 text-[15px]">
              <span className="h-3.5 w-3.5 shrink-0 rounded-[3px]" style={{ background: AOI[a.k] }} />
              {a.n}
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-[30ch] text-[13px] leading-snug opacity-60">Drawn by hand in Tobii Pro Lab on all 8 covers. Each area keeps its colour in every chart below.</p>
      </div>
    </div>
  )
}

/* ---- was each cue even seen ------------------------------------------------------- */

type Cell = number | number[] | null
const SEEN: { k: string; n: string; v: [Cell, Cell, Cell, Cell] }[] = [
  { k: "b1", n: "The Alchemist", v: [13, 13, 7, 6] },
  { k: "b2", n: "Harry Potter", v: [13, 11, 8, null] },
  { k: "b3", n: "Crawdads", v: [12, 13, 7, [6, 10]] },
  { k: "b4", n: "Hysteria", v: [13, 13, 11, null] },
  { k: "b5", n: "Atomic Habits", v: [13, null, 11, [6, 8]] },
  { k: "b6", n: "Fairy Tale", v: [13, null, 13, null] },
  { k: "b7", n: "A Flicker in the Dark", v: [13, null, 6, 9] },
  { k: "b8", n: "Wrong Place Wrong Time", v: [13, null, 12, null] },
]
const SEEN_COLS = [
  { k: "title", n: "Title" },
  { k: "face", n: "Face" },
  { k: "author", n: "Author" },
  { k: "label", n: "Label" },
] as const

function Seen() {
  const [col, setCol] = useState<number | null>(null)
  return (
    <div className="w-full">
      <div className="grid grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] items-end gap-x-2 gap-y-2 md:gap-x-3">
        <span />
        {SEEN_COLS.map((c, i) => (
          <button
            key={c.k}
            type="button"
            onClick={() => setCol(col === i ? null : i)}
            className="flex items-center gap-1.5 text-left text-[12px] font-[600] md:text-[13px]"
            style={{ opacity: col === null || col === i ? 1 : 0.4 }}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: AOI[c.k] }} />
            {c.n}
          </button>
        ))}
        {SEEN.map((r) => (
          <Fragment key={r.k}>
            <div className="flex min-w-0 items-center gap-2">
              <img loading="lazy" decoding="async" src={look(`${r.k}-clean`)} alt="" className="h-9 w-6 shrink-0 rounded-[2px] object-cover" />
              <span className="truncate text-[12px] md:text-[13px]">{r.n}</span>
            </div>
            {r.v.map((v, i) => {
              const parts = v === null ? [] : Array.isArray(v) ? v : [v]
              return (
                <div key={i} className="transition-opacity duration-300" style={{ opacity: col === null || col === i ? 1 : 0.25 }}>
                  {parts.length ? (
                    <>
                      <p className="text-[17px] leading-none tabular-nums md:text-[20px]" style={{ fontFamily: SERIF }}>
                        {parts.join(" and ")}
                      </p>
                      {parts.map((n, j) => (
                        <div key={j} className="mt-1 h-[5px] w-full overflow-hidden rounded-full bg-black/10">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: AOI[SEEN_COLS[i].k] }}
                            initial={{ width: 0 }}
                            whileInView={{ width: `${(n / 13) * 100}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                      ))}
                    </>
                  ) : (
                    <p className="text-[13px] opacity-30">none</p>
                  )}
                </div>
              )
            })}
          </Fragment>
        ))}
      </div>
      <p className="mt-4 text-[12px] opacity-50">People out of 13 who looked at each area at least once. Two covers carry two separate labels. Tap a column to focus on it.</p>
    </div>
  )
}

/* ---- follow the gaze: every look on the four face covers -------------------------- */

const PATHS = [
  { k: "b1", n: "The Alchemist", m: 19, of: 26 },
  { k: "b2", n: "Harry Potter", m: 10, of: 10 },
  { k: "b3", n: "Where the Crawdads Sing", m: 13, of: 21 },
  { k: "b4", n: "Hysteria", m: 29, of: 38 },
]

function Gaze() {
  const [heat, setHeat] = useState(false)
  return (
    <div className="w-full">
      <div className="flex gap-2">
        {[
          { v: false, l: "Every look" },
          { v: true, l: "Heat map" },
        ].map((b) => (
          <button
            key={b.l}
            type="button"
            onClick={() => setHeat(b.v)}
            className="rounded-full border px-4 py-1.5 text-[14px] font-[600] transition-colors"
            style={{ borderColor: BROWN, background: heat === b.v ? BROWN : "transparent", color: heat === b.v ? CREAM : BROWN }}
          >
            {b.l}
          </button>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
        {PATHS.map((p) => (
          <div key={p.k}>
            <div className="relative overflow-hidden rounded-[3px] shadow-[0_14px_30px_-14px_rgba(0,0,0,.5)]" style={{ aspectRatio: "304/467" }}>
              <img loading="lazy" decoding="async" src={look(`${p.k}-path`)} alt={`Every fixation of every participant on ${p.n}`} className="absolute inset-0 h-full w-full object-contain" />
              <motion.img
                src={look(`${p.k}-heat`)}
                alt={`Heat map on ${p.n}`}
                className="absolute inset-0 h-full w-full object-contain"
                initial={false}
                animate={{ opacity: heat ? 1 : 0 }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="mt-3 text-[28px] leading-none" style={{ fontFamily: SERIF }}>
              {p.m} of {p.of}
            </p>
            <p className="mt-1 text-[13px] leading-snug opacity-70">moves away from the face went to the title</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[12px] opacity-50">Every look of every participant in the 6 seconds, one colour per person. Circle size is how long the look lasted. Drawn from the raw Tobii export.</p>
    </div>
  )
}

/* ---- said vs seen ---------------------------------------------------------------------- */

function SaidSeen() {
  const S = [
    { k: "b4", n: "4 of 10", d: "named Hysteria the cover they noticed fastest. It also had the longest face time, 1.80 s." },
    { k: "b5", n: "8 of 10", d: "remembered Atomic Habits afterwards, most likely because they already knew the book." },
    { k: "b7", n: "7 of 10", d: "said they noticed a bestseller sticker. Their eyes agreed: 2.5 s on the stickers, against 0.3 s for the rest." },
    { k: "b2", n: "3 of 10", d: "picked Harry Potter as the book they would buy, the most common pick. Again, most likely because they knew it." },
  ]
  return (
    <div className="grid w-full gap-x-8 gap-y-7 md:grid-cols-2">
      {S.map((s) => (
        <div key={s.k} className="flex gap-4">
          <img loading="lazy" decoding="async" src={look(`${s.k}-clean`)} alt="" className="h-[112px] w-auto shrink-0 rounded-[3px] shadow-[0_10px_22px_-12px_rgba(0,0,0,.5)]" />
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
      a: "The",
      b: "question",
      blocks: [
        {
          t: "text",
          body: [
            "Publishers put three things on a cover to stop a browser. We asked which of them pulls the eye first, and which one holds it.",
          ],
        },
        { t: "custom", node: <Cues />, bleed: true },
        {
          t: "text",
          body: [
            "Each cue had been studied before, but one at a time, and mostly by asking readers what they noticed. Nobody had put all three on one set of covers and watched where the eyes went.",
            "Our guess going in: **the face would win**, both first and longest.",
          ],
        },
      ],
    },
    {
      id: "setup",
      a: "How we",
      b: "measured",
      blocks: [
        {
          t: "text",
          body: [
            "To keep the cues apart, we picked 8 real covers that cover every mix: face or none, sticker or none, famous author or not.",
            "That way each cue sits on exactly half the covers. Try it.",
          ],
        },
        { t: "custom", node: <EightCovers /> },
        {
          t: "text",
          body: [
            "People can't tell you where they looked first. They remember what they decided. So we used a Tobii eye tracker instead of a survey.",
            "Each of 13 students sat alone, about 60 cm from the screen. A cross showed for 2 seconds so every look started from the same spot. Then a cover for 6 seconds, with no task, so nobody was hunting for anything. All 8 came in random order, so no cover got the fresh first look every time.",
          ],
        },
        {
          t: "row",
          items: [
            { src: ph("p01-03"), alt: "A participant at the eye tracking setup", caption: "The setup" },
            { src: ph("p12-31"), alt: "Gaze points over The Alchemist in Tobii Pro Lab", caption: "Gaze in Tobii Pro Lab" },
          ],
        },
        { t: "text", body: ["On every cover we marked the same four areas. Every number below is about those four."] },
        { t: "custom", node: <Areas /> },
      ],
    },
    {
      id: "seconds",
      a: "The first",
      b: "six seconds",
      blocks: [
        { t: "custom", node: <SixSeconds />, bleed: true },
        {
          t: "text",
          body: [
            "Then a simpler question: did people look at each area at all?",
            "The title reached almost everyone on every cover. The bestseller label reached about half.",
          ],
        },
        { t: "custom", node: <Seen /> },
      ],
    },
    {
      id: "held",
      a: "What",
      b: "holds the eye",
      blocks: [
        {
          t: "text",
          body: [
            "Catching the eye and keeping it turned out to be different jobs. Across all covers the title held the most looking time, with the face close behind. The title led on 6 of 8 covers. The face led only on The Alchemist and Hysteria.",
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
            "Our guess was half right. The face didn't hold the eye longest, but it was a way in. When the eye left a face, it went to the title next 71 times out of 95.",
            "That happened even where the face looks away from the title. On Crawdads and Hysteria the face does look toward it, which may help, but 4 covers are too few to say.",
          ],
        },
        { t: "custom", node: <Gaze />, bleed: true },
      ],
    },
    {
      id: "said",
      a: "Said",
      b: "vs seen",
      blocks: [
        {
          t: "text",
          body: [
            "10 people filled a short questionnaire afterwards. Mostly, what they said matched what their eyes did.",
            "One gap: on the face covers, 4 said they looked at the title first, 3 said the face and 3 weren't sure.",
          ],
        },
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
            "**Let the title carry the cover.** All 13 people looked at it on 7 of 8 covers, and it held the eye longest on 6.",
            "**Use a face as the way in.** From the face, the eye went to the title 71 times out of 95.",
            "**Don't count on the bestseller sticker.** About half the viewers never looked at it. If it matters, put it where the eye already goes.",
            "**A famous name works when people know it.** Stephen King's name held the eye for 1.03 s, the most of any author.",
            "**Every extra cue takes a share.** With no face, name or sticker, Wrong Place Wrong Time's title got 1.97 s, the most of all.",
          ],
        },
        {
          t: "text",
          body: [
            "**If I ran it again,** I'd test with newly designed covers, so nobody already knows the book. I'd start the cross away from where faces sit, so no look begins on a face by accident. And I'd ask people to think aloud, since gaze shows where people looked and says little about what they thought.",
          ],
        },
        { t: "img", src: ph("p15-36"), alt: "A participant looking at The Alchemist on screen while a researcher takes notes beside him", caption: "A session in the lab" },
        {
          t: "note",
          text: "13 students from one institute, so treat these results as a first look. Design students may also read covers differently from most buyers.",
        },
      ],
    },
  ],
  credits: "Team project by Shobhana Nagarkar and Siddhesh Nagawade. DEC206 Cognition and Emotion, IIT Roorkee",
}
