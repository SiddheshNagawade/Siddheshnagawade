import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { useLocation, useSearchParams } from "react-router-dom"
import { Thumb } from "./bits"
import { useGo } from "./Transition"
import { CATEGORIES, categoryOf, getProject, inCategory, PROJECTS, type Category } from "@/data/projects"
import { EXPO, useIntroDone, useMedia } from "@/lib/motion"
import { cn } from "@/lib/utils"

type Pick = Category | "all"

/**
 * The way around the work, on every work page and on Play: the groups,
 * always in reach, with Play as a small pill of its own tied to the end.
 * On the index a group filters the list. Inside a project a group opens a
 * small menu of its projects, so the next one is two clicks away.
 * Phones get it at the bottom, under the thumb; big screens at the top.
 */
export function WorkBar() {
  const { pathname } = useLocation()
  const [params, setParams] = useSearchParams()
  const go = useGo()
  const ready = useIntroDone()
  const wide = useMedia("(min-width: 1024px)")
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<Category | null>(null)
  const [atEnd, setAtEnd] = useState(false)

  const onIndex = pathname === "/work"
  const onPlay = pathname === "/play"
  const slug = pathname.startsWith("/work/") ? decodeURIComponent(pathname.slice(6)) : null
  const current = slug ? getProject(slug) ?? PROJECTS[0] : undefined
  const show = onIndex || !!current || onPlay

  useEffect(() => setOpen(null), [pathname])

  // close the menu on a click elsewhere or Escape
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null)
    }
    window.addEventListener("pointerdown", down)
    window.addEventListener("keydown", key)
    return () => {
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("keydown", key)
    }
  }, [open])

  // on phones the bar sits at the bottom: it steps aside for the footer's last row
  useEffect(() => {
    if (!show) return
    const check = () => setAtEnd(window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 150)
    check()
    window.addEventListener("scroll", check, { passive: true })
    return () => window.removeEventListener("scroll", check)
  }, [show, pathname])

  if (!show) return null

  const chosen: Pick | undefined = onIndex ? ((params.get("c") as Category | null) ?? "all") : onPlay ? undefined : current?.folder
  const items: { id: Pick; short: string; n: number }[] = [
    { id: "all", short: "All", n: PROJECTS.length },
    ...CATEGORIES.map((c) => ({ id: c.id as Pick, short: c.short, n: inCategory(c.id).length })),
  ]

  const pick = (c: Pick) => {
    if (onPlay) {
      go(c === "all" ? "/work" : `/work?c=${c}`, c === "all" ? "All work" : categoryOf(c).label)
      return
    }
    if (onIndex) {
      setParams(c === "all" ? {} : { c }, { replace: true })
      return
    }
    if (c === "all") {
      go("/work", "All work")
      return
    }
    setOpen((o) => (o === c ? null : c))
  }

  return (
    <motion.div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 lg:bottom-auto lg:top-6"
      initial={{ opacity: 0 }}
      animate={ready ? { opacity: 1, y: atEnd && !wide ? 90 : 0 } : undefined}
      transition={{ duration: 0.7, ease: EXPO }}
    >
      <div ref={ref} className="pointer-events-auto relative">
        <div className="flex items-center">
        <nav aria-label="Work, by category" className="flex items-center gap-0.5 rounded-full bg-ink p-1 text-paper shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)]">
          {items.map((it) => {
            const on = chosen === it.id
            const isOpen = open === it.id
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => pick(it.id)}
                aria-pressed={onIndex ? on : undefined}
                aria-expanded={!onIndex && it.id !== "all" ? isOpen : undefined}
                className={cn(
                  "label relative flex h-9 items-center gap-1 rounded-full px-3 transition-colors duration-300",
                  on ? "text-accent-ink" : isOpen ? "text-paper" : "text-paper/60 hover:text-paper",
                )}
              >
                {on ? <motion.span layoutId="workbar-on" className="grain-fill absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 420, damping: 34 }} /> : null}
                {isOpen && !on ? <span className="absolute inset-0 rounded-full bg-paper/12" /> : null}
                <span className="relative">{it.short}</span>
                <sup className={cn("relative hidden text-[9px] sm:inline", on ? "opacity-70" : "opacity-45")}>{it.n}</sup>
              </button>
            )
          })}
        </nav>

        {/* Play: its own small pill, tied to the bar by a short thread */}
        <span aria-hidden="true" className="h-[2px] w-2.5 bg-ink sm:w-3.5" />
        <button
          type="button"
          onClick={() => !onPlay && go("/play", "Play")}
          aria-current={onPlay ? "page" : undefined}
          className="label relative flex h-9 items-center gap-1.5 rounded-full bg-ink px-3 text-paper shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:text-paper"
        >
          {onPlay ? <motion.span layoutId="workbar-play" className="grain-fill absolute inset-[3px] rounded-full" /> : null}
          <svg viewBox="0 0 24 24" className={cn("relative h-3 w-3", onPlay ? "text-accent-ink" : "text-accent")} fill="currentColor" aria-hidden="true">
            <path d="M7 4.5v15l12-7.5z" />
          </svg>
          <span className={cn("relative", onPlay ? "text-accent-ink" : "text-paper/80")}>Play</span>
        </button>
        </div>

        {/* inside a project: the projects of a group */}
        <AnimatePresence>
          {open ? (
            <div className="absolute bottom-full left-1/2 mb-2 w-[min(92vw,380px)] -translate-x-1/2 lg:bottom-auto lg:top-full lg:mb-0 lg:mt-2">
              <motion.div
                key={open}
                className="overflow-hidden rounded-[1.4rem] bg-ink p-2 text-paper shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]"
                initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                transition={{ duration: 0.35, ease: EXPO }}
              >
                <p className="label px-3 pb-2 pt-2 text-paper/45">
                  {categoryOf(open).label} · {inCategory(open).length}
                </p>
                <ul>
                  {inCategory(open).map((p) => {
                    const here = p.slug === current?.slug
                    return (
                      <li key={p.slug}>
                        <button
                          type="button"
                          disabled={here}
                          onClick={() => go(`/work/${p.slug}`, p.title)}
                          className="group flex w-full items-center gap-3 rounded-[0.9rem] p-2 text-left transition-colors duration-200 hover:bg-paper/8 disabled:cursor-default disabled:hover:bg-transparent"
                        >
                          <span className="relative block h-10 w-14 shrink-0 overflow-hidden rounded-md">
                            <Thumb p={p} w={112} h={80} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-[600] leading-tight tracking-[-0.02em]">{p.hook}</span>
                            <span className="label block truncate text-paper/45">{p.title} · {p.kind}</span>
                          </span>
                          {here ? (
                            <span className="label shrink-0 text-paper/45">Here</span>
                          ) : (
                            <span className="shrink-0 pr-1 transition-transform duration-300 group-hover:translate-x-1">→</span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => go(`/work?c=${open}`, categoryOf(open).label)}
                  className="label mt-1 block w-full rounded-[0.9rem] px-3 py-3 text-left text-paper/60 transition-colors hover:bg-paper/8 hover:text-paper"
                >
                  {`See all ${categoryOf(open).label} →`}
                </button>
              </motion.div>
            </div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
