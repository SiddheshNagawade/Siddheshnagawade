import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { pageview } from "@vercel/analytics"
import { Analytics } from "@vercel/analytics/react"

/**
 * Counts which pages are opened, in Vercel's Analytics tab. Draws nothing.
 * Filters and scrolling inside a page are not counted as new pages.
 */
export function Visits() {
  const { pathname } = useLocation()
  const path = pathname.replace(/(.)\/$/, "$1")

  // the resume is a PDF, so it can't count itself
  useEffect(() => {
    const seen = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return
      const a = (e.target as Element | null)?.closest?.("a")
      if (a?.pathname.startsWith("/resume/")) pageview({ route: "/resume", path: "/resume" })
    }
    document.addEventListener("click", seen, { capture: true, passive: true })
    document.addEventListener("auxclick", seen, { capture: true, passive: true })
    return () => {
      document.removeEventListener("click", seen, { capture: true })
      document.removeEventListener("auxclick", seen, { capture: true })
    }
  }, [])

  return <Analytics route={path.replace(/^\/work\/[^/]+$/, "/work/[project]")} path={path} />
}
