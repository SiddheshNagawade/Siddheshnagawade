import { useEffect, useState, type RefObject } from "react"

/**
 * Keeps a video cheap: returns false until the element is within `margin` of the
 * viewport (render the src only once it is true), then, if `autoplay`, plays it
 * while it is on screen and pauses it when it leaves or the tab is hidden.
 */
export function useLazyVideo(ref: RefObject<HTMLVideoElement | null>, { autoplay = true, margin = "600px", threshold = 0.2 }: { autoplay?: boolean; margin?: string; threshold?: number } = {}) {
  const [near, setNear] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v || near) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [ref, margin, near])

  useEffect(() => {
    const v = ref.current
    if (!v || !near || !autoplay) return
    let seen = false
    const sync = () => (seen && !document.hidden ? void v.play().catch(() => {}) : v.pause())
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting
        sync()
      },
      { threshold },
    )
    io.observe(v)
    document.addEventListener("visibilitychange", sync)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [ref, near, autoplay, threshold])

  return near
}
