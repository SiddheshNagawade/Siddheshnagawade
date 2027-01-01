import { motion } from "framer-motion"
import { EXPO, useIntroDone, useMedia } from "@/lib/motion"
import { HeroBurst } from "./HeroBurst"
import { InlinePic } from "./InlinePic"
import { PageLink } from "./PageLink"
import { CATEGORIES, DOOR_PIC, getProject, type Category } from "@/data/projects"
import { SITE } from "@/data/site"

/** How each kind of work is named in the sentence visitors finish themselves. */
const WORDS: Record<Category, string> = {
  product: "things you can hold",
  digital: "screens and research",
  games: "the game I'm building",
}

const LINES = ["I design products", "end to end,", "from first sketch", "to last edge case"]

export function Hero() {
  const ready = useIntroDone()
  const wide = useMedia("(min-width: 768px)")

  return (
    <section id="top" className="relative h-[100svh] min-h-[560px] overflow-hidden [--hs:max(34px,min(11.5vw,(55svh_-_165px)/4.16))] md:[--hs:max(38px,min(6.6vw,10.6svh,(69svh_-_180px)/4.16))]">
      <HeroBurst phone={!wide} />
      {/* one stack: headline, doors, name. Each pushes the next, so they can never
          overlap, and the headline shrinks on short screens to leave them room */}
      <div className="pointer-events-none absolute inset-x-4 bottom-[7svh] top-[38svh] z-10 flex flex-col *:pointer-events-auto *:w-fit md:inset-x-[3vw] md:top-[24svh]">
      <h1
        className="select-none text-[length:var(--hs)] font-[740] leading-[0.98] tracking-[-0.05em] text-ink"
        aria-label={`${SITE.name}: I design products end to end, from first sketch to last edge case.`}
      >
        {LINES.map((l, i) => (
          <span key={i} className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
            <motion.span
              className={i === 1 ? "block f-wide font-[300] tracking-[-0.04em]" : "block"}
              initial={{ y: "105%" }}
              animate={ready ? { y: "0%" } : undefined}
              transition={{ duration: 0.8, ease: EXPO, delay: i * 0.05 }}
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

      {/* the doors, before any scrolling: whoever arrives picks what they came for */}
      <motion.p
        className="mt-3 text-[19px] font-[300] leading-[1.5] tracking-[-0.025em] md:text-[clamp(17px,min(1.7vw,3svh),28px)]"
        initial={{ opacity: 0, y: 16 }}
        animate={ready ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.7, ease: EXPO, delay: 0.25 }}
      >
        <span className="text-ink/60">Show me</span>
        {CATEGORIES.map((c, i) => {
          const p = getProject(DOOR_PIC[c.id])
          return (
            <span key={c.id} className={i === 2 ? "block" : i === 1 ? "max-md:block" : ""}>
              {i === 2 ? <span className="text-ink/60">or </span> : " "}
              <PageLink to={`/work?c=${c.id}`} label={c.label} className="inline font-[680] underline decoration-ink/20 decoration-2 underline-offset-[0.22em] transition-colors hover:decoration-ink">
                {WORDS[c.id]}
              </PageLink>
              <InlinePic src={p?.cover} tint={p?.tint} className="!mr-0" />
              {i === 0 ? <span className="text-ink/60">,</span> : null}
            </span>
          )
        })}
      </motion.p>

      <motion.div
        className="mt-auto pt-5"
        initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
        animate={ready ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
        transition={{ duration: 0.7, ease: EXPO, delay: 0.3 }}
      >
        <p className="text-[clamp(18px,1.6vw,24px)] font-[620] tracking-[-0.02em]">{SITE.name}</p>
        <p className="mt-1 text-[15px] leading-snug tracking-[-0.01em] text-ink/70 md:text-[clamp(15px,1.15vw,19px)]">
          Product designer. {SITE.studying}, {SITE.year}
        </p>
      </motion.div>
      </div>
    </section>
  )
}
