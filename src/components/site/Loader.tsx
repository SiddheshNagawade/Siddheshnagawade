import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import { EXPO, INOUT, lockScroll, reducedMotion } from "@/lib/motion"
import { SIG, SIG_D } from "@/lib/thread"
import { GRAIN } from "@/lib/grain"

type Phase = "sign" | "fly" | "lift"

/** Where the signature ends up: the logo in the top-left corner (see Nav). */
function logoBox() {
  const md = window.innerWidth >= 768
  return { x: md ? 24 : 16, y: md ? 24 : 16, w: md ? 104 : 84 }
}

/**
 * The first thing you see: the textured line signs my name, quick and loose,
 * then the signature shrinks into the corner to become the logo while the
 * dark curtain lifts. Shorter on a second visit.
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

  useEffect(() => {
    lockScroll(true)
    const t1 = window.setTimeout(() => setPhase("fly"), (sign + (quick ? 0.1 : 0.3)) * 1000)
    const t2 = window.setTimeout(() => setPhase("lift"), (sign + (quick ? 0.25 : 0.5)) * 1000)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [sign, quick])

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
          initial={{ pathLength: white ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: sign, ease: [0.42, 0, 0.22, 1] }}
        />
        <motion.circle
          cx={SIG.dot[0]}
          cy={SIG.dot[1]}
          r={8}
          fill={white ? "#fff" : GRAIN}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={{ scale: white ? 1 : 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: sign * 0.96, type: "spring", stiffness: 520, damping: 13 }}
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
      {layer(false)}
      {layer(true)}
    </>
  )
}
