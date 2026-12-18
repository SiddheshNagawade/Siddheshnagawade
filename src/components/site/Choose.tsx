import { motion } from "framer-motion"
import { useState } from "react"
import { useGo } from "./Transition"
import { InlinePic, Peek } from "./InlinePic"
import { CATEGORIES, PROJECTS, inCategory, type Category } from "@/data/projects"
import { EXPO } from "@/lib/motion"
import { cn } from "@/lib/utils"

const WORDS: Record<Category, string> = {
  product: "things you can hold",
  digital: "screens and research",
  games: "the game I'm building",
}

/**
 * After the highlights, one sentence you finish yourself: "Show me ...".
 * Each choice carries a few small pictures of what's behind it, tucked into
 * the words, and they open up when you point at it.
 */
export function Choose() {
  const go = useGo()
  const [on, setOn] = useState<Category | null>(null)

  return (
    <section id="choose" aria-labelledby="choose-h" className="relative z-[6] flex min-h-[100svh] flex-col justify-center bg-paper px-4 py-[12vh] md:px-[3vw]">
      <p id="choose-h" className="label text-muted">
        There's more. {PROJECTS.length} projects in all.
      </p>
      <motion.p
        className="mt-6 text-[10vw] font-[300] leading-[1.12] tracking-[-0.045em] md:text-[5.4vw]"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, ease: EXPO }}
        onPointerLeave={() => setOn(null)}
      >
        <span className="f-wide">Show me </span>
        {CATEGORIES.map((c, i) => {
          const pics = inCategory(c.id).filter((p) => p.cover && p.folder === c.id).slice(0, 3)
          return (
            <span key={c.id}>
              <button
                type="button"
                data-cursor="See these"
                onPointerEnter={() => setOn(c.id)}
                onFocus={() => setOn(c.id)}
                onClick={() => go(`/work?c=${c.id}`, c.label)}
                className={cn("text-left font-[760] tracking-[-0.05em] transition-colors duration-300", on && on !== c.id ? "text-ink/25" : "text-ink")}
              >
                {WORDS[c.id]}
                <span className="ml-[0.15em] whitespace-nowrap">
                  {pics.map((p) => (
                    <InlinePic key={p.slug} src={p.cover} tint={p.tint} className="!mx-[0.06em]" />
                  ))}
                  <span className="font-[300] text-ink/25">{i < CATEGORIES.length - 2 ? "," : i === CATEGORIES.length - 2 ? "," : "."}</span>
                </span>
              </button>
              {i === CATEGORIES.length - 2 ? <span className="text-ink/25"> or </span> : " "}
            </span>
          )
        })}
      </motion.p>

      {CATEGORIES.map((c) => (
        <Peek
          key={c.id}
          pics={inCategory(c.id).filter((p) => p.cover && p.folder === c.id).slice(0, 3).map((p) => ({ src: p.cover, tint: p.tint, key: p.slug }))}
          open={on === c.id}
          className="bottom-[12vh] right-[12vw] w-[17vw]"
        />
      ))}

      <div className="mt-[6vh] flex flex-col items-start gap-4 md:flex-row md:items-center md:gap-10">
        <button
          type="button"
          onClick={() => go("/work", "All work")}
          className="group inline-flex items-center gap-3 text-[18px] font-[600] tracking-[-0.02em] md:text-[22px]"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-ink transition-transform duration-500 group-hover:-rotate-45">→</span>
          Or just show me everything
        </button>
        {/* the side work, one step away from the main work */}
        <button
          type="button"
          onClick={() => go("/play", "Extras")}
          className="group inline-flex items-center gap-3 text-[18px] font-[600] tracking-[-0.02em] text-ink/60 transition-colors hover:text-ink md:text-[22px]"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-accent transition-transform duration-500 group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5z" />
            </svg>
          </span>
          Films and posters, for fun
        </button>
      </div>
    </section>
  )
}
