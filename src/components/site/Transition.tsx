import { motion } from "framer-motion"
import { loadRoute } from "@/lib/routes"
import { firstScreen, wait } from "@/lib/ready"
import { Wave } from "./Wave"
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { INOUT, scrollToId, scrollToTop } from "@/lib/motion"

type Go = (to: string, label?: string) => void
const GoContext = createContext<Go>(() => {})
export const useGo = () => useContext(GoContext)

/** True while a new page is being made ready under the sheet. */
const HeldContext = createContext(false)
export const useHeld = () => useContext(HeldContext)

/** The name on the sheet: its letters rise and fall gently, one after another. */
function Bobbing({ text }: { text: string }) {
  let n = 0
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(/(?<=[ -])/).map((w, i) => (
          <span key={i}>
            <span className="inline-block whitespace-nowrap">
              {[...w.trim()].map((c, k) => (
                <span key={k} className="bob" style={{ animationDelay: `${0.75 + n++ * 0.07}s` }}>
                  {c}
                </span>
              ))}
            </span>
            {w.endsWith(" ") ? " " : <wbr />}
          </span>
        ))}
      </span>
    </>
  )
}

/**
 * Moving between pages: a sheet of the grain rises over the page carrying the name
 * of where you are going, the page changes underneath, and the sheet lifts
 * away once the new page is ready. `go("/#work")` on the home page simply scrolls.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [phase, setPhase] = useState<"idle" | "cover" | "reveal">("idle")
  const [held, setHeld] = useState(false)
  const [offline, setOffline] = useState(false)
  const [label, setLabel] = useState("")
  const target = useRef("/")
  const files = useRef<Promise<void>>(Promise.resolve())

  const go = useCallback<Go>(
    (to, lbl = "") => {
      const [path, hash] = to.split("#")
      const dest = path || "/"
      if (dest === pathname) {
        if (hash) scrollToId(hash)
        else scrollToTop()
        return
      }
      files.current = loadRoute(dest)
      files.current.catch(() => {}) // dealt with once the sheet is up
      target.current = to
      setLabel(lbl)
      setPhase("cover")
    },
    [pathname],
  )

  /** The sheet is up. It stays, and keeps moving, until the next page can really be seen. */
  const change = async () => {
    const [path, hash] = target.current.split("#")
    const dest = path || "/"
    for (;;) {
      try {
        await files.current
        break
      } catch {
        if (navigator.onLine) {
          // the site was probably updated since this tab opened: fetch the page fresh
          window.location.assign(target.current)
          return
        }
        setOffline(true)
        await new Promise((r) => window.addEventListener("online", r, { once: true }))
        setOffline(false)
        files.current = loadRoute(dest)
      }
    }
    const old = document.querySelector("main")
    setHeld(true)
    navigate(dest)
    scrollToTop()
    for (let i = 0; i < 100; i++) {
      await wait(40)
      const now = document.querySelector("main")
      if (now && now !== old) break
    }
    await firstScreen(5000)
    if (hash) scrollToId(hash, true)
    else scrollToTop()
    // let the new page draw once under the sheet, so lifting it is smooth
    await wait(60)
    setHeld(false)
    setPhase("reveal")
  }

  return (
    <GoContext.Provider value={go}>
      <HeldContext.Provider value={held}>{children}</HeldContext.Provider>
      {phase !== "idle" ? (
        <motion.div
          className="fixed inset-0 z-[120] flex flex-col justify-end overflow-hidden bg-accent p-5 text-ink md:p-8"
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={
            phase === "cover" ? { clipPath: "inset(0% 0% 0% 0%)" } : { clipPath: "inset(0% 0% 100% 0%)" }
          }
          transition={{ duration: 0.8, ease: INOUT }}
          onAnimationComplete={() => {
            if (phase === "cover") void change()
            else setPhase("idle")
          }}
        >
          <span aria-hidden="true" className="drift grain-fill absolute" />
          <span role="status" className="late relative mb-6 flex items-center gap-4">
            <Wave />
            <span className="label">{offline ? "No internet. This opens by itself when you're back online." : "Opening"}</span>
          </span>
          <motion.span
            className="relative block text-[16vw] font-[800] leading-[0.82] tracking-[-0.055em]"
            initial={{ y: "40%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          >
            <Bobbing text={label || "Siddhesh."} />
          </motion.span>
        </motion.div>
      ) : null}
    </GoContext.Provider>
  )
}
