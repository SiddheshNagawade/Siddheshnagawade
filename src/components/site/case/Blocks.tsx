import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, useVelocity, type TargetAndTransition, type Transition } from "framer-motion"
import SHAPE_LIST from "@/data/shapes.json"
import { useLazyVideo } from "@/lib/video"
import { Fragment, createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import type { Block, Img, Size } from "@/data/cases/types"
import { EXPO, reducedMotion, useMedia, useSoft } from "@/lib/motion"
import { lockScroll } from "@/lib/motion"
import { cn } from "@/lib/utils"

/* ---- **bold** inside plain strings ------------------------------------- */

export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((s, i) =>
        s.startsWith("**") && s.endsWith("**") ? (
          <strong key={i} className="font-[650] text-ink">
            {s.slice(2, -2)}
          </strong>
        ) : (
          <Fragment key={i}>{s}</Fragment>
        ),
      )}
    </>
  )
}

/* ---- click a picture to see it big -------------------------------------- */

const ZoomCtx = createContext<(img: Img) => void>(() => {})

export function ZoomProvider({ children }: { children: ReactNode }) {
  const [img, setImg] = useState<Img | null>(null)
  useEffect(() => {
    lockScroll(!!img)
    if (!img) return
    const k = (e: KeyboardEvent) => e.key === "Escape" && setImg(null)
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [img])
  useEffect(() => () => lockScroll(false), [])
  // any other picture on the page (custom parts, sketches, renders) also opens full screen
  const onAnyClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement
    if (t.tagName !== "IMG") return
    const el = t as HTMLImageElement
    if (el.closest("button, a, [data-nozoom], input, label")) return
    if (el.naturalWidth < 200) return
    setImg({ src: el.currentSrc || el.src, alt: el.alt })
  }
  return (
    <ZoomCtx.Provider value={setImg}>
      <div onClick={onAnyClick} className="contents [&_img:not(button_img):not(a_img)]:cursor-zoom-in">
        {children}
      </div>
      <AnimatePresence>
        {img ? (
          <motion.button
            type="button"
            aria-label="Close"
            className="fixed inset-0 z-[90] grid cursor-zoom-out place-items-center bg-night/92 p-4 md:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setImg(null)}
          >
            <motion.img
              src={img.src}
              alt={img.alt}
              className="max-h-[calc(100dvh-5rem)] max-w-full rounded-[0.8rem] object-contain"
              initial={{ scale: 0.94, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.6, ease: EXPO }}
            />
            {img.caption ? <span className="label absolute bottom-5 left-1/2 max-w-[80vw] -translate-x-1/2 text-center text-paper/70">{img.caption}</span> : null}
          </motion.button>
        ) : null}
      </AnimatePresence>
    </ZoomCtx.Provider>
  )
}

/* ---- shared bits -------------------------------------------------------- */

type MotionName = NonNullable<import("@/data/cases/types").Skin["motion"]>
export const MotionCtx = createContext<MotionName>("rise")

type Preset = { initial: TargetAndTransition; whileInView: TargetAndTransition; transition: Transition }
const PRESETS: Record<MotionName, Preset> = {
  rise: { initial: { opacity: 0, y: 50 }, whileInView: { opacity: 1, y: 0 }, transition: { duration: 1.1, ease: EXPO } },
  slide: { initial: { opacity: 0, x: -70 }, whileInView: { opacity: 1, x: 0 }, transition: { duration: 1.2, ease: EXPO } },
  // what is clipped away doesn't count as "seen", so the wipe starts partly open (and invisible)
  wipe: { initial: { clipPath: "inset(0 70% 0 0)", opacity: 0 }, whileInView: { clipPath: "inset(0 0% 0 0)", opacity: 1 }, transition: { duration: 1.2, ease: [0.76, 0, 0.24, 1] } },
  scale: { initial: { opacity: 0, scale: 0.88 }, whileInView: { opacity: 1, scale: 1 }, transition: { type: "spring", stiffness: 120, damping: 16 } },
  blur: { initial: { opacity: 0, filter: "blur(18px)", y: 20 }, whileInView: { opacity: 1, filter: "blur(0px)", y: 0 }, transition: { duration: 1.6, ease: EXPO } },
  drop: { initial: { opacity: 0, y: -60 }, whileInView: { opacity: 1, y: 0 }, transition: { type: "spring", stiffness: 140, damping: 13 } },
}

/** The arrival animation for this page's skin. */
function useRise() {
  const m = useContext(MotionCtx)
  return { ...PRESETS[m], viewport: { once: true, amount: 0.15 } }
}

const PCT: Record<Size, number> = { full: 100, wide: 86, half: 56, small: 38 }

/* sizes are shares of the column the chapter gives us, so nothing runs off the page */
const widths: Record<Size, string> = {
  full: "md:w-full",
  wide: "md:w-[86%]",
  half: "md:w-[56%]",
  small: "md:w-[38%]",
}

function Caption({ text, className }: { text?: string; className?: string }) {
  if (!text) return null
  return <p className={cn("label mt-3 max-w-[60ch] text-ink/55", className)}>{text}</p>
}

function Pic({ img, className, frame = "plain", cover }: { img: Img; className?: string; frame?: "plain" | "paper" | "night"; cover?: boolean }) {
  const zoom = useContext(ZoomCtx)
  const [loaded, setLoaded] = useState(false)
  return (
    <button
      type="button"
      onClick={() => zoom(img)}
      className={cn(
        "group relative block w-full cursor-zoom-in overflow-hidden rounded-[var(--case-radius,1rem)] text-left",
        frame === "paper" && "bg-paper-2 p-[3%]",
        frame === "night" && "bg-night p-[3%]",
        className,
      )}
    >
      <img
        src={img.src}
        alt={img.alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={cn(
          "mx-auto block max-h-[80svh] w-full rounded-[0.6rem] object-contain transition-[opacity,transform,filter] duration-[1100ms] ease-[var(--ease-expo)] group-hover:scale-[1.015]",
          cover && "h-full object-contain",
          loaded ? "opacity-100 blur-0" : "opacity-0 blur-md",
        )}
      />
    </button>
  )
}

/* ---- the blocks --------------------------------------------------------- */

function Text({ b }: { b: Extract<Block, { t: "text" }> }) {
  const r = useRise()
  const paras = Array.isArray(b.body) ? b.body : [b.body]
  return (
    <motion.div {...r} className="max-w-[58ch] space-y-5">
      {paras.map((p, i) => (
        <p
          key={i}
          className={cn(
            "text-ink/70",
            b.lead && i === 0 ? "text-[22px] leading-[1.35] tracking-[-0.015em] text-ink md:text-[28px]" : "text-[17px] leading-[1.6] md:text-[18.5px]",
          )}
        >
          <Rich text={p} />
        </p>
      ))}
    </motion.div>
  )
}

function OneImg({ b }: { b: Extract<Block, { t: "img" }> }) {
  const r = useRise()
  return (
    <motion.figure
      {...r}
      initial={{ opacity: 0, y: 60, rotate: (b.tilt ?? 0) * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: b.tilt ?? 0 }}
      className={cn("w-full md:ml-[var(--ml)]", widths[b.size ?? "wide"])}
      style={{ ["--ml" as string]: `${Math.min((b.shift ?? 0) * 1.2, 100 - PCT[b.size ?? "wide"])}%` }}
    >
      <Pic img={b} frame={b.frame} />
      <Caption text={b.caption} />
    </motion.figure>
  )
}

function Row({ b }: { b: Extract<Block, { t: "row" }> }) {
  const r = useRise()
  return (
    <motion.figure {...r} className="w-full">
      <div className={cn("grid gap-2 md:gap-4", b.items.length === 2 ? "grid-cols-2" : b.items.length === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3")}>
        {b.items.map((img, i) => (
          <div key={i} className="[&_img]:max-h-[62vh] [&_img]:w-full [&_img]:object-contain">
            <Pic img={img} frame={b.frame} />
            {img.caption ? <Caption text={img.caption} /> : null}
          </div>
        ))}
      </div>
      <Caption text={b.caption} />
    </motion.figure>
  )
}

/** Scrolling needed per pixel the row slides: above 1, it moves slower than you scroll. */
const PACE = 1.6
/** Mostly steady, with a soft start and stop. */
const gently = (t: number) => 0.5 * t + 0.5 * t * t * (3 - 2 * t)

/**
 * A row too long for the screen. On a computer it pins in place and slides
 * sideways as you keep scrolling down, then lets the page carry on; on a
 * phone it's a normal swipe.
 */
function HTrack({ children, caption }: { children: ReactNode; caption?: string }) {
  const wide = useMedia("(min-width: 768px)")
  const outer = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [geo, setGeo] = useState({ over: 0, left: 0 })
  useLayoutEffect(() => {
    if (!wide) return
    const measure = () => {
      const o = outer.current
      const t = track.current
      if (!o || !t) return
      const left = o.getBoundingClientRect().left
      setGeo({ left, over: Math.max(0, t.scrollWidth + left * 2 - window.innerWidth) })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (track.current) ro.observe(track.current)
    window.addEventListener("resize", measure)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [wide])
  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] })
  // slower than the scroll, easing in and out, with a little weight behind it
  const soft = useSoft(scrollYProgress, 0.00005)
  const x = useTransform(soft, [0.03, 0.97], [0, -geo.over], { ease: gently })
  // at speed the row steps back a touch, and settles as it slows
  const speed = useVelocity(x)
  const back = useTransform(speed, (v) => (reducedMotion() ? 1 : 1 - Math.min(0.03, Math.abs(v) / 40000)))
  const scale = useSoft(back, 0.0002)
  // fetch the whole row as it comes near, so nothing arrives mid-slide
  useEffect(() => {
    const el = outer.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.querySelectorAll("img").forEach((im) => (im.loading = "eager"))
        io.disconnect()
      },
      { rootMargin: "120% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [wide])

  if (!wide)
    return (
      <figure className="-mx-5">
        <div data-lenis-prevent className="flex snap-x gap-3 overflow-x-auto px-5 pb-4 [scrollbar-width:none]">
          {children}
        </div>
        <Caption text={caption ? `${caption}  ·  swipe` : "swipe"} className="px-5" />
      </figure>
    )
  return (
    <div ref={outer} className="relative" style={{ height: geo.over ? `calc(100svh + ${Math.round(geo.over * PACE)}px)` : undefined }}>
      <div className={cn(geo.over ? "sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden" : "")} style={geo.over ? { marginLeft: -geo.left, width: "100vw" } : undefined}>
        <motion.div style={{ scale }}>
          <motion.div ref={track} className="flex w-max items-end gap-6 will-change-transform" style={{ x, paddingLeft: geo.over ? geo.left : 0, paddingRight: geo.over ? geo.left : 0 }}>
            {children}
          </motion.div>
        </motion.div>
        {/* under the first picture, not at the edge of the screen */}
        <div style={{ paddingLeft: geo.over ? geo.left : 0 }}>
          <Caption text={caption} className="mt-2" />
        </div>
      </div>
    </div>
  )
}

/** Every picture's width ÷ height, measured by scripts/shapes.mjs. */
const SHAPES = SHAPE_LIST as Record<string, number>

function Strip({ b }: { b: Extract<Block, { t: "strip" }> }) {
  const zoom = useContext(ZoomCtx)
  return (
    <HTrack caption={b.caption}>
      {b.items.map((img, i) => (
        <button type="button" key={i} onClick={() => zoom(img)} className="shrink-0 snap-start cursor-zoom-in text-left">
          <img
            src={img.src}
            alt={img.alt}
            loading="lazy"
            decoding="async"
            // its room is kept before it arrives, so the row never changes length
            style={{ aspectRatio: SHAPES[img.src] }}
            className={cn("block w-auto max-w-none rounded-[var(--case-radius,1rem)] object-cover shadow-[0_24px_60px_-30px_rgba(0,0,0,.45)]", b.tall ? "h-[56vh] max-md:h-[52vh]" : "h-[30vh] md:h-[58vh]")}
          />
          {img.caption ? <p className="label mt-3 text-ink/55">{img.caption}</p> : null}
        </button>
      ))}
    </HTrack>
  )
}

function Scrub({ b }: { b: Extract<Block, { t: "scrub" }> }) {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  useMotionValueEvent(scrollYProgress, "change", (v) => setI(Math.min(b.frames.length - 1, Math.max(0, Math.floor(v * b.frames.length)))))
  // fetch the frames only once the block is near; until then just the first, lazily
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [near])
  return (
    <div ref={ref} className="relative " style={{ height: `${Math.max(180, b.frames.length * 34)}vh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center">
        <div className="relative mx-auto w-full max-w-[min(1000px,118vh)] overflow-hidden rounded-[var(--case-radius,1rem)] bg-white">
          {(near ? b.frames : b.frames.slice(0, 1)).map((s, k) => (
            <img key={s} src={s} alt={k === i ? b.alt : ""} loading={k === 0 ? "lazy" : undefined} decoding="async" className={cn("w-full", k === 0 ? "relative max-h-[calc(100svh-7rem)] object-contain" : "absolute inset-0 h-full object-contain", k === i ? "opacity-100" : "opacity-0")} />
          ))}
        </div>
        <div className="mx-auto mt-4 flex w-full max-w-[min(1000px,118vh)] items-center gap-4">
          <span className="label tabular-nums text-ink/60">
            {String(i + 1).padStart(2, "0")} / {String(b.frames.length).padStart(2, "0")}
          </span>
          <div className="relative h-[2px] flex-1 rounded-full bg-ink/10">
            <div className="absolute left-0 top-0 h-full rounded-full bg-ink transition-[width] duration-200" style={{ width: `${((i + 1) / b.frames.length) * 100}%` }} />
          </div>
          <span className="label text-ink/60">{b.labels?.[i] ?? b.caption ?? "scroll"}</span>
        </div>
      </div>
    </div>
  )
}

function Video({ b }: { b: Extract<Block, { t: "video" }> }) {
  const r = useRise()
  const ref = useRef<HTMLVideoElement>(null)
  const near = useLazyVideo(ref, { autoplay: !!b.loop })
  return (
    <motion.figure {...r} className={cn("w-full", widths[b.size ?? "wide"])}>
      <div className="overflow-hidden rounded-[var(--case-radius,1rem)] bg-night">
        <video
          ref={ref}
          src={near ? b.src : undefined}
          poster={b.poster}
          className="block w-full"
          style={{ aspectRatio: b.ratio }}
          muted={!!b.loop}
          loop={b.loop}
          playsInline
          controls={!b.loop}
          preload={b.loop ? "auto" : "none"}
        />
      </div>
      <Caption text={b.caption} />
    </motion.figure>
  )
}

function Stats({ b }: { b: Extract<Block, { t: "stats" }> }) {
  const r = useRise()
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:flex md:flex-wrap md:gap-x-14">
      {b.items.map((s, i) => (
        <motion.div key={i} {...r} transition={{ duration: 1.1, ease: EXPO, delay: i * 0.07 }} className="md:max-w-[16ch]">
          <div className="whitespace-nowrap text-[11vw] font-[760] leading-[0.85] tracking-[-0.06em] md:text-[min(4.6vw,64px)]">{s.v}</div>
          <div className="label mt-3 text-ink/60">{s.l}</div>
        </motion.div>
      ))}
    </div>
  )
}

function Quote({ b }: { b: Extract<Block, { t: "quote" }> }) {
  const r = useRise()
  return (
    <motion.blockquote {...r}>
      <p className="f-wide max-w-[18em] text-[8vw] font-[300] leading-[1.02] tracking-[-0.04em] md:text-[min(3vw,40px)]">
        <span className="grain-text font-[700]">“</span>
        {b.text}
        <span className="grain-text font-[700]">”</span>
      </p>
      {b.by ? <footer className="label mt-4 text-ink/55">{b.by}</footer> : null}
    </motion.blockquote>
  )
}

function List({ b }: { b: Extract<Block, { t: "list" }> }) {
  const r = useRise()
  return (
    <motion.div {...r} className="max-w-[62ch]">
      {b.title ? <p className="label mb-4 text-ink/55">{b.title}</p> : null}
      <ul className="space-y-3">
        {b.items.map((it, i) => (
          <li key={i} className="flex gap-4 border-t border-ink/10 pt-3 text-[17px] leading-[1.5] text-ink/75">
            <span className="label mt-[5px] shrink-0 text-ink/35">{String(i + 1).padStart(2, "0")}</span>
            <span>
              <Rich text={it} />
            </span>
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

function Pairs({ b }: { b: Extract<Block, { t: "pairs" }> }) {
  const r = useRise()
  return (
    <motion.div {...r} className="w-full md:w-full">
      <div className="label hidden grid-cols-[1fr_auto_1fr] gap-6 pb-3 text-ink/45 md:grid">
        <span>{b.heads[0]}</span>
        <span />
        <span>{b.heads[1]}</span>
      </div>
      {b.items.map(([a, c], i) => (
        <div key={i} className="grid gap-2 border-t border-ink/12 py-5 md:grid-cols-[1fr_auto_1fr] md:items-baseline md:gap-6">
          <p className="text-[17px] leading-snug text-ink/55">
            <span className="label mr-2 text-ink/35 md:hidden">{b.heads[0]}</span>
            <Rich text={a} />
          </p>
          <span className="hidden text-[22px] text-ink/30 md:block">→</span>
          <p className="text-[19px] font-[560] leading-snug tracking-[-0.01em]">
            <span className="label mr-2 font-[400] text-ink/35 md:hidden">{b.heads[1]}</span>
            <Rich text={c} />
          </p>
        </div>
      ))}
    </motion.div>
  )
}

function Steps({ b }: { b: Extract<Block, { t: "steps" }> }) {
  const r = useRise()
  return (
    <div className="grid w-full gap-x-8 gap-y-8 md:grid-cols-3">
      {b.items.map((s, i) => (
        <motion.div key={i} {...r} transition={{ duration: 1.1, ease: EXPO, delay: (i % 3) * 0.08 }} className="border-t-2 border-ink pt-4">
          <span className="label text-ink/45">{String(i + 1).padStart(2, "0")}</span>
          <h4 className="mt-2 text-[22px] font-[680] leading-tight tracking-[-0.03em]">{s.k}</h4>
          <p className="mt-2 text-[16px] leading-[1.55] text-ink/65">
            <Rich text={s.d} />
          </p>
        </motion.div>
      ))}
    </div>
  )
}

function Phones({ b }: { b: Extract<Block, { t: "phones" }> }) {
  const zoom = useContext(ZoomCtx)
  return (
    <HTrack caption={b.caption}>
      {b.items.map((img, i) => (
        <button type="button" key={i} onClick={() => zoom(img)} className="shrink-0 snap-start cursor-zoom-in text-left">
          <img src={img.src} alt={img.alt} loading="lazy" className="block h-[62vh] w-auto rounded-[1.6rem] shadow-[0_30px_60px_-28px_rgba(0,0,0,.45)] md:h-[72vh]" />
          {img.caption ? <p className="label mt-3 text-ink/55">{img.caption}</p> : null}
        </button>
      ))}
    </HTrack>
  )
}

function Compare({ b }: { b: Extract<Block, { t: "compare" }> }) {
  const r = useRise()
  const [x, setX] = useState(50)
  const box = useRef<HTMLDivElement>(null)
  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    setX(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }
  return (
    <motion.figure {...r} className="w-full md:w-[70%]">
      <div
        ref={box}
        className="relative cursor-ew-resize select-none overflow-hidden rounded-[var(--case-radius,1rem)] bg-paper-2"
        onPointerMove={(e) => (e.buttons || e.pointerType === "mouse") && move(e.clientX)}
        onPointerDown={(e) => move(e.clientX)}
      >
        <img loading="lazy" decoding="async" src={b.after.src} alt={b.after.alt} className="block w-full" draggable={false} />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
          <img loading="lazy" decoding="async" src={b.before.src} alt={b.before.alt} className="block h-full w-full object-contain" draggable={false} />
        </div>
        <div className="absolute inset-y-0 w-[2px] bg-accent" style={{ left: `${x}%` }}>
          <span className="label absolute top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-accent px-3 py-1.5 text-accent-ink">⟷</span>
        </div>
        <span className="label absolute left-3 top-3 rounded-full bg-paper px-2 py-1 text-ink/70">{b.before.caption ?? "Before"}</span>
        <span className="label absolute right-3 top-3 rounded-full bg-ink px-2 py-1 text-paper">{b.after.caption ?? "After"}</span>
      </div>
      <Caption text={b.caption} />
    </motion.figure>
  )
}

function Palette({ b }: { b: Extract<Block, { t: "palette" }> }) {
  const r = useRise()
  return (
    <div className="grid w-full grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
      {b.items.map((c, i) => (
        <motion.div key={i} {...r} transition={{ duration: 1, ease: EXPO, delay: i * 0.05 }}>
          <div className="aspect-[4/5] rounded-[0.9rem] ring-1 ring-ink/10" style={{ background: c.hex }} />
          <p className="mt-2 text-[15px] font-[600]">{c.name}</p>
          <p className="label text-ink/50">
            {c.hex}
            {c.use ? ` · ${c.use}` : ""}
          </p>
        </motion.div>
      ))}
    </div>
  )
}

function Links({ b }: { b: Extract<Block, { t: "links" }> }) {
  const r = useRise()
  return (
    <motion.div {...r} className="flex flex-wrap gap-3">
      {b.items.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noreferrer"
          className="group flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-paper transition-colors hover:bg-accent hover:text-accent-ink"
        >
          <span className="text-[16px] font-[600]">{l.label}</span>
          {l.note ? <span className="label text-current/60 opacity-70">{l.note}</span> : null}
          <span className="transition-transform duration-500 group-hover:translate-x-1">↗</span>
        </a>
      ))}
    </motion.div>
  )
}

function Note({ b }: { b: Extract<Block, { t: "note" }> }) {
  const r = useRise()
  return (
    <motion.p {...r} className="f-wide max-w-[34ch] -rotate-1 text-[20px] font-[300] italic leading-snug text-ink/60 md:ml-[20%]">
      {b.text}
    </motion.p>
  )
}

export function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "text":
      return <Text b={b} />
    case "img":
      return <OneImg b={b} />
    case "row":
      return <Row b={b} />
    case "strip":
      return <Strip b={b} />
    case "scrub":
      return <Scrub b={b} />
    case "video":
      return <Video b={b} />
    case "stats":
      return <Stats b={b} />
    case "quote":
      return <Quote b={b} />
    case "list":
      return <List b={b} />
    case "pairs":
      return <Pairs b={b} />
    case "steps":
      return <Steps b={b} />
    case "phones":
      return <Phones b={b} />
    case "compare":
      return <Compare b={b} />
    case "palette":
      return <Palette b={b} />
    case "links":
      return <Links b={b} />
    case "note":
      return <Note b={b} />
    case "custom":
      return <>{b.node}</>
  }
}
