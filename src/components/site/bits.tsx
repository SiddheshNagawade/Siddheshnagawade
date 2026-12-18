import { useEffect, useRef, useState } from "react"
import { paint, ART_PRESETS, type ArtPreset, type ArtRecipe } from "@/components/ui/glass-folder-cards"
import { cn } from "@/lib/utils"

/* ---- letters that roll up on hover (put `roll-host` on the hover parent) --- */

export function RollText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("roll", className)} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="roll-ch" style={{ ["--i" as string]: i }} aria-hidden="true">
          <span>{ch === " " ? " " : ch}</span>
          <span>{ch === " " ? " " : ch}</span>
        </span>
      ))}
    </span>
  )
}

/* ---- generated artwork, shared painter with the glass folders ------------- */

export function ArtCover({
  art,
  seed = 1,
  w = 560,
  h = 360,
  className,
}: {
  art: ArtPreset | ArtRecipe
  seed?: number
  w?: number
  h?: number
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const recipe = typeof art === "string" ? ART_PRESETS[art] : art
  const key = JSON.stringify(recipe)

  useEffect(() => {
    let live = true
    paint(JSON.parse(key) as ArtRecipe, seed, w, h, 2).then((src) => {
      const c = ref.current
      if (!live || !c) return
      c.width = src.width
      c.height = src.height
      c.getContext("2d")?.drawImage(src, 0, 0)
      setReady(true)
    })
    return () => {
      live = false
    }
  }, [key, seed, w, h])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        "absolute inset-0 h-full w-full object-cover transition-[opacity,filter,transform] duration-[1200ms] ease-[var(--ease-expo)]",
        ready ? "opacity-100 blur-0" : "opacity-0 blur-lg",
        className,
      )}
    />
  )
}

/* ---- live clock ------------------------------------------------------------ */

export function Scribble({ className, d }: { className?: string; d: string }) {
  return (
    <svg viewBox="0 0 100 60" fill="none" className={className} aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export const ARROW_DOWN_LEFT = "M88 6C70 8 52 18 40 34C34 42 30 48 26 54M26 54L24 40M26 54L40 50"
export const ARROW_RIGHT = "M6 40C26 22 52 18 86 30M86 30L72 20M86 30L74 42"

/* ---- a project's thumbnail: its real cover if it has one ------------------ */

export function Thumb({ p, w, h, className }: { p: { cover?: string; tint?: string; title: string; art: ArtPreset | ArtRecipe; seed: number }; w: number; h: number; className?: string }) {
  if (p.cover)
    return (
      <span className="absolute inset-0" style={{ background: p.tint }}>
        <img src={p.cover} alt="" aria-hidden="true" loading="lazy" className={cn("absolute inset-0 h-full w-full object-cover", className)} />
      </span>
    )
  return <ArtCover art={p.art} seed={p.seed} w={w} h={h} className={className} />
}
