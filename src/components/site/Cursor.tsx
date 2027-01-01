import { useEffect, useRef } from "react"
import { makeGrain } from "@/lib/grain"
import { reducedMotion } from "@/lib/motion"
import { ACCENT } from "@/theme"

/** How long the trail lasts, and how thick it starts. */
const LIFE = 620
const WIDTH = 30

/**
 * The real cursor stays (it never lags). Behind the page, moving the mouse
 * leaves a short trail drawn with the line's grain that fades as it goes.
 * Nothing here goes through React while the mouse moves: it is all written
 * straight to the canvas.
 */
export function Cursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const canvas = canvasRef.current
    if (!fine || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const trail = !reducedMotion()

    let w = 0
    let h = 0
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()

    let ink: CanvasPattern | string = ACCENT
    makeGrain().then((g) => {
      const pat = ctx.createPattern(g.canvas, "repeat")
      if (!pat) return
      pat.setTransform(new DOMMatrix().scale(1 / g.scale))
      ink = pat
    })

    const pts: { x: number; y: number; t: number }[] = []
    let raf = 0

    const draw = () => {
      const now = performance.now()
      while (pts.length && now - pts[0].t > LIFE) pts.shift()
      ctx.clearRect(0, 0, w, h)
      if (pts.length > 1) {
        ctx.strokeStyle = ink
        ctx.lineCap = "round"
        ctx.lineJoin = "round"
        // smooth through the midpoints, thinning with age
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1]
          const b = pts[i]
          const k = 1 - (now - b.t) / LIFE
          if (k <= 0) continue
          ctx.lineWidth = WIDTH * Math.pow(k, 0.8)
          const p = pts[i - 2] ?? a
          ctx.beginPath()
          ctx.moveTo((p.x + a.x) / 2, (p.y + a.y) / 2)
          ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2)
          ctx.stroke()
        }
      }
      raf = pts.length ? requestAnimationFrame(draw) : 0
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      if (trail) {
        pts.push({ x: e.clientX, y: e.clientY, t: performance.now() })
        if (pts.length > 90) pts.shift()
        if (!raf) raf = requestAnimationFrame(draw)
      }
    }
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("resize", size)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("resize", size)
    }
  }, [])

  return (
    <>
      {/* above section backgrounds, below everything written on them */}
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[1] h-screen w-screen" />
    </>
  )
}
