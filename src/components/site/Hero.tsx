import { motion } from "framer-motion"
import { useEffect, useRef } from "react"
import { EXPO, reducedMotion, useIntroDone, useMedia } from "@/lib/motion"
import { HeroBurst } from "./HeroBurst"
import { SITE } from "@/data/site"

/** How wide and heavy each letter is, at rest and at its fullest. */
const REST = { wdth: 100, wght: 780 }
const FULL = { wdth: 125, wght: 900 }
const THIN = { wdth: 78, wght: 640 }

const axes = (wdth: number, wght: number) => `"wdth" ${wdth.toFixed(1)}, "wght" ${wght.toFixed(0)}`

/**
 * The name is one variable typeface: the letters near the pointer stretch
 * wide and heavy, the ones further away squeeze narrow to make room. On a
 * phone, a touch does the same. Only styles are written while moving; the
 * letters' positions are read once, when the pointer arrives.
 */
function Name({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const ready = useIntroDone()

  useEffect(() => {
    const root = ref.current
    if (!root || reducedMotion()) return
    const letters = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-l]"))
    let centres: number[] = []
    let raf = 0
    let x = 0

    const measure = () => {
      centres = letters.map((l) => {
        const r = l.getBoundingClientRect()
        return r.left + r.width / 2
      })
    }
    const paint = () => {
      raf = 0
      const span = root.getBoundingClientRect().width / letters.length
      letters.forEach((l, i) => {
        const d = Math.abs(x - centres[i]) / span
        const near = Math.exp(-d * d * 0.9) // 1 under the pointer, fading out
        const wdth = THIN.wdth + (FULL.wdth - THIN.wdth) * near
        const wght = THIN.wght + (FULL.wght - THIN.wght) * near
        l.style.fontVariationSettings = axes(wdth, wght)
      })
    }
    const move = (e: PointerEvent) => {
      if (!centres.length) measure()
      x = e.clientX
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const enter = (e: PointerEvent) => {
      measure()
      move(e)
    }
    const leave = () => {
      cancelAnimationFrame(raf)
      raf = 0
      centres = []
      letters.forEach((l) => (l.style.fontVariationSettings = axes(REST.wdth, REST.wght)))
    }
    root.addEventListener("pointerenter", enter)
    root.addEventListener("pointermove", move)
    root.addEventListener("pointerleave", leave)
    root.addEventListener("pointercancel", leave)
    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener("pointerenter", enter)
      root.removeEventListener("pointermove", move)
      root.removeEventListener("pointerleave", leave)
      root.removeEventListener("pointercancel", leave)
    }
  }, [])

  return (
    <span ref={ref} className="flex items-end" aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        <span key={i} className="block overflow-hidden pb-[0.04em]">
          <motion.span
            data-l=""
            className="block transition-[font-variation-settings] duration-500 ease-[var(--ease-expo)]"
            style={{ fontVariationSettings: axes(REST.wdth, REST.wght) }}
            initial={{ y: "105%" }}
            animate={ready ? { y: "0%" } : undefined}
            transition={{ duration: 1.1, ease: EXPO, delay: 0.05 + i * 0.045 }}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export function Hero() {
  const ready = useIntroDone()
  const wide = useMedia("(min-width: 768px)")

  return (
    <section id="top" className="relative h-[100svh] min-h-[560px] overflow-hidden">
      <HeroBurst phone={!wide} />
      <h1
        className="absolute left-[3vw] top-[30svh] z-10 flex select-none items-end text-[19vw] leading-[0.8] tracking-[-0.055em] text-ink md:top-[26svh] md:text-[16.5vw]"
        aria-label={`${SITE.name}, designer`}
      >
        <Name text={SITE.first} />
        {/* the full stop is where the line starts */}
        <motion.span
          aria-hidden="true"
          className="mb-[0.06em] ml-[0.05em] inline-block"
          initial={{ scale: 0 }}
          animate={ready ? { scale: 1 } : undefined}
          transition={{ type: "spring", stiffness: 420, damping: 16, delay: 0.55 }}
        >
          <span data-anchor="hero-dot" className="grain-fill block h-[0.15em] w-[0.15em] rounded-full" />
        </motion.span>
      </h1>

      <motion.div
        className="absolute bottom-[7svh] left-4 z-10 md:left-[3vw]"
        initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
        animate={ready ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
        transition={{ duration: 1, ease: EXPO, delay: 0.7 }}
      >
        <p className="max-w-[22ch] text-[clamp(20px,2.1vw,32px)] font-[560] leading-[1.08] tracking-[-0.03em]">
          I design games, tools and films you can <span className="f-wide font-[300]">play with</span>.
        </p>
        <p className="label mt-3 text-muted">
          {SITE.studying} · {SITE.year}
        </p>
      </motion.div>
    </section>
  )
}
