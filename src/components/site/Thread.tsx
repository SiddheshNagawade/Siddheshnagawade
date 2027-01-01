import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "framer-motion"
import { useCallback, useLayoutEffect, useRef, useState } from "react"
import { READ, Track, box, catmull, lineWidth, loop, signatureIn, type Pt } from "@/lib/thread"
import { reducedMotion, useIntroDone } from "@/lib/motion"
import { GRAIN } from "@/lib/grain"

/**
 * The line of the home page, drawn as one piece from the full stop after the
 * name to the signature at the very bottom. It loops around the things worth
 * noticing on the way, and hands over to the work stage (which draws its own
 * stretch while it is pinned) and back.
 *
 * Elements mark where the line should go with data-anchor="…".
 */

type Geo = {
  w: number
  h: number
  lw: number
  A: Track
  B: Track
  S: Track
  dot: Pt
  dotR: number
  sw: number
}

/** Waypoints, each stretch timed by height or spread over a stretch of scrolling. */
export class Route {
  pts: Pt[] = []
  grp: number[] = []
  durs: number[] = []
  to(...pts: Pt[]) {
    for (const p of pts) {
      this.pts.push(p)
      this.grp.push(-1)
    }
    return this
  }
  /** Draw these points over `dur` pixels of scrolling, starting where the pen is. */
  over(dur: number, pts: Pt[]) {
    const id = this.durs.push(dur) - 1
    for (const p of pts) {
      this.pts.push(p)
      this.grp.push(id)
    }
    return this
  }
  into(track: Track, read: number) {
    const cubics = catmull(this.pts)
    // a curve belongs to a timed group only when both its ends do
    const tag = (i: number) => (this.grp[i] >= 0 && this.grp[i] === this.grp[i + 1] ? this.grp[i] : -1)
    let tMax = -Infinity
    let seen = 0
    let i = 0
    while (i < cubics.length) {
      const g = tag(i)
      let j = i
      while (j + 1 < cubics.length && tag(j + 1) === g) j++
      const run = cubics.slice(i, j + 1)
      if (g < 0) track.add(run, { kind: "y", read })
      else {
        const t0 = Number.isFinite(tMax) ? tMax : run[0][0][1] - read
        track.add(run, { kind: "span", t0, t1: t0 + this.durs[g] })
      }
      for (; seen < track.samples.length; seen++) tMax = Math.max(tMax, track.samples[seen].t)
      i = j + 1
    }
    return track
  }
}

function measure(main: HTMLElement): Geo | null {
  const W = main.clientWidth
  const H = main.offsetHeight
  const vh = window.innerHeight
  const R = READ * vh
  const phone = W < 768
  const q = (sel: string) => box(main.querySelector(sel), main)
  const a = (name: string) => q(`[data-anchor="${name}"]`)

  const hero = q("#top")
  const dot = a("hero-dot")
  const about = q("#about")
  const avatar = a("about-avatar")
  const clicks = a("about-clicks")
  const wIn = a("work-in")
  const wOut = a("work-out")
  const footer = q("#contact")
  const idea = a("contact-idea")
  const sigBox = a("signature")
  if (!hero || !dot || !about || !avatar || !clicks || !wIn || !wOut || !footer || !idea || !sigBox) return null

  const hh = hero.h

  /* ---- A: from the full stop down to the work strip ----------------------- */
  // The line keeps to the empty margins and gaps: it never crosses a word or
  // a project picture. It loops once round the portrait, underlines the last
  // line of the About sentence, and drops into the work.
  const A = new Route()
  A.to([dot.cx, dot.cy])

  // the portrait: a loop that hugs the tall card, sitting a touch high so it
  // stays clear of the words beside it
  const cx = avatar.cx
  const cy = avatar.cy - avatar.h * 0.06
  const rx = avatar.w * 0.92
  const ry = avatar.h * 0.68
  const last = clicks.b + Math.max(4, clicks.h * 0.06)

  if (phone) {
    // hero: straight down the right edge, past the pictures
    A.to([Math.min(dot.cx + W * 0.06, W * 0.9), dot.cy + hh * 0.03], [W * 0.955, dot.cy + hh * 0.12], [W * 0.97, hero.b])
    // about: down the right margin to the portrait, round it
    A.to([W * 0.975, about.y + (avatar.y - about.y) * 0.5], [cx + rx * Math.cos(-0.5), cy + ry * Math.sin(-0.5)])
    A.over(vh * 0.12, loop(cx, cy, rx, ry, -0.5, -Math.PI * 2 - 0.6, 14, 0.04))
    // back down the right margin to below the last line, underline "clicks" right to left
    A.to([W * 0.978, avatar.b + avatar.h * 0.4], [W * 0.978, clicks.y], [W * 0.95, last + clicks.h * 0.3], [clicks.r + W * 0.03, last + 3])
    A.over(vh * 0.1, [[clicks.cx, last + 3], [clicks.x - W * 0.005, last + 2]])
    // then down the left margin, past the facts, into the work
    A.to([W * 0.022, last + (about.b - last) * 0.25], [W * 0.022, about.b - vh * 0.05], [wIn.x, wIn.y - vh * 0.02], [wIn.x, wIn.y])
  } else {
    // hero: out through the gap between the words and the pictures, clear of "Show me"
    A.to([dot.cx + W * 0.05, dot.cy + hh * 0.05], [W * 0.6, hero.y + hh * 0.76], [W * 0.585, hero.b])
    // about: in from above, round the portrait from its top right
    const a0 = -0.8
    A.to([W * 0.57, about.y + (avatar.y - about.y) * 0.45], [cx + rx * 1.15 * Math.cos(a0), cy + ry * 1.15 * Math.sin(a0)])
    A.over(vh * 0.13, loop(cx, cy, rx, ry, a0, -Math.PI * 2 - 1.75, 16, 0.04))
    // out to the left, down the left margin, then underline the last line
    const x0 = W * 0.012
    A.to([Math.max(x0, avatar.x - avatar.w * 1.6), avatar.y - avatar.h * 0.15], [x0, avatar.cy + avatar.h * 0.4], [x0, clicks.y - clicks.h * 0.1], [W * 0.06, last + 4])
    A.over(vh * 0.14, [[W * 0.18, last + 2], [clicks.x, last + 3], [clicks.cx, last + 2], [clicks.r + W * 0.01, last + 1]])
    // on to the right margin, down past the facts, into the work
    A.to([W * 0.93, last + (about.b - last) * 0.15], [W * 0.965, last + (about.b - last) * 0.55], [W * 0.94, about.b - vh * 0.02], [wIn.x, wIn.y - vh * 0.02], [wIn.x, wIn.y])
  }

  /* ---- B: from the work stage to the signature ---------------------------- */
  const B = new Route()
  const gap = Math.max(40, idea.y - wOut.y)
  B.to([wOut.x, wOut.y], [wOut.x - W * 0.01, wOut.y + gap * 0.3])

  // the footer: round the question, then into the signature
  const sigW = sigBox.w
  const sig = signatureIn(sigBox.x, sigBox.y, sigW)
  const s0 = sig.points[0]
  B.to([idea.r + idea.w * 0.08, idea.y - idea.h * 0.15])
  B.over(vh * 0.16, loop(idea.cx, idea.cy, idea.w * 0.58, idea.h * 0.78, -0.35, -Math.PI * 2 - 0.25, 14, 0.05))
  B.to([Math.max(W * 0.03, s0[0] - W * 0.05), s0[1] - vh * 0.06], [s0[0] - W * 0.012, s0[1] + 6], s0)

  const tA = A.into(new Track(), R).finish()
  const tB = B.into(new Track(), R)

  // the page ends before the pen reaches the bottom: make sure it finishes signing
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh) - 6
  const sigDur = vh * 0.45
  let bEnd = -Infinity
  for (const s of tB.samples) bEnd = Math.max(bEnd, s.t)
  const sigStart = Math.min(bEnd, maxScroll - sigDur)
  tB.finish(sigStart, footer.y - R - vh * 0.3)

  const S = new Track().add(catmull(sig.points), { kind: "span", t0: sigStart, t1: sigStart + sigDur }).finish()

  return {
    w: W,
    h: H,
    lw: lineWidth(W),
    A: tA,
    B: tB,
    S,
    dot: sig.dot,
    dotR: Math.max(4, 7 * sig.scale),
    sw: Math.min(lineWidth(W), Math.max(5, 9 * sig.scale)),
  }
}

export function Thread() {
  const ref = useRef<SVGSVGElement>(null)
  const [g, setG] = useState<Geo | null>(null)
  const ready = useIntroDone()
  const { scrollY } = useScroll()
  const still = reducedMotion()

  const a = useMotionValue(0)
  const b = useMotionValue(0)
  const s = useMotionValue(0)
  // no extra easing here: the smooth scrolling already eases, and a second
  // spring would make the line trail behind the page
  const dotScale = useTransform(s, [0.97, 1], [0, 1])
  // a path of length 0 still shows its round end as a dot: hide it until it starts
  const showA = useTransform(a, (v) => (v > 0.0005 ? 1 : 0))
  const showB = useTransform(b, (v) => (v > 0.0005 ? 1 : 0))
  const showS = useTransform(s, (v) => (v > 0.0005 ? 1 : 0))

  const update = useCallback(() => {
    if (!g) return
    const T = still ? Infinity : ready ? scrollY.get() : -Infinity
    a.set(g.A.length ? g.A.at(T) / g.A.length : 0)
    b.set(g.B.length ? g.B.at(T) / g.B.length : 0)
    s.set(g.S.length ? g.S.at(T) / g.S.length : 0)
  }, [g, ready, still, scrollY, a, b, s])

  useMotionValueEvent(scrollY, "change", update)
  useLayoutEffect(update, [update])

  useLayoutEffect(() => {
    const main = ref.current?.parentElement
    if (!main) return
    let raf = 0
    const calc = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const next = measure(main)
        if (next) setG(next)
      })
    }
    calc()
    const ro = new ResizeObserver(calc)
    ro.observe(main)
    window.addEventListener("resize", calc)
    window.addEventListener("thread:measure", calc)
    document.fonts?.ready.then(calc)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener("resize", calc)
      window.removeEventListener("thread:measure", calc)
    }
  }, [])

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-[5] overflow-visible"
      width={g?.w ?? 0}
      height={g?.h ?? 0}
      viewBox={g ? `0 0 ${g.w} ${g.h}` : undefined}
      fill="none"
    >
      {g ? (
        <>
          <motion.path d={g.A.d} stroke={GRAIN} strokeWidth={g.lw} strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: a, opacity: showA }} />
          <motion.path d={g.B.d} stroke={GRAIN} strokeWidth={g.lw} strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: b, opacity: showB }} />
          <motion.path d={g.S.d} stroke={GRAIN} strokeWidth={g.sw} strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: s, opacity: showS }} />
          <motion.circle cx={g.dot[0]} cy={g.dot[1]} r={g.dotR} fill={GRAIN} style={{ scale: dotScale, transformBox: "fill-box", transformOrigin: "center" }} />
        </>
      ) : null}
    </svg>
  )
}
