import { useEffect, useRef, type ComponentType } from "react"
import { reducedMotion, useIntroDone } from "@/lib/motion"
import { PROJECTS } from "@/data/projects"

/**
 * The full stop after the first line bursts: small prints of real projects
 * fly out of it and hang in the air beside the words. They drift a little, lean
 * away from the pointer, and scatter outwards as you scroll on.
 *
 * Places are in % of the hero (where each one's middle lands) and sizes in
 * vw, one set for big screens and one for phones. "front" ones sit over
 * the name, the rest behind it.
 */
type Item = {
  Art: ComponentType
  wide: { x: number; y: number; w: number } | null
  phone: { x: number; y: number; w: number } | null
  rot: number
  depth: number
  front?: boolean
}

/** A real photo of a project, as a small print with a white border. */
const chip = (slug: string): ComponentType => {
  const p = PROJECTS.find((x) => x.slug === slug)!
  const Chip = () => (
    <span className="block aspect-[16/11] w-full overflow-hidden rounded-[12px] ring-[5px] ring-white" style={{ background: p.tint }}>
      <img src={p.cover} alt="" decoding="async" className="h-full w-full object-cover" />
    </span>
  )
  return Chip
}

const ITEMS: Item[] = [
  { Art: chip("shift"), wide: { x: 73, y: 19, w: 15 }, phone: { x: 24, y: 14, w: 34 }, rot: -6, depth: 0.6 },
  { Art: chip("kireedam"), wide: { x: 90, y: 15, w: 11 }, phone: { x: 70, y: 11, w: 28 }, rot: 7, depth: 0.5 },
  { Art: chip("wildroam"), wide: { x: 86, y: 43, w: 17 }, phone: { x: 78, y: 26, w: 34 }, rot: -4, depth: 1, front: true },
  { Art: chip("align"), wide: { x: 70, y: 66, w: 12 }, phone: null, rot: 5, depth: 0.8 },
  { Art: chip("bastet-lamp"), wide: { x: 93, y: 71, w: 9 }, phone: null, rot: -9, depth: 0.7 },
  { Art: chip("campus-dog"), wide: { x: 81, y: 86, w: 10 }, phone: null, rot: 4, depth: 0.9, front: true },
]

/** 0 → 1 with a little overshoot, like a spring let go. */
const spring = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-4.6 * t) * Math.cos(6.4 * t))
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function HeroBurst({ phone }: { phone: boolean }) {
  const ready = useIntroDone()
  const back = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ready) return
    const hero = back.current?.closest("section")
    if (!hero || !back.current || !front.current) return
    const els = ITEMS.map((_, i) => hero.querySelector<HTMLElement>(`[data-burst="${i}"]`))
    const still = reducedMotion()

    // where the dot is, and where each thing ends up, inside the hero
    let W = 0
    let H = 0
    let ox = 0
    let oy = 0
    const home = ITEMS.map(() => ({ x: 0, y: 0 }))
    const measure = () => {
      const r = hero.getBoundingClientRect()
      W = r.width
      H = r.height
      const d = hero.querySelector('[data-anchor="hero-dot"]')?.getBoundingClientRect()
      ox = d ? d.left + d.width / 2 - r.left : W * 0.75
      oy = d ? d.top + d.height / 2 - r.top : H * 0.45
      if (ring.current) {
        ring.current.style.left = `${ox}px`
        ring.current.style.top = `${oy}px`
      }
      ITEMS.forEach((it, i) => {
        const p = phone ? it.phone : it.wide
        home[i].x = ((p?.x ?? 50) / 100) * W
        // on short laptop screens the top ones would slide under the menu: keep them clear of it
        const tall = (p?.w ?? 0) * 0.0038 * W
        home[i].y = Math.max(((p?.y ?? 50) / 100) * H, phone ? 0 : 66 + tall)
      })
    }
    measure()

    // each one's own small life
    const life = ITEMS.map((_, i) => ({
      delay: (i % 7) * 0.025 + (i > 6 ? 0.04 : 0),
      spin: (i % 2 ? 1 : -1) * (120 + i * 23),
      phase: i * 1.7,
      speed: 0.55 + (i % 5) * 0.09,
      px: 0,
      py: 0,
    }))

    let mx = -1e4
    let my = -1e4
    let tx = 0
    let ty = 0
    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect()
      mx = e.clientX - r.left
      my = e.clientY - r.top
    }
    const onLeave = () => {
      mx = my = -1e4
    }

    const t0 = performance.now() + (still ? 0 : 280)
    let popped = false
    let raf = 0
    let seen = true

    const frame = (now: number) => {
      raf = seen ? requestAnimationFrame(frame) : 0
      const t = (now - t0) / 1000
      if (t < 0) return
      if (!popped) {
        popped = true
        ring.current?.animate(
          [
            { transform: "translate(-50%,-50%) scale(0.2)", opacity: 0.9 },
            { transform: "translate(-50%,-50%) scale(1)", opacity: 0 },
          ],
          { duration: 700, easing: "cubic-bezier(0.16,1,0.3,1)" },
        )
      }
      const s = clamp(window.scrollY / H, 0, 1.4) // how far into the page
      // the whole cloud leans with the pointer
      const nx = mx > -1e3 ? mx / W - 0.5 : 0
      const ny = my > -1e3 ? my / H - 0.5 : 0
      tx += (nx - tx) * 0.06
      ty += (ny - ty) * 0.06

      ITEMS.forEach((it, i) => {
        const el = els[i]
        if (!el) return
        const L = life[i]
        const e = still ? 1 : spring(t - L.delay)
        const h = home[i]
        // out of the dot
        let x = (ox - h.x) * (1 - e)
        let y = (oy - h.y) * (1 - e)
        let rot = it.rot + L.spin * (1 - e)
        const sc = still ? 1 : clamp(0.15 + 0.85 * e, 0, 1.15)
        if (!still) {
          // floating
          const k = now / 1000
          x += Math.sin(k * L.speed + L.phase) * 3
          y += Math.cos(k * L.speed * 0.8 + L.phase) * 5
          rot += Math.sin(k * L.speed * 0.6 + L.phase) * 1.5
          // leaning with the pointer, nearer things more
          x += tx * 30 * it.depth
          y += ty * 20 * it.depth
          // stepping aside when the pointer comes close
          const dx = h.x + x - mx
          const dy = h.y + y - my
          const reach = Math.max(120, ((phone ? it.phone?.w : it.wide?.w) ?? 6) * W * 0.006)
          const dist = Math.hypot(dx, dy) || 1
          const push = Math.pow(clamp(1 - dist / reach, 0, 1), 2) * 40
          L.px += ((dx / dist) * push - L.px) * 0.12
          L.py += ((dy / dist) * push - L.py) * 0.12
          x += L.px
          y += L.py
          // scrolling on: they fly outwards from the dot and up
          if (s > 0) {
            const ax = h.x - ox
            const ay = h.y - oy
            const al = Math.hypot(ax, ay) || 1
            x += (ax / al) * s * W * 0.22 * it.depth
            y += (ay / al) * s * W * 0.12 * it.depth - s * H * 0.3 * it.depth
            rot += s * (L.spin > 0 ? 40 : -40) * it.depth
          }
        }
        el.style.opacity = e > 0.001 ? "1" : "0"
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`
      })
      if (still) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    // only run while the hero is on screen
    const io = new IntersectionObserver(([en]) => {
      seen = en.isIntersecting
      if (seen && !raf) raf = requestAnimationFrame(frame)
    })
    io.observe(hero)
    raf = requestAnimationFrame(frame)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    window.addEventListener("resize", measure)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("resize", measure)
    }
  }, [ready, phone])

  const layer = (isFront: boolean) =>
    ITEMS.map((it, i) => {
      const p = phone ? it.phone : it.wide
      if (!p || !!it.front !== isFront) return null
      return (
        <div key={i} className="absolute" style={{ left: `${p.x}%`, top: phone ? `${p.y}%` : `max(${p.y}%, calc(66px + ${p.w * 0.38}vw))`, width: phone ? `min(${p.w}vw, ${p.w * 0.8}svh)` : `${p.w}vw` }}>
          <div className="-translate-x-1/2 -translate-y-1/2">
            <div data-burst={i} className="opacity-0 will-change-transform" style={{ transform: `rotate(${it.rot}deg)` }}>
              <div className="drop-shadow-[0_14px_16px_rgba(17,17,16,0.16)]">
                <it.Art />
              </div>
            </div>
          </div>
        </div>
      )
    })

  return (
    <>
      <div ref={back} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[4]">
        {layer(false)}
      </div>
      <div ref={front} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[12]">
        {layer(true)}
        <div ref={ring} className="absolute h-[22vw] w-[22vw] rounded-full border-[3px] border-accent opacity-0" />
      </div>
    </>
  )
}
