import Lenis from "lenis"
import { useMotionValue, type MotionValue } from "framer-motion"
import { createContext, useContext, useEffect, useRef } from "react"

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

/** True while a click is carrying the page somewhere: nothing else may steer it. */
let trip = 0
export const travelling = () => performance.now() < trip
const travel = (seconds: number) => {
  trip = performance.now() + seconds * 1000 + 120
}
if (typeof window !== "undefined") {
  // the visitor's own scroll always wins
  for (const e of ["wheel", "touchstart", "keydown"]) window.addEventListener(e, () => (trip = 0), { passive: true })
}

export function scrollToY(y: number, duration = 1.3) {
  travel(duration)
  if (lenis) lenis.scrollTo(y, { duration, force: true, easing: (t) => 1 - Math.pow(1 - t, 3) })
  else window.scrollTo({ top: y, behavior: reducedMotion() ? "auto" : "smooth" })
}

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return
  if (!immediate) travel(1.2)
  if (lenis) lenis.scrollTo(el, { immediate, duration: 1.2, force: true })
  else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" })
}

/* ---- the intro (loader) has finished ------------------------------------ */

export const IntroContext = createContext(false)
export const useIntroDone = () => useContext(IntroContext)

/* ---- easing used across the site ---------------------------------------- */

export const EXPO = [0.16, 1, 0.3, 1] as const
export const INOUT = [0.76, 0, 0.24, 1] as const

/* ---- soft following ------------------------------------------------------- */

/** How far behind things trail, in ms. */
const TRAIL = 55

/**
 * Follows another value with a little weight: soft to start, soft to stop, no
 * bounce. For things that move sideways while the page scrolls down.
 * `done` is how close counts as arrived.
 */
export function useSoft(source: MotionValue<number>, done: number) {
  const out = useMotionValue(source.get())
  const run = useRef({ raf: 0, t: 0, mid: source.get() })
  useEffect(() => {
    const r = run.current
    const step = (t: number) => {
      const k = 1 - Math.exp(-Math.min(64, Math.max(0, t - r.t)) / TRAIL)
      r.t = t
      const to = source.get()
      r.mid += (to - r.mid) * k
      const now = out.get() + (r.mid - out.get()) * k
      if (Math.abs(to - now) < done && Math.abs(to - r.mid) < done) {
        r.mid = to
        r.raf = 0
        out.set(to)
        return
      }
      out.set(now)
      r.raf = requestAnimationFrame(step)
    }
    const wake = () => {
      if (reducedMotion()) return out.set(source.get())
      if (r.raf) return
      r.t = performance.now()
      r.raf = requestAnimationFrame(step)
    }
    wake()
    const off = source.on("change", wake)
    return () => {
      off()
      cancelAnimationFrame(r.raf)
      r.raf = 0
    }
  }, [source, out, done])
  return out
}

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
