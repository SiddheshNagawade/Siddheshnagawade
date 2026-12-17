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

  /* ---- A: from the name down to the work strip ---------------------------- */
  const A = new Route()
  A.to([dot.cx, dot.cy])
  if (phone) {
    const c: Pt = [W * 0.74, hero.y + hh * 0.6]
    const r = W * 0.1
    A.to([Math.min(dot.cx + W * 0.04, W * 0.94), dot.cy + hh * 0.07], [c[0] + r * 1.3, c[1] - r * 1.4])
    A.over(vh * 0.16, loop(c[0], c[1], r, r * 1.1, -0.5, Math.PI * 2 + 0.2, 12))
    A.to([W * 0.86, hero.y + hh * 0.86], [W * 0.84, hero.b])
  } else {
    const c: Pt = [W * 0.8, hero.y + hh * 0.74]
    const r = Math.min(W * 0.055, hh * 0.1)
    A.to([Math.min(dot.cx + W * 0.04, W * 0.95), dot.cy + hh * 0.06], [c[0] + r * 1.6, c[1] - r * 1.7])
    A.over(vh * 0.14, loop(c[0], c[1], r * 1.05, r, -0.6, Math.PI * 2 + 0.3, 12))
    A.to([W * 0.74, hero.y + hh * 0.94], [W * 0.7, hero.b])
  }

  // About: a loop round the little photo, then underline "clicks"
  const ar = Math.max(avatar.w, avatar.h)
  const ringX = ar * 0.95
  const ringY = ar * 0.92
  if (phone) {
    A.to([W * 0.8, about.y + (avatar.y - about.y) * 0.5], [avatar.cx + ringX * 1.2, avatar.cy - ringY * 1.3])
    A.over(vh * 0.12, loop(avatar.cx, avatar.cy, ringX, ringY, -0.9, -Math.PI * 2 - 0.5, 12, 0.05))
    A.to([W * 0.965, avatar.b + ar * 1.6], [W * 0.97, clicks.y - clicks.h * 0.6], [clicks.r + clicks.w * 0.25, clicks.b + 2])
    A.over(vh * 0.1, [[clicks.cx, clicks.b + 4], [clicks.x - clicks.w * 0.15, clicks.b + 1]])
    A.to([W * 0.3, clicks.b + (wIn.y - clicks.b) * 0.45], [wIn.x - W * 0.05, wIn.y - (wIn.y - clicks.b) * 0.15], [wIn.x, wIn.y])
  } else {
    A.to([W * 0.62, about.y + (avatar.y - about.y) * 0.35], [avatar.cx + ringX * 1.4, avatar.cy - ringY * 1.25])
    A.over(vh * 0.12, loop(avatar.cx, avatar.cy, ringX, ringY, -0.8, Math.PI * 2 - 0.5, 12, 0.05))
    A.to([avatar.x - ar * 2.5, avatar.y - ar * 0.6], [W * 0.032, avatar.b + ar * 1.2], [W * 0.026, clicks.y - clicks.h * 0.4], [clicks.x - clicks.w * 0.35, clicks.b + 1])
    A.over(vh * 0.12, [[clicks.cx, clicks.b + 4], [clicks.r + clicks.w * 0.12, clicks.b]])
    A.to([W * 0.78, clicks.b + (wIn.y - clicks.b) * 0.5], [wIn.x, wIn.y - (wIn.y - clicks.b) * 0.12], [wIn.x, wIn.y])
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
