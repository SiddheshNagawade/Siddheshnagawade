import { motion } from "framer-motion"
import { EXPO, useIntroDone, useMedia } from "@/lib/motion"
import { HeroBurst } from "./HeroBurst"
import { SITE } from "@/data/site"

const LINES = ["I design products", "end to end,", "from first sketch", "to last edge case"]

export function Hero() {
  const ready = useIntroDone()
  const wide = useMedia("(min-width: 768px)")

  return (
    <section id="top" className="relative h-[100svh] min-h-[560px] overflow-hidden">
      <HeroBurst phone={!wide} />
      <h1
        className="absolute left-4 right-4 top-[38svh] z-10 select-none text-[11.5vw] font-[740] leading-[0.98] tracking-[-0.05em] text-ink md:left-[3vw] md:right-auto md:top-[24svh] md:text-[6.6vw]"
        aria-label={`${SITE.name}: I design products end to end, from first sketch to last edge case.`}
      >
        {LINES.map((l, i) => (
          <span key={i} className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
            <motion.span
              className={i === 1 ? "block f-wide font-[300] tracking-[-0.04em]" : "block"}
              initial={{ y: "105%" }}
              animate={ready ? { y: "0%" } : undefined}
              transition={{ duration: 1.1, ease: EXPO, delay: 0.05 + i * 0.09 }}
            >
              {l}
              {i === LINES.length - 1 ? (
                // the full stop is where the line starts, and where the work bursts from
                <motion.span
                  className="ml-[0.04em] inline-block align-baseline"
                  initial={{ scale: 0 }}
                  animate={ready ? { scale: 1 } : undefined}
                  transition={{ type: "spring", stiffness: 420, damping: 16, delay: 0.55 }}
                >
                  <span data-anchor="hero-dot" className="grain-fill block h-[0.16em] w-[0.16em] rounded-full" />
                </motion.span>
              ) : null}
            </motion.span>
          </span>
        ))}
      </h1>

      <motion.div
        className="absolute bottom-[7svh] left-4 z-10 md:left-[3vw]"
        initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
        animate={ready ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
        transition={{ duration: 1, ease: EXPO, delay: 0.7 }}
      >
        <p className="text-[clamp(18px,1.6vw,24px)] font-[620] tracking-[-0.02em]">{SITE.name}</p>
        <p className="label mt-2 text-muted">
          Product designer · CAD, simulation &amp; UX · {SITE.studying} · {SITE.year}
        </p>
      </motion.div>
    </section>
  )
}
