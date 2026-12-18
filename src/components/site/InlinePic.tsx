import { AnimatePresence, motion } from "framer-motion"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * A picture set inside a line of text, the height of a capital letter, the
 * way you might tuck a photo into a sentence in a notebook. It never changes
 * size, so the words around it never move.
 */
export function InlinePic({ src, tint, className }: { src?: string; tint?: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative mx-[0.18em] inline-block h-[0.78em] w-[1.5em] translate-y-[0.06em] overflow-hidden rounded-full align-baseline", className)} style={{ background: tint ?? "#e2e2de" }}>
      {src ? <img src={src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : null}
    </span>
  )
}

/**
 * The full pictures, risen out of the pills, waiting off to the side of the
 * words so they never cover what you are reading. Several fan out like
 * prints held in one hand.
 */
export function Peek({ pics, open, className }: { pics: { src?: string; tint?: string; key: string }[]; open: boolean; className?: string }) {
  const n = pics.length
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute z-30 hidden aspect-[16/11] md:block", className)}>
      <AnimatePresence>
        {open
          ? pics.map((p, k) => {
              const off = k - (n - 1) / 2
              return (
                <motion.span
                  key={p.key}
                  className="absolute left-0 top-0 block w-full"
                  initial={{ opacity: 0, scale: 0.6, y: 18, rotate: 0 }}
                  animate={{ opacity: 1, scale: 1, y: 0, x: `${off * 34}%`, rotate: n > 1 ? off * 8 : -3 }}
                  exit={{ opacity: 0, scale: 0.7, y: 12, rotate: 0, transition: { duration: 0.25 } }}
                  transition={{ type: "spring", stiffness: 220, damping: 24, delay: k * 0.04 }}
                  style={{ zIndex: 10 - Math.abs(off) }}
                >
                  <span className="block aspect-[16/11] overflow-hidden rounded-[14px] shadow-[0_24px_50px_-18px_rgba(0,0,0,.45)] ring-4 ring-white" style={{ background: p.tint ?? "#e2e2de" }}>
                    {p.src ? <img loading="lazy" decoding="async" src={p.src} alt="" className="h-full w-full object-cover" /> : null}
                  </span>
                </motion.span>
              )
            })
          : null}
      </AnimatePresence>
    </span>
  )
}

/** Splits a sentence near its middle (after a comma if there is one) and puts something there. */
export function withMiddle(text: string, middle: ReactNode) {
  const words = text.split(" ")
  let at = words.findIndex((w, i) => i > 1 && i < words.length - 2 && w.endsWith(","))
  if (at < 0) at = Math.ceil(words.length / 2) - 1
  return (
    <>
      {words.slice(0, at + 1).join(" ")}
      {middle}
      {words.slice(at + 1).join(" ")}
    </>
  )
}
