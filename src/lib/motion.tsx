import Lenis from "lenis"
import { createContext, useContext, useEffect } from "react"

/* ---- smooth scrolling ---------------------------------------------------- */

let lenis: Lenis | null = null

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return
    const l = new Lenis({ lerp: 0.11, wheelMultiplier: 1, touchMultiplier: 1.2 })
    lenis = l
    let id = 0
    const raf = (t: number) => {
      l.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(id)
      l.destroy()
      if (lenis === l) lenis = null
    }
  }, [])
}

export function lockScroll(lock: boolean) {
  document.documentElement.style.overflow = lock ? "hidden" : ""
  if (lock) lenis?.stop()
  else lenis?.start()
}

/** The page's smooth scroller, if it is running. */
export const getLenis = () => lenis

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}

export function scrollToY(y: number, duration = 1.3) {
  if (lenis) lenis.scrollTo(y, { duration, force: true, easing: (t) => 1 - Math.pow(1 - t, 3) })
  else window.scrollTo({ top: y, behavior: reducedMotion() ? "auto" : "smooth" })
}

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { immediate, duration: 1.6, force: true })
  else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" })
}

/* ---- the intro (loader) has finished ------------------------------------ */

export const IntroContext = createContext(false)
export const useIntroDone = () => useContext(IntroContext)

/* ---- easing used across the site ---------------------------------------- */

export const EXPO = [0.16, 1, 0.3, 1] as const
export const INOUT = [0.76, 0, 0.24, 1] as const

/* ---- a media query hook ---------------------------------------------------- */

import { useState } from "react"

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    on()
    m.addEventListener("change", on)
    return () => m.removeEventListener("change", on)
  }, [query])
  return match
}
