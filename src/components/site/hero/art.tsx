import { GRAIN } from "@/lib/grain"

/**
 * The things that burst out of the full stop: the tools and toys of the
 * work (a stylus, swatches, a controller, a clapper, tape...). Drawn flat,
 * like a two-ink risograph print: ink, paper greys and the line's grain,
 * with speckled shading instead of gradients, so they sit with the line.
 */

const INK = "#111110"
const INK2 = "#2b2b28"
const GREY = "#9a9a93"
const LIGHT = "#e2e2dc"
const WHITE = "#fbfbf8"
const G = GRAIN
const SHADE = "url(#hb-shade)"
const HI = "url(#hb-hi)"

/** A repeatable random sequence, so the specks are the same every visit. */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function specks(seed: number, n: number, size: number, r: [number, number]) {
  const rand = rng(seed)
  return Array.from({ length: n }, () => ({ x: rand() * size, y: rand() * size, r: r[0] + rand() * (r[1] - r[0]) }))
}
const DARK = specks(7, 70, 16, [0.35, 0.8])
const LITE = specks(19, 46, 16, [0.3, 0.7])

/** The speckle patterns, defined once on the page. */
export function BurstDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute left-0 top-0">
      <defs>
        <pattern id="hb-shade" patternUnits="userSpaceOnUse" width="16" height="16">
          {DARK.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={INK} fillOpacity={0.55} />
          ))}
        </pattern>
        <pattern id="hb-hi" patternUnits="userSpaceOnUse" width="16" height="16">
          {LITE.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={WHITE} fillOpacity={0.6} />
          ))}
        </pattern>
      </defs>
    </svg>
  )
}

const S = { display: "block", width: "100%", height: "auto", overflow: "visible" } as const

export function Stylus() {
  return (
    <svg viewBox="0 0 200 40" style={S}>
      <path d="M168 12 L197 19.4 Q199 20 197 20.6 L168 28 Z" fill={LIGHT} />
      <path d="M168 20 L197 20.6 Q199 20 197 19.4" fill={GREY} />
      <path d="M190 18.3 L199 20 L190 21.7 Z" fill={INK} />
      <rect x="26" y="11" width="146" height="18" rx="9" fill={INK} />
      <rect x="118" y="11" width="34" height="18" fill={INK2} />
      {[124, 130, 136, 142].map((x) => (
        <rect key={x} x={x} y="11" width="2.2" height="18" fill={INK} />
      ))}
      <rect x="84" y="8.5" width="20" height="5" rx="2.5" fill={G} />
      <rect x="6" y="11" width="28" height="18" rx="9" fill={G} />
      <rect x="6" y="20" width="166" height="9" rx="4.5" fill={SHADE} />
      <rect x="30" y="13.5" width="120" height="3.2" rx="1.6" fill={WHITE} fillOpacity={0.22} />
    </svg>
  )
}

export function Swatches() {
  const card = (rot: number, top: string, k: number) => (
    <g transform={`rotate(${rot} 24 104)`}>
      <rect x="14" y="8" width="58" height="104" rx="7" fill={WHITE} />
      <rect x="14" y="8" width="58" height="70" rx="7" fill={top} />
      <rect x="14" y="70" width="58" height="8" fill={top} />
      <rect x="22" y="86" width="30" height="3.5" rx="1.75" fill={INK} />
      <rect x="22" y="93" width="18" height="3" rx="1.5" fill={GREY} />
      <rect x="14" y="8" width="58" height="104" rx="7" fill={k ? SHADE : "none"} fillOpacity={0.5} />
    </g>
  )
  return (
    <svg viewBox="0 0 130 130" style={S}>
      {card(-24, INK2, 1)}
      {card(-8, GREY, 0)}
      {card(10, G, 0)}
      <circle cx="24" cy="104" r="5" fill={INK} />
      <circle cx="24" cy="104" r="2" fill={LIGHT} />
    </svg>
  )
}

export function Controller() {
  return (
    <svg viewBox="0 0 120 80" style={S}>
      <path d="M30 14 H90 C108 14 116 30 118 50 C120 68 110 77 99 72 C91 68 88 58 80 56 H40 C32 58 29 68 21 72 C10 77 0 68 2 50 C4 30 12 14 30 14 Z" fill={INK} />
      <path d="M2 50 C4 30 12 14 30 14 H60 V56 H40 C32 58 29 68 21 72 C10 77 0 68 2 50 Z" fill={HI} fillOpacity={0.35} />
      <rect x="23" y="28" width="8" height="24" rx="2" fill={GREY} />
      <rect x="15" y="36" width="24" height="8" rx="2" fill={GREY} />
      <circle cx="90" cy="30" r="5.2" fill={G} />
      <circle cx="100" cy="40" r="5.2" fill={WHITE} />
      <circle cx="80" cy="40" r="5.2" fill={WHITE} />
      <circle cx="90" cy="50" r="5.2" fill={G} />
      <rect x="50" y="26" width="8" height="3.5" rx="1.75" fill={GREY} />
      <rect x="62" y="26" width="8" height="3.5" rx="1.75" fill={GREY} />
      <circle cx="46" cy="48" r="6" fill={INK2} />
      <circle cx="74" cy="48" r="6" fill={INK2} />
    </svg>
  )
}

export function Clapper() {
  const stripes = (y: number, h: number) =>
    [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${14 + i * 16} ${y + h} L${24 + i * 16} ${y} H${32 + i * 16} L${22 + i * 16} ${y + h} Z`} fill={INK} />)
  return (
    <svg viewBox="0 0 100 100" style={S}>
      <rect x="8" y="40" width="84" height="54" rx="4" fill={INK} />
      <rect x="8" y="40" width="84" height="12" fill={WHITE} />
      {stripes(40, 12)}
      <rect x="18" y="62" width="34" height="4" rx="2" fill={GREY} />
      <rect x="18" y="72" width="22" height="4" rx="2" fill={GREY} />
      <rect x="60" y="62" width="22" height="22" rx="3" fill={G} />
      <g transform="rotate(-16 10 38)">
        <rect x="8" y="26" width="84" height="12" fill={WHITE} />
        {stripes(26, 12)}
        <rect x="8" y="26" width="84" height="12" fill={SHADE} fillOpacity={0.4} />
      </g>
      <circle cx="11" cy="39" r="3.4" fill={G} />
      <rect x="8" y="52" width="84" height="42" rx="4" fill={HI} fillOpacity={0.12} />
    </svg>
  )
}

export function Tape() {
  return (
    <svg viewBox="0 0 120 100" style={S}>
      <path d="M86 70 C100 76 112 80 118 92 L104 98 C98 88 88 84 76 80 Z" fill={G} />
      <path d="M86 70 C100 76 112 80 118 92 L104 98 C98 88 88 84 76 80 Z" fill={SHADE} fillOpacity={0.5} />
      <circle cx="50" cy="50" r="44" fill={G} />
      <path d="M50 6 A44 44 0 0 1 50 94 A44 44 0 0 0 50 6 Z" fill={SHADE} />
      <path d="M80 18 A44 44 0 0 1 94 50 L50 50 Z" fill={SHADE} fillOpacity={0.6} />
      <circle cx="50" cy="50" r="24" fill={LIGHT} />
      <circle cx="50" cy="50" r="18" fill="#cfcfc8" />
      <circle cx="53" cy="53" r="15" fill={SHADE} fillOpacity={0.5} />
      <path d="M22 30 A34 34 0 0 1 40 16" stroke={WHITE} strokeOpacity={0.55} strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Sphere() {
  return (
    <svg viewBox="0 0 100 100" style={S}>
      <defs>
        <clipPath id="hb-ball">
          <circle cx="50" cy="50" r="46" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="46" fill={G} />
      <g clipPath="url(#hb-ball)">
        <circle cx="30" cy="30" r="62" fill="none" stroke={SHADE} strokeWidth="44" />
        <circle cx="30" cy="30" r="78" fill="none" stroke={INK} strokeOpacity={0.25} strokeWidth="22" />
      </g>
      <ellipse cx="34" cy="30" rx="12" ry="8" transform="rotate(-35 34 30)" fill={WHITE} fillOpacity={0.55} />
    </svg>
  )
}

export function Cursor() {
  const d = "M10 6 L10 66 L25 52 L35 74 L45 69 L35 48 L55 47 Z"
  return (
    <svg viewBox="0 0 64 80" style={S}>
      <path d={d} transform="translate(4 4)" fill={INK} fillOpacity={0.18} />
      <path d={d} fill={WHITE} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
    </svg>
  )
}

export function Pyramid() {
  return (
    <svg viewBox="0 0 100 92" style={S}>
      <path d="M50 4 L6 76 L56 88 Z" fill={G} />
      <path d="M50 4 L56 88 L94 68 Z" fill={G} />
      <path d="M50 4 L56 88 L94 68 Z" fill={SHADE} />
      <path d="M50 4 L28 40 L36 42 Z" fill={WHITE} fillOpacity={0.45} />
    </svg>
  )
}

export function Bezier() {
  return (
    <svg viewBox="0 0 150 80" style={S}>
      <path d="M10 66 C40 66 44 14 76 14 C108 14 112 62 140 62" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <line x1="76" y1="14" x2="46" y2="14" stroke={INK} strokeWidth="1.6" />
      <line x1="76" y1="14" x2="106" y2="14" stroke={INK} strokeWidth="1.6" />
      <circle cx="46" cy="14" r="5" fill={G} />
      <circle cx="106" cy="14" r="5" fill={G} />
      <rect x="70" y="8" width="12" height="12" fill={WHITE} stroke={INK} strokeWidth="2.6" />
      <rect x="4" y="60" width="12" height="12" fill={INK} />
      <rect x="134" y="56" width="12" height="12" fill={INK} />
    </svg>
  )
}

const HEART = [".XX.XX.", "XGGXGGX", "XGGGGGX", ".XGGGX.", "..XGX..", "...X..."]
export function PixelHeart() {
  return (
    <svg viewBox="0 0 7 6" style={S} shapeRendering="crispEdges">
      {HEART.flatMap((row, y) =>
        Array.from(row).map((c, x) => (c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={c === "X" ? INK : G} />)),
      )}
      <rect x="1" y="1" width="1" height="1" fill={WHITE} fillOpacity={0.7} />
    </svg>
  )
}

export function Eraser() {
  return (
    <svg viewBox="0 0 124 64" style={S}>
      <path d="M8 26 L22 10 H120 L106 26 Z" fill={WHITE} />
      <path d="M106 26 L120 10 V44 L106 60 Z" fill={LIGHT} />
      <path d="M106 26 L120 10 V44 L106 60 Z" fill={SHADE} fillOpacity={0.35} />
      <rect x="8" y="26" width="98" height="34" fill={LIGHT} />
      <path d="M40 26 L54 10 H90 L76 26 Z" fill={G} />
      <rect x="40" y="26" width="36" height="34" fill={G} />
      <rect x="40" y="26" width="36" height="34" fill={SHADE} fillOpacity={0.45} />
      <rect x="46" y="34" width="22" height="3" rx="1.5" fill={INK} />
      <rect x="46" y="41" width="14" height="3" rx="1.5" fill={INK} fillOpacity={0.6} />
      <path d="M8 26 L22 10 H30 L16 26 Z" fill={GREY} fillOpacity={0.5} />
    </svg>
  )
}

export function Play() {
  return (
    <svg viewBox="0 0 100 100" style={S}>
      <circle cx="50" cy="50" r="46" fill={INK} />
      <circle cx="50" cy="50" r="46" fill={HI} fillOpacity={0.2} />
      <circle cx="50" cy="50" r="36" fill="none" stroke={WHITE} strokeOpacity={0.18} strokeWidth="2" />
      <path d="M40 32 L70 50 L40 68 Z" fill={G} strokeLinejoin="round" />
    </svg>
  )
}

export function Spark() {
  return (
    <svg viewBox="0 0 100 100" style={S}>
      <path d="M50 2 C54 36 64 46 98 50 C64 54 54 64 50 98 C46 64 36 54 2 50 C36 46 46 36 50 2 Z" fill={INK} />
    </svg>
  )
}

export function Cube() {
  return (
    <svg viewBox="0 0 100 100" style={S}>
      <path d="M50 8 L90 28 L50 48 L10 28 Z" fill={WHITE} />
      <path d="M10 28 L50 48 V94 L10 74 Z" fill={G} />
      <path d="M50 48 L90 28 V74 L50 94 Z" fill={G} />
      <path d="M50 48 L90 28 V74 L50 94 Z" fill={SHADE} />
      <path d="M50 8 L90 28 L50 48 L10 28 Z" fill={SHADE} fillOpacity={0.18} />
    </svg>
  )
}

export function Squiggle() {
  return (
    <svg viewBox="0 0 120 40" style={S}>
      <path d="M6 28 C18 6 30 6 36 20 C42 34 54 34 60 20 C66 6 78 6 84 20 C90 34 102 34 114 12" fill="none" stroke={G} strokeWidth="9" strokeLinecap="round" />
    </svg>
  )
}

/** Small bits thrown out with the rest. */
export function BitDot() {
  return (
    <svg viewBox="0 0 10 10" style={S}>
      <circle cx="5" cy="5" r="5" fill={G} />
    </svg>
  )
}
export function BitBar() {
  return (
    <svg viewBox="0 0 24 8" style={S}>
      <rect width="24" height="8" rx="4" fill={INK} />
    </svg>
  )
}
export function BitRing() {
  return (
    <svg viewBox="0 0 20 20" style={S}>
      <circle cx="10" cy="10" r="7.5" fill="none" stroke={INK} strokeWidth="3" />
    </svg>
  )
}
