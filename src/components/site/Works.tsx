import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { ProjectVisual } from "./ProjectVisual"
import { ArtCover, RollText } from "./bits"
import { useGo } from "./Transition"
import { FEATURED, PROJECTS, type Project } from "@/data/projects"
import { getLenis, reducedMotion, scrollToY } from "@/lib/motion"
import { READ, Track, addTimed, lineWidth, loop, type Pt } from "@/lib/thread"
import { GRAIN } from "@/lib/grain"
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
const MORE = PROJECTS.filter((p) => !p.featured)
/** The stage's timeline, in project-lengths: an intro, one per project, an outro. */
const INTRO = 1
const OUTRO = 1.1
const TOTAL = INTRO + N + OUTRO
/** Scrolling per project-length, in screen heights. */
const UNIT = 0.78
const centre = (i: number) => INTRO + i + 0.5

const WIDTH: Record<string, string> = {
  landscape: "w-[86vw] md:w-[min(48vw,84vh)]",
  devices: "w-[88vw] md:w-[min(46vw,72vh)]",
  reel: "w-[42vw] md:w-[min(18vw,29vh)]",
  film: "w-[94vw] md:w-[min(62vw,118vh)]",
  screen: "w-[80vw] md:w-[min(42vw,74vh)]",
  sheet: "w-[80vw] md:w-[min(40vw,60vh)]",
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

  // in from the top, between the two words, as the stage settles
  at([inX, 0], top - R)
  at([inX + vw * 0.004, R * 0.55])
  at([inX - vw * 0.006, R], T(0))
  // down to the bottom-left corner while the words part
  // (staying above the loops, so it never crosses a number)
  at([inX - vw * 0.16, R + (yb - R) * 0.5])
  at([cornerX - vw * 0.01, yb - r * 3.2])
  at([cornerX, yb], T(INTRO - 0.05))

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
  const go = useGo()
  const c = centre(i)
  const at = [c - 1.15, c - 0.75, c - 0.25, c + 0.25, c + 0.7, c + 1.5]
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
      <button
        type="button"
        data-cursor="Open project"
        aria-label={`${p.title}: open the project`}
        onClick={() => go(`/work/${p.slug}`, p.title)}
        className={cn("group block text-left", WIDTH[p.shape])}
      >
        <span className="block transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.025]">
          <ProjectVisual p={p} />
        </span>
      </button>
    </motion.div>
  )
}

/** The name and the words about the project in front. */
function Caption({ p, i, prog, onOpen }: { p: Project; i: number; prog: MotionValue<number>; onOpen: () => void }) {
  const c = centre(i)
  const y = useTransform(prog, [c - 0.5, c - 0.2, c + 0.28, c + 0.55], ["110%", "0%", "0%", "-110%"])
  const shown = useTransform(prog, [c - 0.5, c - 0.45, c + 0.5, c + 0.55], [0, 1, 1, 0])
  const opacity = useTransform(prog, [c - 0.42, c - 0.18, c + 0.28, c + 0.48], [0, 1, 1, 0])
  const blur = useTransform(prog, [c - 0.42, c - 0.18, c + 0.28, c + 0.48], [10, 0, 0, 10])
  const filter = useTransform(blur, (b) => (b < 0.15 ? "none" : `blur(${b.toFixed(1)}px)`))
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"))

  return (
    <>
      <div className="pointer-events-none absolute left-4 top-[12svh] md:left-[3vw] md:top-[13svh]">
        <div className="overflow-hidden">
          <motion.p className="label text-muted" style={{ y, opacity: shown }}>
            {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
          </motion.p>
        </div>
        <div className="overflow-hidden pb-[0.05em]">
          <motion.h3 className="f-narrow mt-1 whitespace-nowrap text-[12.5vw] font-[820] leading-[0.86] tracking-[-0.03em] md:text-[7vw]" style={{ y, opacity: shown }}>
            {p.title}
          </motion.h3>
        </div>
      </div>
      <motion.div
        className="absolute left-4 right-4 top-[calc(12svh+16vw)] md:left-auto md:right-[3vw] md:top-[13.5svh] md:w-[24vw]"
        style={{ opacity, filter, visibility }}
      >
        <p className="label text-muted">
          {p.kind} · {p.year}
        </p>
        <p className="mt-2 text-[15px] leading-snug md:text-[17px]">{p.line}</p>
        <button type="button" onClick={onOpen} className="roll-host label mt-3 hidden items-center gap-2 text-ink md:inline-flex">
          <span className="grain-fill h-2 w-2 rounded-full" />
          <RollText text="Open project →" />
        </button>
      </motion.div>
    </>
  )
}

/* ---- the stage ------------------------------------------------------------- */

export function Works() {
  const go = useGo()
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
    scrollToY(y)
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
      if (held || aimRef.current !== null || performance.now() - lastInput < 90) return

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

  // the two words part, and fade into the background
  const leftX = useTransform(prog, [0, 0.9], ["0vw", "-24vw"])
  const rightX = useTransform(prog, [0, 0.9], ["0vw", "27vw"])
  const wordColor = useTransform(prog, [0.1, 0.85], ["#111110", "#e2e2de"])

  // and at the end, the rest of the work
  const moreOpacity = useTransform(prog, [TOTAL - 1.0, TOTAL - 0.62], [0, 1])
  const moreY = useTransform(prog, [TOTAL - 1.0, TOTAL - 0.62], ["5vh", "0vh"])
  const moreBlur = useTransform(prog, [TOTAL - 1.0, TOTAL - 0.62], ["blur(12px)", "blur(0px)"])
  const moreVis = useTransform(moreOpacity, (o) => (o < 0.01 ? "hidden" : "visible"))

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
            <Card key={p.slug} p={p} i={i} prog={prog} phone={phone} />
          ))}
        </div>

        <div className="absolute inset-0 z-10">
          {FEATURED.map((p, i) => (
            <Caption key={p.slug} p={p} i={i} prog={prog} onOpen={() => go(`/work/${p.slug}`, p.title)} />
          ))}
        </div>

        {/* the rest of the work */}
        <motion.div
          className="absolute left-1/2 top-1/2 z-10 w-[88vw] -translate-x-1/2 -translate-y-1/2 md:w-[44vw]"
          style={{ opacity: moreOpacity, y: moreY, filter: moreBlur, visibility: moreVis }}
        >
          <p className="label text-muted">Also made</p>
          <ul className="mt-3 border-t border-ink/15">
            {MORE.map((p) => (
              <li key={p.slug} className="border-b border-ink/15">
                <button
                  type="button"
                  data-cursor="Open project"
                  onClick={() => go(`/work/${p.slug}`, p.title)}
                  className="group flex w-full items-center gap-4 py-3 text-left"
                >
                  <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded-md">
                    <ArtCover art={p.art} seed={p.seed} w={128} h={96} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[clamp(18px,1.8vw,26px)] font-[640] leading-tight tracking-[-0.03em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-2">
                      {p.title}
                    </span>
                    <span className="label text-muted">{p.kind}</span>
                  </span>
                  <span className="text-[20px] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-rotate-45">→</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => go("/work", "All work")} className="roll-host label mt-5 inline-flex items-center gap-2 text-ink">
            <span className="grain-fill h-2 w-2 rounded-full" />
            <RollText text="All work, by category →" />
          </button>
        </motion.div>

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
