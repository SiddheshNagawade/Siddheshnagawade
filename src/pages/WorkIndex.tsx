import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ArtCover } from "@/components/site/bits"
import { useGo } from "@/components/site/Transition"
import { Footer } from "@/components/site/Footer"
import { CATEGORIES, PROJECTS, categoryOf, inCategory, type Category } from "@/data/projects"
import { EXPO, useIntroDone } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Every project on one page, as a list you can sort by group (the bar at
 * the top, or bottom on phones, does the sorting). Hovering a name brings
 * its picture up behind the cursor and quietens the rest of the list.
 */
export default function WorkIndex() {
  const go = useGo()
  const ready = useIntroDone()
  const [params] = useSearchParams()
  const raw = params.get("c")
  const cat: Category | "all" = CATEGORIES.some((c) => c.id === raw) ? (raw as Category) : "all"
  const list = inCategory(cat)
  const [hover, setHover] = useState<string | null>(null)
  const peek = useRef<HTMLDivElement>(null)

  // a new list: nothing is under the pointer yet
  useEffect(() => setHover(null), [cat])

  useEffect(() => {
    document.title = `${cat === "all" ? "All work" : categoryOf(cat).label} — Siddhesh Nagawade`
  }, [cat])

  // the picture follows the pointer (written straight to the element)
  useEffect(() => {
    const el = peek.current
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const move = (e: PointerEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => window.removeEventListener("pointermove", move)
  }, [])

  const title = cat === "all" ? "All work" : categoryOf(cat).label
  const [a, ...rest] = title.split(" ")

  return (
    <main className="relative bg-paper">
      <section className="relative px-4 pb-[8vh] pt-[16vh] md:px-[3vw] lg:pt-[20vh]">
        <motion.p className="label text-muted" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : undefined} transition={{ duration: 0.8, ease: EXPO }}>
          Index · {String(list.length).padStart(2, "0")} {list.length === 1 ? "project" : "projects"}
        </motion.p>
        <h1 className="mt-3 overflow-hidden pb-[0.06em] text-[15vw] leading-[0.86] tracking-[-0.055em] md:text-[9vw]">
          <motion.span
            key={title}
            className="block"
            initial={{ y: "100%", filter: "blur(10px)" }}
            animate={ready ? { y: "0%", filter: "blur(0px)" } : undefined}
            transition={{ duration: 1, ease: EXPO }}
          >
            <span className="font-[800]">{a}</span>
            {rest.length ? <span className="f-wide font-[300] tracking-[-0.04em]"> {rest.join(" ")}</span> : null}
          </motion.span>
        </h1>
      </section>

      <section aria-label="Projects" className="relative z-[3] px-4 pb-[18vh] md:px-[3vw]">
        <ul className="border-t border-ink/15" onPointerLeave={() => setHover(null)}>
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((p, i) => {
              const dim = hover !== null && hover !== p.slug
              return (
                <motion.li
                  key={p.slug}
                  layout
                  className="border-b border-ink/15"
                  initial={{ opacity: 0, x: "-4vw", filter: "blur(8px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: "4vw", filter: "blur(8px)" }}
                  transition={{ duration: 0.6, ease: EXPO, delay: i * 0.035 }}
                >
                  <button
                    type="button"
                    data-cursor="Open project"
                    onPointerEnter={() => setHover(p.slug)}
                    onFocus={() => setHover(p.slug)}
                    onBlur={() => setHover(null)}
                    onClick={() => go(`/work/${p.slug}`, p.title)}
                    className={cn("group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-4 py-4 text-left transition-opacity duration-500 md:grid-cols-[3rem_1fr_16rem_7.5rem] md:py-6", dim && "opacity-25")}
                  >
                    {/* phones: a small picture; big screens: the number */}
                    <span className="relative block h-12 w-16 overflow-hidden rounded-md md:hidden">
                      <ArtCover art={p.art} seed={p.seed} w={128} h={96} />
                    </span>
                    <span className="label hidden text-muted md:block">{String(PROJECTS.indexOf(p) + 1).padStart(2, "0")}</span>

                    <span className="min-w-0">
                      <span className="block truncate text-[clamp(26px,5vw,84px)] font-[760] leading-[0.95] tracking-[-0.05em] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-[1.2vw]">
                        {p.title}
                      </span>
                      <span className="label mt-1 block truncate text-muted md:hidden">{p.kind}</span>
                    </span>

                    <span className="label hidden text-muted md:block">{p.kind}</span>
                    <span className="flex items-center justify-end gap-3">
                      <span className="label hidden whitespace-nowrap text-muted md:inline">{p.year}</span>
                      <span className="text-[20px] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-rotate-45">→</span>
                    </span>
                  </button>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      </section>

      {/* the picture behind the cursor */}
      <div ref={peek} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[2] hidden md:block">
        <div className="-translate-x-1/2 -translate-y-1/2">
          <div
            className={cn(
              "relative aspect-[4/3] w-[24vw] overflow-hidden rounded-[1rem] transition-[opacity,transform,filter] duration-500 ease-[var(--ease-expo)]",
              hover ? "rotate-[-3deg] scale-100 opacity-100 blur-0" : "rotate-[4deg] scale-75 opacity-0 blur-md",
            )}
          >
            {PROJECTS.map((p) => (
              <div key={p.slug} className={cn("absolute inset-0 transition-opacity duration-300", hover === p.slug ? "opacity-100" : "opacity-0")}>
                <ArtCover art={p.art} seed={p.seed} w={480} h={360} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
