import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { ProjectVisual } from "./ProjectVisual"
import { RollText } from "./bits"
import { PageLink } from "./PageLink"
import { FEATURED, type Project } from "@/data/projects"
import { getLenis, reducedMotion, scrollToY, travelling, useSoft } from "@/lib/motion"
import { READ, Track, addTimed, lineWidth, loop, type Pt } from "@/lib/thread"
import { GRAIN } from "@/lib/grain"
import { prefetchRoute } from "@/lib/routes"
import { cn } from "@/lib/utils"

/**
 * The work, on one stage that stays put while you scroll. Two words part to
 * make room, then each project slides in from the right out of focus,
 * settles sharp in the middle and stays a while, then steps back to the
 * left while the next one is already peeking in. The line comes down
 * between the words, runs along the bottom as a progress bar with a little
 * loop for each project, and leaves at the bottom for the footer.
 */

const N = FEATURED.length
/** The stage's timeline, in project-lengths: an intro, one per project, an outro. */
const INTRO = 0.7
const OUTRO = 0.55
const TOTAL = INTRO + N + OUTRO
/** Scrolling per project-length, in screen heights. */
const UNIT = 1
const centre = (i: number) => INTRO + i + 0.5

const WIDTH: Record<string, string> = {
  landscape: "w-[86vw] md:w-[min(48vw,84vh)]",
  devices: "w-[88vw] md:w-[min(46vw,72vh)]",
  reel: "w-[42vw] md:w-[min(18vw,29vh)]",
  film: "w-[94vw] md:w-[min(62vw,118vh)]",
  screen: "w-[80vw] md:w-[min(42vw,74vh)]",
  sheet: "w-[80vw] md:w-[min(40vw,60vh)]",
  image: "w-[88vw] md:w-[min(44vw,62vh)]",
}

/** The radius of the loop around each project number (the line's middle). */
const ringR = (vw: number) => (vw < 768 ? 17 : vw < 1280 ? 21 : 23)

type Geo = { vw: number; vh: number; top: number; inX: number }

/* ---- the line's stretch across the stage --------------------------------- */

function buildLine({ vw, vh, top, inX }: Geo) {
  const U = UNIT * vh
  const T = (p: number) => top + p * U
  const R = READ * vh
  const phone = vw < 768
  const x0 = vw * (phone ? 0.08 : 0.035)
  const x1 = vw * (phone ? 0.92 : 0.965)
  // each loop is big enough to hold its number, whatever the screen
  const r = ringR(vw)
  const yb = vh - (phone ? 30 : 40)
  const tickX = (i: number) => x0 + ((i + 0.5) / N) * (x1 - x0)
  const cornerX = Math.min(x0 + vw * 0.035, tickX(0) - r * 2.4)

  const pts: Pt[] = []
  const times: (number | null)[] = []
  const at = (p: Pt, t: number | null = null) => {
    pts.push(p)
    times.push(t)
  }

  if (phone) {
    // phones have no gap beside the words: swing over above them and run down
    // the left edge, so the line never crosses a headline
    at([inX, 0], top - R)
    at([inX - vw * 0.12, vh * 0.05])
    at([vw * 0.16, vh * 0.085])
    at([5, vh * 0.15])
    at([5, R], T(0))
    at([5, R + (yb - R) * 0.6])
    at([6, yb - 26])
    at([x0 + 2, yb], T(INTRO - 0.05))
  } else {
    // in from the top, between the two words, as the stage settles
    at([inX, 0], top - R)
    at([inX + vw * 0.004, R * 0.55])
    at([inX - vw * 0.006, R], T(0))
    // down to the bottom-left corner while the words part
    // (staying above the loops, so it never crosses a number)
    at([inX - vw * 0.16, R + (yb - R) * 0.5])
    at([cornerX - vw * 0.01, yb - r * 3.2])
    at([cornerX, yb], T(INTRO - 0.05))
  }

  // along the bottom: a small loop as each project arrives
  FEATURED.forEach((_, i) => {
    const tx = tickX(i)
    const c = centre(i)
    at([tx - r * 1.6, yb], T(c - 0.3))
    const ring = loop(tx, yb - r, r, r, Math.PI / 2, -Math.PI * 2, 14, 0)
    ring.forEach((p, k) => at(p, k === ring.length - 1 ? T(c - 0.08) : null))
    at([tx + r * 1.6, yb], null)
  })
  at([x1 - vw * 0.01, yb], T(INTRO + N))

  // one turn at the end, then down and out of the stage
  const outX = x1 - (phone ? 30 : 46)
  at([x1 + 4, yb - 22])
  at([x1 - 14, yb - 48])
  at([outX - 16, yb - 30])
  at([outX, yb + (vh - yb) * 0.6])
  at([outX, vh], T(TOTAL))

  const track = addTimed(new Track(), pts, times).finish()
  return { track, outX, yb, r, tickX }
}

/* ---- one project on the stage ---------------------------------------------- */

function Card({ p, i, prog, phone }: { p: Project; i: number; prog: MotionValue<number>; phone: boolean }) {
  const c = centre(i)
  const at = [c - 1.15, c - 0.78, c - 0.18, c + 0.18, c + 0.78, c + 1.5]
  const x = useTransform(prog, at, phone ? ["74vw", "60vw", "0vw", "0vw", "-52vw", "-56vw"] : ["62vw", "44vw", "0vw", "0vw", "-37vw", "-40vw"])
  const scale = useTransform(prog, at, [0.46, 0.46, 1, 1, 0.4, 0.38])
  const rotate = useTransform(prog, at, [10, 8, 0, 0, -6, -8])
  const opacity = useTransform(prog, at, [0, 1, 1, 1, 1, 0])
  const blur = useTransform(prog, at, [16, 6, 0, 0, 3, 10])
  // whole pixels only: the blur is redrawn far less often while it moves
  const filter = useTransform(blur, (b) => (b < 0.5 ? "none" : `blur(${Math.round(b)}px)`))
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"))
  const zIndex = useTransform(prog, (v) => (Math.abs(v - c) < 0.5 ? 3 : 1))

  return (
    <motion.div className="absolute left-1/2 top-[57%] -translate-x-1/2 -translate-y-1/2 will-change-[transform,filter] md:top-[55%]" style={{ x, scale, rotate, opacity, filter, visibility, zIndex }}>
      <PageLink
        to={`/work/${p.slug}`}
        label={p.title}
        data-cursor="Open project"
        aria-label={`${p.title}: open the project`}
        className={cn("group block text-left", WIDTH[p.shape])}
      >
        <span className="block transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.025]">
          <ProjectVisual p={p} />
        </span>
      </PageLink>
    </motion.div>
  )
}

/** The name and the words about the project in front. */
function Caption({ p, i, prog }: { p: Project; i: number; prog: MotionValue<number> }) {
  const c = centre(i)
  const y = useTransform(prog, [c - 0.5, c - 0.2, c + 0.28, c + 0.55], ["110%", "0%", "0%", "-110%"])
  const shown = useTransform(prog, [c - 0.5, c - 0.45, c + 0.5, c + 0.55], [0, 1, 1, 0])
  const opacity = useTransform(prog, [c - 0.42, c - 0.18, c + 0.28, c + 0.48], [0, 1, 1, 0])
  const blur = useTransform(prog, [c - 0.42, c - 0.18, c + 0.28, c + 0.48], [10, 0, 0, 10])
  const filter = useTransform(blur, (b) => (b < 0.15 ? "none" : `blur(${b.toFixed(1)}px)`))
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"))

  return (
    <>
      <div className="pointer-events-none absolute left-4 right-4 top-[12svh] md:left-[3vw] md:right-auto md:top-[13svh] md:w-[50vw]">
        <div className="overflow-hidden">
          <motion.p className="label text-muted" style={{ y, opacity: shown }}>
            {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")} · {p.title}
          </motion.p>
        </div>
        <div className="overflow-hidden pb-[0.08em]">
          <motion.h3 className="mt-2 text-[8.4vw] font-[760] leading-[0.98] tracking-[-0.04em] text-balance md:text-[3.3vw]" style={{ y, opacity: shown }}>
            {p.hook}
          </motion.h3>
        </div>
      </div>
      <motion.div
        className="pointer-events-auto absolute bottom-[12svh] left-4 right-4 md:bottom-auto md:left-auto md:right-[3vw] md:top-[13.5svh] md:w-[22vw]"
        style={{ opacity, filter, visibility }}
      >
        <p className="label text-muted">
          {p.kind} · {p.year}
        </p>
        <p className="mt-2 hidden text-[15px] leading-snug md:block md:text-[17px]">{p.line}</p>
        <PageLink to={`/work/${p.slug}`} label={p.title} className="roll-host mt-3 inline-flex h-11 items-center rounded-full bg-ink px-5 text-[15px] font-[620] tracking-[-0.01em] text-paper">
          <RollText text="Open project →" />
        </PageLink>
      </motion.div>
    </>
  )
}

/* ---- the stage ------------------------------------------------------------- */

export function Works() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const gapRef = useRef<HTMLSpanElement>(null)
  const [g, setG] = useState<Geo | null>(null)
  const [active, setActive] = useState(-1)

  useLayoutEffect(() => {
    const calc = () => {
      const s = sectionRef.current
      const stage = stageRef.current
      const gap = gapRef.current
      if (!s || !stage || !gap) return
      const next: Geo = {
        vw: document.documentElement.clientWidth,
        vh: stage.offsetHeight,
        top: Math.round(s.getBoundingClientRect().top + window.scrollY),
        inX: Math.round(gap.offsetLeft + gap.offsetWidth / 2),
      }
      setG((prev) => (prev && prev.vw === next.vw && prev.vh === next.vh && prev.top === next.top && prev.inX === next.inX ? prev : next))
    }
    calc()
    const ro = new ResizeObserver(calc)
    if (sectionRef.current?.parentElement) ro.observe(sectionRef.current.parentElement)
    window.addEventListener("resize", calc)
    document.fonts?.ready.then(calc)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", calc)
    }
  }, [])

  // tell the page's line where the hand-over points are
  useEffect(() => {
    if (g) window.dispatchEvent(new Event("thread:measure"))
  }, [g])

  const line = useMemo(() => (g ? buildLine(g) : null), [g])
  const phone = !!g && g.vw < 768

  const { scrollY } = useScroll()
  const prog = useMotionValue(-1)
  // the projects follow the scroll with a little weight, so they never jerk
  const soft = useSoft(prog, 0.0005)
  const drawn = useMotionValue(0)
  // a path of length 0 still shows its round end as a dot: hide it until it starts
  const shown = useTransform(drawn, (v) => (v > 0.0005 ? 1 : 0))
  const update = useCallback(() => {
    if (!g || !line) return
    const y = scrollY.get()
    const v = (y - g.top) / (UNIT * g.vh)
    prog.set(v)
    drawn.set(line.track.at(y) / line.track.length)
    const a = Math.floor(v - INTRO)
    setActive(a >= 0 && a < N ? a : -1)
  }, [g, line, scrollY, prog, drawn])
  useMotionValueEvent(scrollY, "change", update)
  useLayoutEffect(update, [update])

  // where the stage is already gliding to (shared with the number buttons)
  const aimRef = useRef<number | null>(null)
  const jump = (i: number) => {
    if (!g) return
    const y = g.top + centre(i) * UNIT * g.vh
    aimRef.current = y
    setActive(i) // light the number at once
    scrollToY(y, 0.7)
  }

  // Helping the scroll along. The moment you let go (wheel, trackpad or
  // finger), the stage works out where your scroll was heading, picks the
  // project there (never one behind you), and carries on into it at the
  // speed you were already moving: no stop, then start. It never acts while
  // you are still scrolling, nor on the way into or out of the stage.
  useEffect(() => {
    if (!g || reducedMotion()) return
    const U = UNIT * g.vh
    const yOf = (i: number) => g.top + centre(i) * U
    let raf = 0
    let prevY = window.scrollY
    let vel = 0 // px per frame, smoothed
    let lastInput = performance.now()
    let held = false

    const input = () => {
      lastInput = performance.now()
      aimRef.current = null
    }
    const down = () => {
      held = true
      input()
    }
    const up = () => {
      held = false
      input()
    }

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const y = window.scrollY
      vel = vel * 0.6 + (y - prevY) * 0.4
      prevY = y
      if (held || travelling() || aimRef.current !== null || performance.now() - lastInput < 90) return

      // where the scroll would come to rest by itself
      const lenis = getLenis()
      const gliding = lenis && lenis.isScrolling === "smooth"
      const land = gliding ? lenis.targetScroll : y + vel * 18
      const vLand = (land - g.top) / U
      const vNow = (y - g.top) / U
      if (vNow < centre(0) - 0.65 || vNow > centre(N - 1) + 0.45) return
      if (vLand > centre(N - 1) + 0.45) return // heading out to the rest of the work

      const dir = Math.abs(vel) < 0.6 ? 0 : Math.sign(vel)
      let i = Math.round(vLand - INTRO - 0.5 + dir * 0.15)
      i = Math.max(0, Math.min(N - 1, i))
      if (dir > 0 && yOf(i) < y - 1 && i < N - 1) i++
      if (dir < 0 && yOf(i) > y + 1 && i > 0) i--
      const target = yOf(i)
      const dist = target - y
      aimRef.current = target
      if (Math.abs(dist) < 2) return

      // carry on at the current speed: with lerp, speed = distance × lerp
      const speed = Math.abs(vel) * Math.sign(vel) === Math.sign(dist) ? Math.abs(vel) : 0
      const lerp = Math.min(0.14, Math.max(0.035, speed / Math.abs(dist)))
      if (lenis) lenis.scrollTo(target, { lerp, force: true })
      else window.scrollTo({ top: target, behavior: "smooth" })
    }
    raf = requestAnimationFrame(tick)

    window.addEventListener("wheel", input, { passive: true })
    window.addEventListener("keydown", input)
    window.addEventListener("touchstart", down, { passive: true })
    window.addEventListener("touchmove", input, { passive: true })
    window.addEventListener("touchend", up, { passive: true })
    window.addEventListener("touchcancel", up, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("wheel", input)
      window.removeEventListener("keydown", input)
      window.removeEventListener("touchstart", down)
      window.removeEventListener("touchmove", input)
      window.removeEventListener("touchend", up)
      window.removeEventListener("touchcancel", up)
    }
  }, [g])

  // have the project in front ready before anyone clicks it
  useEffect(() => {
    if (active >= 0) prefetchRoute(`/work/${FEATURED[active].slug}`)
  }, [active])

  // the two words part, and fade into the background
  const leftX = useTransform(prog, [0, 0.6], ["0vw", "-24vw"])
  const rightX = useTransform(prog, [0, 0.6], ["0vw", "27vw"])
  const wordColor = useTransform(prog, [0.05, 0.55], ["#111110", "#e2e2de"])

  return (
    <section id="work" ref={sectionRef} className="relative" style={{ height: `${(TOTAL * UNIT + 1) * 100}svh` }}>
      {/* where the page's line hands over, and takes back */}
      {line && g ? (
        <>
          <span aria-hidden="true" data-anchor="work-in" className="absolute top-0 h-0 w-0" style={{ left: g.inX }} />
          <span aria-hidden="true" data-anchor="work-out" className="absolute bottom-0 h-0 w-0" style={{ left: line.outX }} />
        </>
      ) : null}

      <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden">
        <h2 className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 select-none justify-center whitespace-nowrap text-[12.5vw] font-[800] leading-none tracking-[-0.055em] md:text-[12vw]">
          <motion.span style={{ x: leftX, color: wordColor }}>Selected</motion.span>
          <span ref={gapRef} aria-hidden="true" className="w-[0.22em]" />
          <motion.span className="f-wide font-[300]" style={{ x: rightX, color: wordColor }}>
            work
          </motion.span>
        </h2>

        {/* the line runs behind the projects, so it never crosses one */}
        {line && g ? (
          <svg className="pointer-events-none absolute left-0 top-0 z-[5]" width={g.vw} height={g.vh} viewBox={`0 0 ${g.vw} ${g.vh}`} fill="none" aria-hidden="true">
            <motion.path d={line.track.d} stroke={GRAIN} strokeWidth={lineWidth(g.vw)} strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: drawn, opacity: shown }} />
          </svg>
        ) : null}

        <div className="absolute inset-0 z-10">
          {FEATURED.map((p, i) => (
            <Card key={p.slug} p={p} i={i} prog={soft} phone={phone} />
          ))}
        </div>

        <div className="pointer-events-none absolute inset-0 z-10">
          {FEATURED.map((p, i) => (
            <Caption key={p.slug} p={p} i={i} prog={soft} />
          ))}
        </div>

        {/* a number inside each of the line's loops */}
        {line && g ? (
          <>
            <nav aria-label="Projects" className="absolute inset-x-0 z-20" style={{ top: line.yb - line.r }}>
              {FEATURED.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`Go to ${p.title}`}
                  aria-current={active === i ? "true" : undefined}
                  className={cn(
                    "label absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full leading-none tracking-normal transition-colors duration-300",
                    active === i ? "text-ink" : "text-muted hover:text-ink",
                  )}
                  style={{ left: line.tickX(i), width: line.r * 2, height: line.r * 2 }}
                >
                  {String(i + 1).padStart(2, "0")}
                </button>
              ))}
            </nav>
          </>
        ) : null}
      </div>
    </section>
  )
}
