import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion"
import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"
import { RollText } from "./bits"
import { useGo } from "./Transition"
import { EXPO, INOUT, lockScroll, useIntroDone } from "@/lib/motion"
import { SIG, SIG_D } from "@/lib/thread"
import { SITE } from "@/data/site"

/** In page order, so the menu reads like a table of contents. */
const LINKS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "play", label: "Extras" },
  { id: "contact", label: "Contact" },
]

/** The signature as a logo. With `sign` it writes itself once, while the page is already there to read. */
export function SignatureMark({ className, sign = false }: { className?: string; sign?: boolean }) {
  return (
    <svg viewBox={`0 0 ${SIG.w} ${SIG.h}`} className={className} fill="none" aria-hidden="true">
      <motion.path d={SIG_D} stroke="currentColor" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" initial={sign ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.42, 0, 0.22, 1] }} />
      <motion.circle cx={SIG.dot[0]} cy={SIG.dot[1]} r={8} fill="currentColor" initial={sign ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.15, delay: 1.05 }} />
    </svg>
  )
}

/** Which section is under the middle of the screen. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    if (!enabled) {
      setActive(null)
      return
    }
    const ids = LINKS.map((l) => l.id)
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: "-50% 0px -50% 0px" },
    )
    els.forEach((e) => io.observe(e))
    const top = () => {
      if (window.scrollY < window.innerHeight * 0.4) setActive(null)
    }
    window.addEventListener("scroll", top, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener("scroll", top)
    }
  }, [enabled])
  return active
}

export function Nav() {
  const go = useGo()
  const ready = useIntroDone()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [tucked, setTucked] = useState(false)
  const { scrollY } = useScroll()
  const home = pathname === "/"
  const active = useActiveSection(home && ready)

  // slide away while reading down, come back when scrolling up
  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setTucked(v > 240 && v > prev)
  })

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!ready) return
    lockScroll(open)
  }, [open, ready])

  const navTo = (to: string, label?: string) => {
    setOpen(false)
    window.setTimeout(() => go(to, label), open ? 450 : 0)
  }

  const hide = tucked && !open

  return (
    <>
      {/* signature and links: inverted so they read on light and dark */}
      <motion.header
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex items-start justify-between p-4 text-white mix-blend-difference md:p-6"
        animate={{ y: hide ? -110 : 0 }}
        transition={{ duration: 0.8, ease: EXPO }}
      >
        <button
          type="button"
          aria-label={`${SITE.name}, back to the start`}
          className="pointer-events-auto block w-[84px] transition-transform duration-500 ease-[var(--ease-expo)] hover:-rotate-3 md:w-[104px]"
          onClick={() => navTo("/", "Siddhesh.")}
        >
          <SignatureMark sign className="block h-auto w-full" />
        </button>

        <motion.nav
          aria-label="Sections"
          className="pointer-events-auto hidden h-10 items-center md:flex"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : undefined}
          transition={{ duration: 0.8, ease: EXPO, delay: 0.1 }}
        >
          <ul className="flex items-center gap-5 xl:gap-8">
            {/* Play lives in the small pill beside the work bar on big screens */}
            {LINKS.filter((l) => l.id !== "play").map((l) => (
              // the work bar sits in the middle on work pages: smaller laptops drop About to leave it room
              <li key={l.id} className={l.id === "about" && !home ? "hidden xl:block" : undefined}>
                <button
                  type="button"
                  aria-current={active === l.id ? "true" : undefined}
                  className="roll-host relative text-[15px] font-[560] tracking-[-0.01em] transition-opacity duration-300"
                  style={{ opacity: home ? (active === null || active === l.id ? 1 : 0.5) : (l.id === "work" && pathname.startsWith("/work")) || (l.id === "play" && pathname === "/play") ? 1 : 0.5 }}
                  onClick={() => navTo(l.id === "play" ? "/play" : home || l.id !== "work" ? `/#${l.id}` : "/work", l.id === "work" ? "All work" : l.id === "play" ? "Extras" : undefined)}
                >
                  <RollText text={l.label} />
                  {active === l.id ? (
                    <motion.span layoutId="nav-active" className="absolute -bottom-2 left-1/2 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-white" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  ) : null}
                </button>
              </li>
            ))}
            {/* white here turns dark on light pages and stays white on dark ones */}
            <li>
              <a href={SITE.resume} target="_blank" rel="noopener" className="flex h-10 items-center rounded-full bg-white px-5 text-[15px] font-[620] tracking-[-0.01em] text-black transition-transform duration-300 hover:scale-[1.05]">
                Resume ↗
              </a>
            </li>
          </ul>
        </motion.nav>
      </motion.header>

      {/* the buttons keep their own colours */}
      <motion.div
        className="pointer-events-none fixed right-0 top-0 z-[61] flex items-center gap-2 p-4 md:hidden"
        initial={{ opacity: 0 }}
        animate={ready ? { y: hide ? -110 : 0, opacity: 1 } : undefined}
        transition={{ duration: 0.8, ease: EXPO }}
      >
        <div className="pointer-events-auto flex items-center gap-2 md:hidden">
          <a href={SITE.resume} target="_blank" rel="noopener" className="flex h-10 items-center rounded-full bg-accent px-4 text-[13px] font-[650] text-accent-ink">
            Resume ↗
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-[600] text-paper md:hidden"
          >
            {open ? "Close" : "Menu"}
            <span className="flex flex-col gap-[3px]">
              <motion.i className="block h-[1.5px] w-3.5 bg-paper" animate={{ rotate: open ? 45 : 0, y: open ? 2.25 : 0 }} />
              <motion.i className="block h-[1.5px] w-3.5 bg-paper" animate={{ rotate: open ? -45 : 0, y: open ? -2.25 : 0 }} />
            </span>
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[55] flex flex-col justify-between bg-night px-5 pb-8 pt-28 text-paper"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.8, ease: INOUT }}
          >
            <ul className="flex flex-col">
              {LINKS.map((l, i) => (
                <li key={l.id} className="overflow-hidden">
                  <motion.button
                    type="button"
                    onClick={() => navTo(l.id === "play" ? "/play" : home || l.id !== "work" ? `/#${l.id}` : "/work", l.id === "work" ? "All work" : l.id === "play" ? "Extras" : undefined)}
                    className="flex items-baseline gap-3 py-1 text-left text-[14vw] font-[760] leading-[0.95] tracking-[-0.05em]"
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.7, ease: EXPO, delay: 0.15 + i * 0.06 }}
                  >
                    <span className="label text-paper/40">0{i + 1}</span>
                    {l.id === "contact" ? <span className="grain-text f-wide font-[800]">{l.label}</span> : l.label}
                  </motion.button>
                </li>
              ))}
            </ul>
            <a href={`mailto:${SITE.email}`} className="label text-paper/60">
              {SITE.email}
            </a>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
