import { motion } from "framer-motion"
import { STORIES } from "@/data/stories"
import { EXPO } from "@/lib/motion"
import { cn } from "@/lib/utils"

const NAMES = ["The problem", "The discovery", "The answer"]

/**
 * The whole project in three pictures, before any chapter. Every project has
 * the same three, in the same order, each one larger than the last: a small
 * problem on the left grows into the answer on the right.
 */
export function StoryStrip({ slug }: { slug: string }) {
  const story = STORIES[slug]
  if (!story) return null
  return (
    <section aria-label="The project in three pictures" className="relative z-10 px-4 py-[8vh] md:px-[3vw] md:py-[10vh]">
      <ol className="grid gap-10 md:grid-cols-[3fr_4fr_6fr] md:items-end md:gap-[2.4vw]">
        {story.map((b, i) => (
          <motion.li
            key={b.src}
            className="min-w-0"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1, ease: EXPO, delay: i * 0.12 }}
          >
            <div className={cn("relative overflow-hidden rounded-[1.1rem] bg-paper-2 after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-ink/10", ["aspect-[5/4]", "aspect-[5/4]", "aspect-[4/3]"][i])}>
              <img src={b.src} alt={b.alt} loading="lazy" decoding="async" className={cn("absolute inset-0 h-full w-full", b.fit === "contain" ? "object-contain p-3" : "object-cover")} style={{ objectPosition: b.at }} />
            </div>
            {/* the words keep one height, so the three pictures stand on one line */}
            <div className="mt-4 md:min-h-[8.2em]">
              <p className="label text-muted">{NAMES[i]}</p>
              <p className={cn("mt-2 max-w-[30ch] font-[620] leading-[1.18] tracking-[-0.025em] text-balance", ["text-[20px] md:text-[1.35vw]", "text-[20px] md:text-[1.55vw]", "text-[24px] md:text-[2.1vw]"][i])}>{b.text}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
