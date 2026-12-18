import { useEffect, useRef, useState } from "react"
import { getLenis } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * The browser's grey scroll bar, replaced by a thin dark pill on the right
 * edge. It shows while you scroll or when the pointer comes near the edge,
 * then gets out of the way. You can still grab it and drag.
 */
export function ScrollThumb() {
  const thumb = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  const [near, setNear] = useState(false)
  const [drag, setDrag] = useState(false)
  const geo = useRef({ h: 0, max: 1 })

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    let hide = 0
    const place = () => {
      const vh = window.innerHeight
      const doc = document.documentElement.scrollHeight
      const max = Math.max(1, doc - vh)
      const h = Math.max(48, (vh / doc) * vh)
      geo.current = { h, max }
      const el = thumb.current
      if (!el) return
      el.style.height = `${h}px`
      el.style.transform = `translate3d(0, ${(window.scrollY / max) * (vh - h - 16) + 8}px, 0)`
      el.parentElement!.style.display = doc <= vh + 2 ? "none" : ""
    }
    const onScroll = () => {
      place()
      setShown(true)
      window.clearTimeout(hide)
      hide = window.setTimeout(() => setShown(false), 1100)
    }
    const onMove = (e: PointerEvent) => setNear(window.innerWidth - e.clientX < 28)
    place()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", place)
    window.addEventListener("pointermove", onMove, { passive: true })
    const ro = new ResizeObserver(place)
    ro.observe(document.body)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", place)
      window.removeEventListener("pointermove", onMove)
      ro.disconnect()
      window.clearTimeout(hide)
    }
  }, [])

  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault()
    const y0 = e.clientY
    const s0 = window.scrollY
    setDrag(true)
    const move = (ev: PointerEvent) => {
      const { h, max } = geo.current
      const y = s0 + ((ev.clientY - y0) / (window.innerHeight - h - 16)) * max
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
      else window.scrollTo(0, y)
    }
    const up = () => {
      setDrag(false)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-y-0 right-0 z-[90] hidden w-4 md:block">
      <div
        ref={thumb}
        data-native-cursor=""
        onPointerDown={startDrag}
        className={cn(
          "pointer-events-auto absolute right-[4px] top-0 cursor-grab rounded-full bg-[#8a8a85] mix-blend-difference transition-[opacity,width] duration-300",
          shown || near || drag ? "opacity-100" : "opacity-0",
          near || drag ? "w-[6px]" : "w-[3px]",
        )}
      />
    </div>
  )
}
