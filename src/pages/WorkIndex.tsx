import { AnimatePresence, LayoutGroup, motion } from "framer-motion"
import { useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { Thumb } from "@/components/site/bits"
import { useGo } from "@/components/site/Transition"
import { Footer } from "@/components/site/Footer"
import { CATEGORIES, PROJECTS, categoryOf, inCategory, type Category, type Project } from "@/data/projects"
import { EXPO, useIntroDone } from "@/lib/motion"

/**
 * All the work at a glance: every project as an even card, three across, one
 * row per kind of work, in a plain list that scrolls with the page. The only way to narrow it is the
 * dark bar at the top (or the bottom, on phones), so the choice is never
 * offered twice. The heading simply names what is showing.
 */
export default function WorkIndex() {
  const go = useGo()
  const ready = useIntroDone()
  const [params] = useSearchParams()
  const raw = params.get("c")
  const cat: Category | "all" = CATEGORIES.some((c) => c.id === raw) ? (raw as Category) : "all"

  useEffect(() => {
    document.title = `${cat === "all" ? "All work" : categoryOf(cat).label} · Siddhesh Nagawade`
  }, [cat])

  // ranked: the strongest work comes first, row by row
  const list = cat === "all" ? PROJECTS : inCategory(cat)
  const title = cat === "all" ? "All work" : categoryOf(cat).label
  const line = cat === "all" ? "Physical products I model and test in CAD, and software I design for the people who use it." : categoryOf(cat).what

  return (
    <main className="relative bg-paper">
      <section className="relative px-4 pb-[5vh] pt-[14vh] md:px-[3vw] md:pt-[15vh]">
        <motion.div
          key={cat}
          className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, ease: EXPO }}
        >
          <h1 className="text-[12vw] font-[740] leading-[0.95] tracking-[-0.055em] md:text-[5.2vw]">
            {title}
            <sup className="label ml-2 align-top text-[12px] text-muted md:text-[13px]">{list.length}</sup>
          </h1>
          <p className="max-w-[40ch] text-[16px] leading-snug text-ink/60 md:pb-2 md:text-right md:text-[17px]">{line}</p>
        </motion.div>
      </section>

      <section aria-label="Projects" className="relative px-4 pb-[14vh] md:px-[3vw]">
          <LayoutGroup>
            <motion.ul layout className="grid gap-x-[1.8vw] gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
              <AnimatePresence mode="popLayout">
                {list.map((p, i) => (
                  <Card key={p.slug} p={p} i={i} onOpen={() => go(`/work/${p.slug}`, p.title)} />
                ))}
              </AnimatePresence>
            </motion.ul>
          </LayoutGroup>
      </section>

      <Footer compact />
    </main>
  )
}

/**
 * One even card per project: the same size picture, the line people read
 * first right under it, then the name and kind small. Nothing needs a hover
 * to be seen; pointing only lets the picture lean in a little.
 */
function Card({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
      transition={{ duration: 0.7, ease: EXPO, delay: Math.min(i, 8) * 0.04 }}
    >
      <button type="button" data-cursor="Open project" onClick={onOpen} className="group block w-full text-left">
        <span className="relative block aspect-[16/10] overflow-hidden rounded-[1rem]" style={{ background: p.tint ?? "#e8e8e4" }}>
          <span className="absolute inset-0 transition-transform duration-[900ms] ease-[var(--ease-expo)] group-hover:scale-[1.04] group-focus-visible:scale-[1.04]">
            <Thumb p={p} w={760} h={475} />
          </span>
        </span>
        <span className="mt-3.5 block text-[16px] font-[640] leading-[1.25] tracking-[-0.02em] md:text-[18px]">{p.hook}</span>
        <span className="label mt-1.5 block text-muted">
          <span className="text-ink">{p.title}</span> · {p.kind.split(" · ")[0]}
        </span>
      </button>
    </motion.li>
  )
}
