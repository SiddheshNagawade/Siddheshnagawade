import { useEffect, useState } from "react"
import { ACCENT, P } from "@/theme"

/**
 * The line's texture: chunky, mottled grain, like a risograph print.
 * Made once in the browser (no image to download) and shared by
 * everything that draws with it: the line (an SVG pattern), the cursor
 * trail (a canvas pattern) and a few big words (a CSS background).
 */

/** The grain repeats every TILE pixels; each speck of ink is CELL pixels. */
export const TILE = 360
const CELL = 3

export type Grain = { canvas: HTMLCanvasElement; scale: number; url: string }

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** A repeatable random number for a grid position. */
function hash(x: number, y: number, s: number) {
  let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(s + 1, 0x9e3779b1)
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Soft noise that wraps around, so the tile repeats without a seam. */
function wrapNoise(x: number, y: number, period: number, seed: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  const m = (n: number) => ((n % period) + period) % period
  const a = hash(m(xi), m(yi), seed)
  const b = hash(m(xi + 1), m(yi), seed)
  const c = hash(m(xi), m(yi + 1), seed)
  const d = hash(m(xi + 1), m(yi + 1), seed)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

let job: Promise<Grain> | null = null
let made: Grain | null = null

export function makeGrain(): Promise<Grain> {
  if (job) return job
  job = new Promise<Grain>((resolve) => {
    const scale = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)))
    const n = TILE / CELL

    // 1. one value per speck: big soft patches, smaller mottling, plain noise
    const cells = new Float32Array(n * n)
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const big = wrapNoise((i / n) * 3, (j / n) * 3, 3, 11)
        const mid = wrapNoise((i / n) * 9, (j / n) * 9, 9, 23)
        const small = wrapNoise((i / n) * 30, (j / n) * 30, 30, 37)
        const r = hash(i, j, 51)
        let v = big * 0.4 + mid * 0.26 + small * 0.14 + r * 0.2
        v = Math.min(1, Math.max(0, (v - 0.5) * 2.2 + 0.54))
        // a few flat levels, the way ink sits on paper
        cells[j * n + i] = Math.round(v * 6) / 6
      }
    }

    // 2. the colours, from dark to light ink
    const stops = P.grain.map(hex)
    const lut = new Uint8ClampedArray(256 * 3)
    for (let k = 0; k < 256; k++) {
      const t = (k / 255) * (stops.length - 1)
      const i = Math.min(stops.length - 2, Math.floor(t))
      const f = t - i
      for (let c = 0; c < 3; c++) lut[k * 3 + c] = stops[i][c] + (stops[i + 1][c] - stops[i][c]) * f
    }

    // 3. paint the specks, with single-pixel flecks on top
    const size = TILE * scale
    const canvas = document.createElement("canvas")
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext("2d")!
    const img = ctx.createImageData(size, size)
    const data = img.data
    const block = CELL * scale
    for (let y = 0; y < size; y++) {
      const row = Math.floor(y / block) * n
      const py = Math.floor(y / scale)
      for (let x = 0; x < size; x++) {
        let v = cells[row + Math.floor(x / block)]
        const s = hash(Math.floor(x / scale), py, 77)
        if (s < 0.06) v -= 0.3
        else if (s > 0.95) v += 0.32
        const k = Math.max(0, Math.min(255, Math.round(v * 255))) * 3
        const o = (y * size + x) * 4
        data[o] = lut[k]
        data[o + 1] = lut[k + 1]
        data[o + 2] = lut[k + 2]
        data[o + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)

    canvas.toBlob((blob) => {
      const url = blob ? URL.createObjectURL(blob) : canvas.toDataURL()
      document.documentElement.style.setProperty("--grain", `url("${url}")`)
      made = { canvas, scale, url }
      resolve(made)
    })
  })
  return job
}

export function useGrain() {
  const [g, setG] = useState<Grain | null>(made)
  useEffect(() => {
    if (g) return
    let live = true
    makeGrain().then((x) => live && setG(x))
    return () => {
      live = false
    }
  }, [g])
  return g
}

/** What SVG strokes and fills use to draw with the grain. */
export const GRAIN = "url(#grain)"

/**
 * The grain as an SVG pattern, defined once for the whole page. Until the
 * texture is ready it is the flat accent colour.
 */
export function GrainDefs() {
  const g = useGrain()
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute left-0 top-0">
      <defs>
        <pattern id="grain" patternUnits="userSpaceOnUse" width={TILE} height={TILE}>
          <rect width={TILE} height={TILE} fill={ACCENT} />
          {g ? <image href={g.url} width={TILE} height={TILE} preserveAspectRatio="none" /> : null}
        </pattern>
      </defs>
    </svg>
  )
}
