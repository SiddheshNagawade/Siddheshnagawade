/**
 * The one line that runs through the whole site.
 *
 * A line is built from waypoints, smoothed into curves, and sampled. Every
 * sample gets a time: the scroll position at which the "pen" reaches it. The
 * pen sits at READ (a share of the window height), so a point at height y is
 * reached when you have scrolled to y - READ * windowHeight. Loops around
 * things are timed along their own length, so they draw smoothly instead of
 * all at once.
 */

export type Pt = [number, number]
export type Cubic = [Pt, Pt, Pt, Pt]

/** Where the pen sits on screen, as a share of the window height. */
export const READ = 0.6
export const lineWidth = (w: number) => (w < 768 ? 9 : 14)

const f = (n: number) => (Math.round(n * 10) / 10).toString()

/* ---- curves ----------------------------------------------------------- */

/** A smooth curve through every point (Catmull-Rom, as cubic Béziers). */
export function catmull(pts: Pt[]): Cubic[] {
  const out: Cubic[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    out.push([
      p1,
      [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
      p2,
    ])
  }
  return out
}

export function toPath(cubics: Cubic[]) {
  if (!cubics.length) return ""
  let d = `M${f(cubics[0][0][0])} ${f(cubics[0][0][1])}`
  for (const [, a, b, p] of cubics) d += `C${f(a[0])} ${f(a[1])} ${f(b[0])} ${f(b[1])} ${f(p[0])} ${f(p[1])}`
  return d
}

function bez(c: Cubic, t: number): Pt {
  const u = 1 - t
  const a = u * u * u
  const b = 3 * u * u * t
  const d = 3 * u * t * t
  const e = t * t * t
  return [a * c[0][0] + b * c[1][0] + d * c[2][0] + e * c[3][0], a * c[0][1] + b * c[1][1] + d * c[2][1] + e * c[3][1]]
}

/**
 * Points on a hand-drawn loop around a centre. Starts at angle `from`
 * (radians, 0 = right, y points down) and turns `sweep` radians; the radius
 * breathes a little so it never looks like a compass circle.
 */
export function loop(cx: number, cy: number, rx: number, ry: number, from: number, sweep: number, n = 12, wobble = 0.07): Pt[] {
  const pts: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const k = i / n
    const a = from + sweep * k
    const w = 1 + wobble * Math.sin(k * Math.PI * 2.3 + 0.7) + wobble * 0.6 * k
    pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w])
  }
  return pts
}

/* ---- timing ------------------------------------------------------------- */

export type Sample = { l: number; t: number; x: number; y: number }

/** How a stretch of line is timed: by height, or spread evenly over [t0, t1]. */
export type Timing = { kind: "y"; read: number } | { kind: "span"; t0: number; t1: number } | { kind: "fn"; at: (x: number, y: number, k: number) => number }

export class Track {
  d = ""
  samples: Sample[] = []
  length = 0

  /** Add a stretch of curves, all timed the same way. */
  add(cubics: Cubic[], timing: Timing) {
    if (!cubics.length) return this
    const local: { x: number; y: number; l: number }[] = []
    let len = 0
    let prev = cubics[0][0]
    if (!this.samples.length) local.push({ x: prev[0], y: prev[1], l: 0 })
    for (const c of cubics) {
      const chord = Math.hypot(c[3][0] - c[0][0], c[3][1] - c[0][1]) + Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) + Math.hypot(c[3][0] - c[2][0], c[3][1] - c[2][1])
      const n = Math.max(6, Math.min(80, Math.ceil(chord / 8)))
      for (let i = 1; i <= n; i++) {
        const p = bez(c, i / n)
        len += Math.hypot(p[0] - prev[0], p[1] - prev[1])
        local.push({ x: p[0], y: p[1], l: len })
        prev = p
      }
    }
    for (const s of local) {
      const k = len ? s.l / len : 1
      const t =
        timing.kind === "y" ? s.y - timing.read : timing.kind === "span" ? timing.t0 + (timing.t1 - timing.t0) * k : timing.at(s.x, s.y, k)
      this.samples.push({ x: s.x, y: s.y, l: this.length + s.l, t })
    }
    this.length += len
    const body = toPath(cubics)
    this.d += this.d ? body.replace(/^M[^C]*/, "") : body
    return this
  }

  /** Times only ever move forward. Call once, after the last add. */
  finish(endBy?: number, squeezeFrom?: number) {
    let m = -Infinity
    for (const s of this.samples) {
      m = Math.max(m, s.t)
      s.t = m
    }
    // the page may end before the pen gets there: squeeze the tail to fit
    if (endBy !== undefined && m > endBy) {
      const from = squeezeFrom !== undefined ? Math.min(squeezeFrom, endBy - 1) : this.samples[0].t
      for (const s of this.samples) if (s.t > from) s.t = from + ((s.t - from) * (endBy - from)) / (m - from)
    }
    return this
  }

  /** Length drawn once the page is scrolled to `T`. */
  at(T: number) {
    const s = this.samples
    if (!s.length || T < s[0].t) return 0
    if (T >= s[s.length - 1].t) return this.length
    let lo = 0
    let hi = s.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (s[mid].t <= T) lo = mid
      else hi = mid
    }
    const a = s[lo]
    const b = s[hi]
    return b.t > a.t ? a.l + ((b.l - a.l) * (T - a.t)) / (b.t - a.t) : a.l
  }

  get start(): Pt {
    return this.samples.length ? [this.samples[0].x, this.samples[0].y] : [0, 0]
  }
  get end(): Pt {
    const s = this.samples[this.samples.length - 1]
    return s ? [s.x, s.y] : [0, 0]
  }
  get endTime() {
    return this.samples.length ? this.samples[this.samples.length - 1].t : 0
  }
}

/**
 * A smooth line through `pts` where some points say when the pen gets
 * there (`times`, in pixels of scrolling). The rest are spread evenly by
 * distance between them. The first and last point must have a time.
 */
export function addTimed(track: Track, pts: Pt[], times: (number | null)[]) {
  const T = times.slice()
  const cum = [0]
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  let a = 0
  for (let b = 1; b < pts.length; b++) {
    if (T[b] === null) continue
    for (let k = a + 1; k < b; k++) T[k] = T[a]! + ((T[b]! - T[a]!) * (cum[k] - cum[a])) / (cum[b] - cum[a] || 1)
    a = b
  }
  catmull(pts).forEach((c, j) => track.add([c], { kind: "span", t0: T[j]!, t1: T[j + 1]! }))
  return track
}

/** Measure an element against an ancestor, ignoring transforms still animating on the way. */
export function box(el: Element | null, root: HTMLElement) {
  if (!(el instanceof HTMLElement)) return null
  let x = 0
  let y = 0
  let e: HTMLElement | null = el
  while (e && e !== root) {
    x += e.offsetLeft
    y += e.offsetTop
    e = e.offsetParent as HTMLElement | null
  }
  if (e !== root) return null
  const w = el.offsetWidth
  const h = el.offsetHeight
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, r: x + w, b: y + h }
}

/* ---- the signature ------------------------------------------------------- */

/** The pen's path for "Siddhesh", written upright; the slant is added below. */
const SIG_RAW: Pt[] = [
  // S: a lead-in rising from the bottom left, a curl at the top
  [18, 206], [40, 166], [66, 118], [94, 74], [120, 46], [138, 40], [136, 54],
  // the top of the S sweeping left, then the spine and the lower bowl
  [116, 44], [92, 44], [76, 60], [82, 84], [104, 100], [126, 118], [134, 146], [122, 172], [96, 182], [70, 176], [60, 162],
  // the tail loops under and swings into the i
  [70, 186], [104, 196], [140, 186], [160, 170],
  // i
  [170, 142], [176, 166], [186, 172],
  // d
  [204, 152], [212, 141], [200, 137], [189, 148], [192, 166], [206, 172], [218, 156], [226, 110], [232, 72], [236, 64], [231, 82], [227, 130], [226, 166], [236, 172],
  // d
  [252, 152], [260, 141], [248, 137], [237, 148], [240, 166], [254, 172], [266, 156], [274, 110], [280, 72], [284, 64], [279, 82], [275, 130], [274, 166], [284, 171],
  // h
  [296, 150], [306, 104], [314, 72], [312, 64], [304, 80], [300, 124], [298, 172], [304, 152], [316, 139], [328, 146], [330, 168], [340, 172],
  // e
  [352, 160], [362, 146], [356, 138], [345, 148], [348, 167], [364, 172],
  // s
  [374, 160], [382, 141], [390, 158], [384, 171], [370, 168], [388, 172],
  // h
  [400, 150], [410, 104], [418, 72], [416, 64], [408, 80], [404, 124], [402, 172], [408, 152], [420, 139], [432, 146], [434, 168],
  // one fast stroke back under the whole name
  [442, 184], [444, 199], [426, 210], [380, 217], [300, 219], [200, 215], [120, 214], [64, 220], [38, 230],
]
const SIG_SLANT = 0.32
const SIG_I_DOT: Pt = [182, 122]

const slant = ([x, y]: Pt): Pt => [x + (172 - y) * SIG_SLANT, y]
const slanted = SIG_RAW.map(slant)
const PAD = 12
const minX = Math.min(...slanted.map((p) => p[0])) - PAD
const minY = Math.min(...slanted.map((p) => p[1])) - PAD
const maxX = Math.max(...slanted.map((p) => p[0])) + PAD
const maxY = Math.max(...slanted.map((p) => p[1])) + PAD

/** The signature's points, in a box SIG.w by SIG.h. */
export const SIG = {
  w: Math.round(maxX - minX),
  h: Math.round(maxY - minY),
  points: slanted.map(([x, y]) => [x - minX, y - minY] as Pt),
  dot: (([x, y]) => [x - minX, y - minY] as Pt)(slant(SIG_I_DOT)),
}
export const SIG_D = toPath(catmull(SIG.points))

/** The signature placed into a box on the page. */
export function signatureIn(x: number, y: number, w: number) {
  const s = w / SIG.w
  return { points: SIG.points.map(([px, py]) => [x + px * s, y + py * s] as Pt), dot: [x + SIG.dot[0] * s, y + SIG.dot[1] * s] as Pt, scale: s }
}
