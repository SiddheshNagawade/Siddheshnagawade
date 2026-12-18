import { motion } from "framer-motion"
import { prefetchRoute } from "@/lib/routes"
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { INOUT, scrollToId, scrollToTop } from "@/lib/motion"

type Go = (to: string, label?: string) => void
const GoContext = createContext<Go>(() => {})
export const useGo = () => useContext(GoContext)

/**
 * Moving between pages: a sheet of the grain rises over the page carrying the name
 * of where you are going, the page changes underneath, and the sheet lifts
 * away. `go("/#work")` on the home page simply scrolls.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [phase, setPhase] = useState<"idle" | "cover" | "reveal">("idle")
  const [label, setLabel] = useState("")
  const target = useRef("/")

  const go = useCallback<Go>(
    (to, lbl = "") => {
      const [path, hash] = to.split("#")
      const dest = path || "/"
      if (dest === pathname) {
        if (hash) scrollToId(hash)
        else scrollToTop()
        return
      }
      prefetchRoute(dest)
      target.current = to
      setLabel(lbl)
      setPhase("cover")
    },
    [pathname],
  )

  return (
    <GoContext.Provider value={go}>
      {children}
      {phase !== "idle" ? (
        <motion.div
          className="grain-fill fixed inset-0 z-[120] flex items-end overflow-hidden p-5 text-ink md:p-8"
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={
            phase === "cover" ? { clipPath: "inset(0% 0% 0% 0%)" } : { clipPath: "inset(0% 0% 100% 0%)" }
          }
          transition={{ duration: 0.8, ease: INOUT }}
          onAnimationComplete={() => {
            if (phase === "cover") {
              const [path, hash] = target.current.split("#")
              navigate(path || "/")
              scrollToTop()
              window.setTimeout(() => {
                if (hash) scrollToId(hash, true)
                setPhase("reveal")
              }, 120)
            } else {
              setPhase("idle")
            }
          }}
        >
          <motion.span
            className="block text-[16vw] font-[800] leading-[0.82] tracking-[-0.055em]"
            initial={{ y: "40%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          >
            {label || "Siddhesh."}
          </motion.span>
        </motion.div>
      ) : null}
    </GoContext.Provider>
  )
}
