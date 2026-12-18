import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { getLenis, useMedia } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * The page's dial: a column of ticks like the edge of a watch face. The long
 * ticks are chapters. Hover (or drag on a phone) to read them, click to jump;
 * phones tick under the thumb as you cross each chapter.
 */

type Ch = { id: string; label: string }

const MINOR = 4 // small ticks between two chapters
/* Phones that can vibrate get a real tap (Android). Everywhere else, a
   very quiet click stands in for it, like the detent of a watch crown. */
let ctx: AudioContext | null = null
function tick(strong = false) {
  // browsers only allow these after the visitor has tapped or clicked once
  if (!navigator.userActivation?.hasBeenActive) return
  try {
    if ("vibrate" in navigator && navigator.vibrate(strong ? 12 : 5)) return
  } catch {
    /* some browsers refuse */
  }
  try {
    ctx ??= new AudioContext()
    if (ctx.state === "suspended") void ctx.resume()
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = "triangle"
    o.frequency.setValueAtTime(strong ? 1900 : 2600, t)
    o.frequency.exponentialRampToValueAtTime(strong ? 700 : 1200, t + 0.03)
    g.gain.setValueAtTime(strong ? 0.05 : 0.025, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + 0.05)
  } catch {
    /* no sound, no problem */
  }
}
const buzz = (ms = 6) => tick(ms >= 8)

function jump(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const l = getLenis()
  if (l) l.scrollTo(el, { offset: -24, duration: 1.4 })
  else el.scrollIntoView({ behavior: "smooth" })
}

export function ChapterDial({ chapters }: { chapters: Ch[] }) {
  const [active, setActive] = useState(-1)
  const [within, setWithin] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  const [pointerY, setPointerY] = useState<number | null>(null)
  const rail = useRef<HTMLDivElement>(null)
  const last = useRef(-1)
  const phone = !useMedia("(min-width: 768px)")

  // where are we: which chapter, and how far through it
  useEffect(() => {
    const read = () => {
      const mark = window.scrollY + window.innerHeight * 0.4
      let a = -1
      let frac = 0
      chapters.forEach((c, i) => {
        const el = document.getElementById(c.id)
        if (!el) return
        const top = el.getBoundingClientRect().top + window.scrollY
        if (mark >= top) {
          a = i
          frac = Math.min(1, (mark - top) / Math.max(1, el.offsetHeight))
        }
      })
      setActive(a)
      setWithin(frac)
      if (a !== last.current && last.current !== -1 && a !== -1 && navigator.userActivation?.hasBeenActive) {
        try {
          navigator.vibrate?.(8)
        } catch {
          /* fine */
        }
      }
      last.current = a
    }
    // measure at most once a frame, however many scroll events arrive
    let raf = 0
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), read()))
    }
    read()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [chapters])

  const n = chapters.length
  const ticks: { major: number | null; pos: number }[] = []
  for (let i = 0; i < n; i++) {
    ticks.push({ major: i, pos: i / n })
    for (let m = 1; m <= MINOR; m++) ticks.push({ major: null, pos: (i + m / (MINOR + 1)) / n })
  }
  ticks.push({ major: null, pos: 1 })
  const fill = active < 0 ? 0 : (active + within) / n

  // which chapter sits under a point on the rail
  const pick = (clientY: number) => {
    const r = rail.current?.getBoundingClientRect()
    if (!r) return null
    if (clientY < r.top - 24 || clientY > r.bottom + 24) return null
    const p = (clientY - r.top) / r.height
    return Math.max(0, Math.min(n - 1, Math.floor(p * n)))
  }

  const onMove = (e: React.PointerEvent) => {
    const r = rail.current?.getBoundingClientRect()
    if (r) setPointerY((e.clientY - r.top) / r.height)
    const h = pick(e.clientY)
    if (h !== hover) {
      setHover(h)
      if (h !== null) buzz(4)
      if (e.pointerType !== "mouse" && e.buttons && h !== null) jump(chapters[h].id)
    }
  }

  return (
    <nav
      aria-label="Chapters"
      className="fixed inset-y-0 left-0 z-40 select-none"
      style={{ width: open ? "min(380px, 88vw)" : phone ? 16 : 56 }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerMove={onMove}
      onPointerLeave={() => {
        setOpen(false)
        setHover(null)
        setPointerY(null)
      }}
      onClick={() => {
        if (hover !== null) {
          buzz(10)
          jump(chapters[hover].id)
        }
      }}
    >
      {/* a soft blur that fades out to the right, no card */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 backdrop-blur-[22px] [-webkit-mask-image:linear-gradient(90deg,#000_35%,transparent)] [mask-image:linear-gradient(90deg,#000_35%,transparent)]"
        style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--color-paper) 35%, transparent), transparent)" }}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.35 }}
      />
      <div
        ref={rail}
        className="absolute left-0.5 top-1/2 h-[46vh] w-[18px] -translate-y-1/2 cursor-pointer touch-none md:left-4 md:h-[58vh] md:w-[40px]"
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return
          const h = pick(e.clientY)
          if (h !== null) {
            buzz(10)
            jump(chapters[h].id)
          }
        }}
      >
        {/* the spine and how far we've read */}
        <div className="absolute left-[3px] top-0 h-full w-[2px] rounded-full bg-ink/12" />
        <motion.div className="absolute left-[3px] top-0 w-[2px] rounded-full bg-accent" animate={{ height: `${fill * 100}%` }} transition={{ type: "spring", stiffness: 160, damping: 28 }} />

        {ticks.map((t, k) => {
          // ticks near the pointer grow, like a dock
          const d = pointerY === null ? 1 : Math.abs(pointerY - t.pos)
          const grow = open && pointerY !== null ? Math.max(0, 1 - d * 7) : 0
          const isActive = t.major !== null && t.major === active
          if (phone && t.major === null) return null
          const base = t.major !== null ? (phone ? 6 : 14) : 6
          return (
            <span
              key={k}
              className={cn(
                "absolute left-[3px] h-[1.5px] -translate-y-1/2 rounded-full transition-[width,background-color] duration-200",
                t.major !== null ? (isActive ? "bg-ink" : "bg-ink/55") : t.pos <= fill ? "bg-ink/45" : "bg-ink/20",
              )}
              style={{ top: `${t.pos * 100}%`, width: base + grow * (t.major !== null ? 14 : 8) }}
            />
          )
        })}

        {/* chapter names, shown on hover */}
        <AnimatePresence>
          {open
            ? chapters.map((c, i) => (
                <motion.button
                  type="button"
                  key={c.id}
                  onClick={() => jump(c.id)}
                  className={cn(
                    "label absolute left-[40px] -translate-y-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-left transition-colors md:left-[48px]",
                    i === hover ? "bg-ink text-paper" : i === active ? "bg-accent text-accent-ink" : "text-ink/70",
                  )}
                  style={{ top: `${(i / n) * 100}%` }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: i === hover ? 6 : 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.35, delay: i * 0.025 }}
                >
                  <span className="mr-2 opacity-50">{String(i + 1).padStart(2, "0")}</span>
                  {c.label}
                </motion.button>
              ))
            : null}
        </AnimatePresence>
      </div>
    </nav>
  )
}
