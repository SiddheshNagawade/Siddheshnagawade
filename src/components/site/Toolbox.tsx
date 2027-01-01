import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import {
  siArduino,
  siAutodesk,
  siBlender,
  siDavinciresolve,
  siFigma,
  siFramer,
  siGithub,
  siGodotengine,
  siMiro,
  siSupabase,
  siVercel,
} from "simple-icons"
import { EXPO } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * The toolbox as six small piles, one per kind of work. Each pile shows its
 * tools as a stack of marks; point at it (or tap it) and the pile opens into
 * a card listing every tool by name. The card floats over the page, so
 * nothing around it moves.
 */

type Mark =
  | { kind: "logo"; path: string; hex: string }
  | { kind: "mono"; text: string; fg: string; bg: string; round?: boolean }
  | { kind: "photo"; src: string }

type Tool = { name: string; mark: Mark }

const logo = (i: { path: string; hex: string }): Mark => ({ kind: "logo", path: i.path, hex: `#${i.hex}` })
const mono = (text: string, fg: string, bg: string, round = false): Mark => ({ kind: "mono", text, fg, bg, round })
const photo = (src: string): Mark => ({ kind: "photo", src })

const GROUPS: { verb: string; line: string; tools: Tool[] }[] = [
  {
    verb: "Model & simulate",
    line: "CAD, simulation and renders",
    tools: [
      { name: "Autodesk Fusion", mark: logo(siAutodesk) },
      { name: "SolidWorks", mark: mono("SW", "#ffffff", "#DA291C") },
      { name: "Blender", mark: logo(siBlender) },
      { name: "KeyShot", mark: mono("K", "#ffffff", "#1C1C1C", true) },
      { name: "FEA & shape optimisation", mark: mono("FEA", "#111110", "#E9F7B6") },
    ],
  },
  {
    verb: "Make by hand",
    line: "Models you can hold",
    tools: [
      { name: "3D printing", mark: photo("/projects/umbrella/photos/umbrella-p40-95.webp") },
      { name: "Laser cutting", mark: photo("/projects/flexi-rack/photos/flexi-rack-p08-15.webp") },
      { name: "Foam, plaster & papier mâché", mark: photo("/projects/bastet-lamp/build/01-carve.webp") },
      { name: "Woodwork", mark: photo("/projects/flexi-rack/photos/flexi-rack-p10-19.webp") },
      { name: "Arduino & simple circuits", mark: logo(siArduino) },
    ],
  },
  {
    verb: "Design screens",
    line: "Apps, sites and print",
    tools: [
      { name: "Figma", mark: logo(siFigma) },
      { name: "Framer", mark: logo(siFramer) },
      { name: "Illustrator", mark: mono("Ai", "#FF9A00", "#330000") },
      { name: "Photoshop", mark: mono("Ps", "#31A8FF", "#001E36") },
      { name: "Canva", mark: mono("C", "#ffffff", "linear-gradient(135deg,#00C4CC,#7D2AE8)", true) },
    ],
  },
  {
    verb: "Motion & film",
    line: "Animation, edits, explainers",
    tools: [
      { name: "After Effects", mark: mono("Ae", "#9999FF", "#00005B") },
      { name: "Premiere Pro", mark: mono("Pr", "#EA77FF", "#00005B") },
      { name: "DaVinci Resolve", mark: logo(siDavinciresolve) },
      { name: "Blender", mark: logo(siBlender) },
    ],
  },
  {
    verb: "Build & launch",
    line: "Working apps and games",
    tools: [
      { name: "Godot, for games", mark: logo(siGodotengine) },
      { name: "Supabase, for data and logins", mark: logo(siSupabase) },
      { name: "Vercel, to put sites live", mark: logo(siVercel) },
      { name: "GitHub", mark: logo(siGithub) },
    ],
  },
  {
    verb: "Research & test",
    line: "Asking, watching, measuring",
    tools: [
      { name: "Interviews & surveys", mark: photo("/projects/umbrella/photos/umbrella-p07-16.webp") },
      { name: "Eye tracking, Tobii Pro Lab", mark: photo("/projects/eye-tracking/photos/eye-tracking-p01-03.webp") },
      { name: "Miro", mark: logo(siMiro) },
    ],
  },
]

function Tile({ m, size = "md" }: { m: Mark; size?: "sm" | "md" }) {
  const box = cn(
    "relative grid shrink-0 place-items-center overflow-hidden",
    size === "sm" ? "h-10 w-10 rounded-[12px] ring-2 ring-white md:h-11 md:w-11" : "h-11 w-11 rounded-[12px]",
  )
  if (m.kind === "photo")
    return (
      <span className={box}>
        <img src={m.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      </span>
    )
  if (m.kind === "mono")
    return (
      <span className={cn(box, m.round && "!rounded-full")} style={{ background: m.bg }}>
        <span className="text-[15px] font-[800] tracking-[-0.03em]" style={{ color: m.fg }}>
          {m.text}
        </span>
      </span>
    )
  const dark = m.hex === "#000000" || m.hex === "#050038" || m.hex === "#233A51"
  return (
    <span className={cn(box, "bg-white")}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill={dark ? "#111110" : m.hex} aria-hidden="true">
        <path d={m.path} />
      </svg>
    </span>
  )
}

export function Toolbox() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section id="tools" aria-labelledby="tools-h" className="relative z-[6] bg-paper px-4 pb-[10vh] md:px-[3vw]" onPointerLeave={() => setOpen(null)}>
      <div className="flex flex-col gap-2 border-t border-ink/15 pt-6 md:flex-row md:items-baseline md:justify-between">
        <h2 id="tools-h" className="text-[9vw] font-[740] leading-none tracking-[-0.05em] md:text-[4vw]">
          My <span className="f-wide font-[300]">toolbox</span>
        </h2>
        <p className="max-w-[44ch] text-[16px] text-ink/65 md:text-right md:text-[17px]"><span className="md:hidden">Tap a pile to open it.</span><span className="hidden md:inline">Point at a pile to open it.</span></p>
      </div>

      <ul className="mt-[5vh] grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-[1.2vw] xl:grid-cols-6">
        {GROUPS.map((g, gi) => {
          const on = open === gi
          return (
            <motion.li
              key={g.verb}
              className="relative"
              style={{ zIndex: on ? 30 : 1 }}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: EXPO, delay: gi * 0.05 }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(gi)}
            >
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : gi)}
                className="block h-full w-full rounded-[1.2rem] bg-white p-4 text-left ring-1 ring-ink/10 md:p-5"
              >
                <span className="isolate flex -space-x-3">
                  {g.tools.slice(0, 4).map((t, k) => (
                    <span key={t.name} style={{ zIndex: 5 - k, transform: `rotate(${(k - 1.5) * 4}deg)` }}>
                      <Tile m={t.mark} size="sm" />
                    </span>
                  ))}
                  {g.tools.length > 4 ? (
                    <span className="label grid h-10 w-10 place-items-center rounded-[12px] bg-paper ring-2 ring-white md:h-11 md:w-11">+{g.tools.length - 4}</span>
                  ) : null}
                </span>
                <span className="mt-4 block text-[18px] font-[700] leading-tight tracking-[-0.03em] md:text-[20px]">{g.verb}</span>
                <span className="mt-1 block text-[14px] leading-snug text-ink/60">{g.line}</span>
              </button>

              {/* the open pile floats over the page, so nothing moves */}
              <AnimatePresence>
                {on ? (
                  <motion.div
                    className="absolute left-0 top-0 z-10 w-full min-w-[15rem] rounded-[1.2rem] bg-ink p-4 text-paper shadow-[0_30px_60px_-24px_rgba(0,0,0,.55)] md:p-5"
                    initial={{ opacity: 0, scale: 0.94, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 4, transition: { duration: 0.18 } }}
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    style={{ transformOrigin: "top left" }}
                    onClick={() => setOpen(null)}
                  >
                    <p className="text-[18px] font-[700] tracking-[-0.03em] md:text-[20px]">{g.verb}</p>
                    <ul className="mt-3 space-y-2.5">
                      {g.tools.map((t, k) => (
                        <motion.li
                          key={t.name}
                          className="flex items-center gap-3"
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4, ease: EXPO, delay: 0.04 + k * 0.035 }}
                        >
                          <Tile m={t.mark} />
                          <span className="text-[15px] font-[560] leading-tight">{t.name}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.li>
          )
        })}
      </ul>
    </section>
  )
}
