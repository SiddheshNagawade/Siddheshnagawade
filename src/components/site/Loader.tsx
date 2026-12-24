import { animate, motion, useMotionValue } from "framer-motion"
import { useEffect, useState } from "react"
import { EXPO, INOUT, lockScroll, reducedMotion } from "@/lib/motion"
import { nearPictures } from "@/lib/ready"
import { Wave } from "./Wave"
import { SIG, SIG_D } from "@/lib/thread"
import { GRAIN } from "@/lib/grain"

type Phase = "sign" | "fly" | "lift"

/** Where the signature ends up: the logo in the top-left corner (see Nav). */
function logoBox() {
  const md = window.innerWidth >= 768
  return { x: md ? 24 : 16, y: md ? 24 : 16, w: md ? 104 : 84 }
}

/**
 * How much of what the first screen needs has arrived (0 to 1): the fonts and
 * the pictures near the top of the page that's rendering under the curtain.
 * Gives up waiting after a while so a slow network never traps anyone.
 */
function useFirstScreenReady(maxWait: number) {
  const [frac, setFrac] = useState(0)
  useEffect(() => {
    let alive = true
    const t0 = performance.now()
    const tick = () => {
      if (!alive) return
      const near = nearPictures(2.2)
      const done = near.filter((im) => im.complete).length
      const fonts = document.fonts.status === "loaded" ? 1 : 0
      const f = near.length ? (done / near.length) * 0.85 + fonts * 0.15 : fonts
      const late = performance.now() - t0 > maxWait
      setFrac(late ? 1 : f)
      if (f < 1 && !late) window.setTimeout(tick, 120)
    }
    // give the page a moment to render under the curtain before counting
    const t = window.setTimeout(tick, 150)
    return () => {
      alive = false
      window.clearTimeout(t)
    }
  }, [maxWait])
  return frac
}

/**
 * The first thing you see: the textured line signs my name, quick and loose,
 * then the signature shrinks into the corner to become the logo while the
 * dark curtain lifts. Shorter on a second visit. The pen only moves as fast
 * as the page arrives, so when the curtain lifts there's nothing left to pop in.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const [quick] = useState(() => sessionStorage.getItem("sn-intro") === "1" || reducedMotion())
  const [phase, setPhase] = useState<Phase>("sign")
  const [geo] = useState(() => {
    const logo = logoBox()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const bigW = Math.min(vw * 0.78, 660)
    const bigH = (bigW * SIG.h) / SIG.w
    return { logo, k: bigW / logo.w, x: (vw - bigW) / 2, y: (vh - bigH) / 2 - vh * 0.03 }
  })

  const sign = quick ? 0.55 : 1.35
  const fly = quick ? 0.6 : 0.95

  const ready = useFirstScreenReady(quick ? 3500 : 7000)
  // the pen: never ahead of the clock, never ahead of the page
  const ink = useMotionValue(0)
  const [clock, setClock] = useState(0)
  useEffect(() => {
    lockScroll(true)
    const c = animate(0, 1, { duration: sign, ease: [0.42, 0, 0.22, 1], onUpdate: setClock })
    return () => c.stop()
  }, [sign])
  useEffect(() => {
    const target = Math.min(clock, 0.12 + ready * 0.88)
    const a = animate(ink, target, { duration: 0.35, ease: "linear" })
    return () => a.stop()
  }, [clock, ready, ink])
  const signed = clock >= 1 && ready >= 1
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), sign * 1000 + 500)
    return () => window.clearTimeout(t)
  }, [sign])
  useEffect(() => {
    if (!signed) return
    // let the pen finish its last stroke and the dot land, then go
    const t1 = window.setTimeout(() => setPhase("fly"), (quick ? 0.35 : 0.6) * 1000)
    const t2 = window.setTimeout(() => setPhase("lift"), (quick ? 0.5 : 0.8) * 1000)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [signed, quick])

  const h = (geo.logo.w * SIG.h) / SIG.w
  const placed = phase === "sign" ? { x: geo.x, y: geo.y, scale: geo.k } : { x: geo.logo.x, y: geo.logo.y, scale: 1 }
  const move = { duration: fly, ease: EXPO }

  // the same signature, twice: grainy while it signs, then the logo's own
  // inverted white, so it lands looking exactly like the logo
  const layer = (white: boolean) => (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[151] ${white ? "mix-blend-difference" : ""}`}
      style={{ width: geo.logo.w, height: h, transformOrigin: "0 0" }}
      initial={{ x: geo.x, y: geo.y, scale: geo.k, opacity: white ? 0 : 1 }}
      animate={{ ...placed, opacity: phase === "sign" ? (white ? 0 : 1) : white ? 1 : 0 }}
      transition={{ x: move, y: move, scale: move, opacity: { duration: fly * 0.6, delay: fly * 0.3 } }}
    >
      <svg viewBox={`0 0 ${SIG.w} ${SIG.h}`} className="block h-full w-full overflow-visible" fill="none">
        <motion.path
          d={SIG_D}
          stroke={white ? "#fff" : GRAIN}
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={white ? undefined : { pathLength: ink }}
          initial={white ? { pathLength: 1 } : undefined}
        />
        <motion.circle
          cx={SIG.dot[0]}
          cy={SIG.dot[1]}
          r={8}
          fill={white ? "#fff" : GRAIN}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={{ scale: white ? 1 : 0 }}
          animate={{ scale: white || signed ? 1 : 0 }}
          transition={{ delay: white ? 0 : 0.25, type: "spring", stiffness: 520, damping: 13 }}
        />
      </svg>
    </motion.div>
  )

  return (
    <>
      <motion.div
        className="fixed inset-0 z-[150] bg-night"
        initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
        animate={phase === "lift" ? { clipPath: "inset(0% 0% 100% 0%)" } : undefined}
        transition={{ duration: quick ? 0.75 : 1.05, ease: INOUT }}
        onAnimationComplete={() => {
          if (phase !== "lift") return
          sessionStorage.setItem("sn-intro", "1")
          lockScroll(false)
          onDone()
        }}
      >
        <span className="sr-only">Loading Siddhesh Nagawade's portfolio</span>
      </motion.div>
      {/* on a slow connection the pen has to wait, so something else keeps moving */}
      <motion.div
        className="pointer-events-none fixed left-1/2 z-[151] -translate-x-1/2 text-accent"
        style={{ top: geo.y + h * geo.k + 28 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: slow && !signed ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      >
        <Wave />
      </motion.div>
      {layer(false)}
      {layer(true)}
    </>
  )
}
