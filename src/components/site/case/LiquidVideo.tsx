import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion"
import { useEffect, useId, useRef, useState } from "react"
import { reducedMotion } from "@/lib/motion"
import { useLazyVideo } from "@/lib/video"

/**
 * A video that arrives like liquid. While you scroll it into place it grows
 * from a small wobbling drop into a full frame, its edges rippling and the
 * picture warped as if seen through water; once it settles it goes still
 * and sharp and plays. Sound and controls stay with the visitor.
 */
export function LiquidVideo({ src, poster, label, ratio = 16 / 9, tint = "#000" }: { src: string; poster?: string; label?: string; ratio?: number; tint?: string }) {
  const id = useId().replace(/:/g, "")
  const wrap = useRef<HTMLDivElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const disp = useRef<SVGFEDisplacementMapElement>(null)
  const turb = useRef<SVGFETurbulenceElement>(null)
  const [settled, setSettled] = useState(false)
  const [sound, setSound] = useState(false)
  const still = reducedMotion()

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start end", "start start"] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.6 })
  const scale = useTransform(p, [0, 0.85], still ? [1, 1] : [0.42, 1])
  const radius = useTransform(p, [0, 0.85], still ? ["24px", "24px"] : ["50%", "24px"])
  const y = useTransform(p, [0, 0.85], still ? [0, 0] : [120, 0])

  // how much the water warps the picture: lots far away, none once settled
  useMotionValueEvent(p, "change", (v) => {
    const amt = still ? 0 : Math.max(0, 1 - v / 0.85)
    disp.current?.setAttribute("scale", String(Math.round(amt * 90)))
    const s = v >= 0.82
    if (s !== settled) setSettled(s)
  })

  // the ripple keeps moving slowly, like the surface of water, but only while
  // it is on screen and still unsettled; otherwise the loop sleeps
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (still || settled || !onScreen) return
    let raf = 0
    const t0 = performance.now()
    const run = (t: number) => {
      const k = (t - t0) / 1000
      turb.current?.setAttribute("baseFrequency", `${0.012 + Math.sin(k * 0.7) * 0.003} ${0.018 + Math.cos(k * 0.5) * 0.004}`)
      raf = requestAnimationFrame(run)
    }
    raf = requestAnimationFrame(run)
    return () => cancelAnimationFrame(raf)
  }, [still, settled, onScreen])

  // fetch only when near, play once it is mostly on screen, pause when it leaves
  const near = useLazyVideo(vid, { threshold: 0.45 })

  const turnOnSound = () => {
    const v = vid.current
    if (!v) return
    v.muted = false
    v.currentTime = 0
    v.controls = true
    void v.play()
    setSound(true)
  }

  return (
    <div ref={wrap} className="relative w-full">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id={`liquid-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence ref={turb} type="fractalNoise" baseFrequency="0.012 0.018" numOctaves={2} seed={4} result="n" />
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="n" scale={90} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <motion.div
        className="relative mx-auto w-full overflow-hidden will-change-transform"
        style={{ scale, y, borderRadius: radius, aspectRatio: ratio, background: tint, filter: settled || still ? "none" : `url(#liquid-${id})` }}
      >
        <video ref={vid} src={near ? src : undefined} poster={poster} muted playsInline loop={!sound} preload="auto" className="absolute inset-0 h-full w-full object-cover" />
        {!sound ? (
          <motion.button
            type="button"
            onClick={turnOnSound}
            className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-[13px] font-[600] text-black backdrop-blur md:bottom-6 md:left-6"
            animate={{ opacity: settled ? 1 : 0, y: settled ? 0 : 10 }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M7 4.5v15l13-7.5z" />
            </svg>
            Watch with sound
          </motion.button>
        ) : null}
      </motion.div>
      {label ? <p className="label mt-4 text-center opacity-60">{label}</p> : null}
    </div>
  )
}
