import { motion } from "framer-motion"
import { ArtCover } from "./bits"
import type { Project } from "@/data/projects"
import { cn } from "@/lib/utils"
import { ACCENT } from "@/theme"

/**
 * Each project is drawn as the object it really is — a game world, a set of
 * devices, a reel, a film strip, a screen — not as the same card five times.
 * Swap the generated art for real screenshots later (see README).
 */
export function ProjectVisual({ p, className }: { p: Project; className?: string }) {
  switch (p.shape) {
    case "landscape":
      return <Landscape p={p} className={className} />
    case "devices":
      return <Devices p={p} className={className} />
    case "reel":
      return <Reel p={p} className={className} />
    case "film":
      return <Film p={p} className={className} />
    case "screen":
      return <Screen p={p} className={className} />
    case "image":
      return <Cover p={p} className={className} />
    default:
      return <Sheet p={p} className={className} />
  }
}

const hoverLift = "transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.03]"

function Landscape({ p, className }: { p: Project; className?: string }) {
  return (
    <div className={cn("group relative aspect-[16/10] w-full overflow-hidden rounded-[1.4rem] bg-night ring-1 ring-white/10", className)}>
      <div className={cn("absolute inset-0", hoverLift)}>
        <ArtCover art={p.art} seed={p.seed} w={720} h={450} />
      </div>
      {/* a whisper of game UI */}
      <div className="label absolute left-[4%] top-[5%] flex items-center gap-2 text-[9px] text-paper/85 md:text-[10px]">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Biome 03 · Savanna
      </div>
      <div className="absolute right-[4%] top-[5%] grid h-[14%] w-auto aspect-square place-items-center rounded-full border border-paper/50 text-[9px] text-paper/80">
        N
      </div>
      <div className="absolute bottom-[6%] left-[4%] flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-[10px] font-[600] text-paper md:text-[12px]">
        Become <span className="rounded-full bg-accent px-2 py-0.5 text-accent-ink">Cheetah</span> ▸
      </div>
    </div>
  )
}

function Phone({ p, seed, className, label }: { p: Project; seed: number; className?: string; label: string }) {
  return (
    <div className={cn("absolute", className)}>
      <div className="relative aspect-[9/19] w-full overflow-hidden rounded-[18%/8.5%] border-[clamp(3px,0.4vw,6px)] border-[#2a2d22] bg-night shadow-[0_30px_50px_-20px_rgba(0,0,0,.6)]">
        <ArtCover art={p.art} seed={seed} w={180} h={380} />
        <div className="absolute left-1/2 top-[2.5%] h-[3%] w-[34%] -translate-x-1/2 rounded-full bg-night" />
        <div className="absolute inset-x-[9%] top-[14%] space-y-[6%]">
          <div className="h-[7px] w-[55%] rounded-full bg-night/70" />
          <div className="h-[5px] w-[80%] rounded-full bg-night/35" />
        </div>
        <div className="absolute inset-x-[7%] bottom-[7%] rounded-[12px] bg-paper/90 p-[8%]">
          <div className="h-[5px] w-[60%] rounded-full bg-ink/60" />
          <div className="mt-[8%] h-[4px] w-[85%] rounded-full bg-ink/25" />
          <div className="mt-[10%] h-[14px] w-full rounded-full bg-ink" />
        </div>
      </div>
      <p className="label mt-2 text-center text-[9px] text-paper/60">{label}</p>
    </div>
  )
}

function Devices({ p, className }: { p: Project; className?: string }) {
  return (
    <div className={cn("group relative aspect-[4/3] w-full", className)}>
      {/* the supervisor's desktop */}
      <div className={cn("absolute right-0 top-[4%] w-[66%]", hoverLift)}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] border-[clamp(4px,0.5vw,8px)] border-[#2a2d22] bg-night">
          <ArtCover art={p.art} seed={p.seed + 9} w={480} h={300} className="opacity-60" />
          <div className="absolute inset-0 flex gap-[3%] p-[4%]">
            <div className="w-[22%] space-y-[10%] rounded-md bg-paper/80 p-[4%]">
              {[70, 50, 60, 40].map((x, i) => (
                <div key={i} className="h-[5px] rounded-full bg-ink/40" style={{ width: `${x}%` }} />
              ))}
            </div>
            <div className="flex flex-1 flex-col gap-[4%]">
              <div className="flex h-[30%] gap-[4%]">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex-1 rounded-md bg-paper/85 p-[4%]">
                    <div className="h-[5px] w-1/2 rounded-full bg-ink/40" />
                    <div className="mt-[10%] text-[clamp(8px,1vw,16px)] font-[700] text-ink">{[42, 17, 96][i]}</div>
                  </div>
                ))}
              </div>
              <div className="flex flex-1 items-end gap-[3%] rounded-md bg-paper/85 p-[4%]">
                {[40, 70, 55, 85, 60, 95, 75].map((x, i) => (
                  <div key={i} className="flex-1 rounded-sm" style={{ height: `${x}%`, background: i === 5 ? ACCENT : "#111110" }} />
                ))}
              </div>
            </div>
          </div>
        </div>
        <p className="label mt-2 text-right text-[9px] text-paper/60">Supervisor</p>
      </div>
      <Phone p={p} seed={p.seed} label="Student" className="left-[2%] top-[22%] w-[24%] -rotate-[8deg] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:-rotate-[12deg] group-hover:-translate-y-2" />
      <Phone p={p} seed={p.seed + 4} label="Technician · हिन्दी" className="left-[25%] top-[30%] w-[24%] rotate-[5deg] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:rotate-[9deg] group-hover:translate-y-1" />
    </div>
  )
}

function Reel({ p, className }: { p: Project; className?: string }) {
  return (
    <div className={cn("group relative w-full", className)}>
      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[1.6rem] bg-night ring-1 ring-white/10">
        <div className={cn("absolute inset-0", hoverLift)}>
          <ArtCover art={p.art} seed={p.seed} w={300} h={533} />
        </div>
        <div className="absolute inset-x-[5%] top-[3%] flex gap-1">
          {[1, 1, 0.4, 0].map((f, i) => (
            <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-paper/30">
              <span className="block h-full bg-paper" style={{ width: `${f * 100}%` }} />
            </span>
          ))}
        </div>
        {/* Hinglish captions, word by word, the way ReelEngine makes them */}
        <div className="absolute inset-x-0 bottom-[22%] flex flex-wrap justify-center gap-1 px-[8%] text-[clamp(11px,1.15vw,18px)] font-[800] uppercase tracking-[-0.02em]">
          {["bas", "ek", "line", "se", "shuru", "hua"].map((w, i) => (
            <span key={i} className={cn("rounded-md px-1.5 py-0.5", i === 2 ? "bg-accent text-accent-ink" : "text-paper")}>
              {w}
            </span>
          ))}
        </div>
      </div>
      {/* a timeline underneath */}
      <div className="mt-3 flex h-6 gap-1 rounded-md bg-night-2 p-1">
        {[18, 9, 26, 12, 20, 15].map((x, i) => (
          <span
            key={i}
            className="rounded-[3px]"
            style={{ flexGrow: x, background: ["#e0457b", ACCENT, "#6d2f6b", "#ff9a6b", ACCENT, "#e0457b"][i], opacity: 0.85 }}
          />
        ))}
      </div>
    </div>
  )
}

function Film({ p, className }: { p: Project; className?: string }) {
  return (
    <div className={cn("group relative w-full bg-[#0d0e09] px-[1.5%] py-[clamp(14px,1.6vw,24px)]", className)}>
      <div className="sprockets absolute inset-x-0 top-[clamp(4px,0.45vw,7px)] h-[clamp(5px,0.55vw,9px)]" />
      <div className="sprockets absolute inset-x-0 bottom-[clamp(4px,0.45vw,7px)] h-[clamp(5px,0.55vw,9px)]" />
      <div className="flex gap-[1.5%]">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="relative aspect-[4/3] flex-1 overflow-hidden rounded-[4px]"
            whileHover={{ scale: 1.04 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            <ArtCover art={p.art} seed={p.seed + i * 13} w={280} h={210} />
            <span className="label absolute bottom-1.5 left-2 text-[8px] text-paper/70">{String(i * 24 + 12).padStart(3, "0")}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function Screen({ p, className }: { p: Project; className?: string }) {
  return (
    <div className={cn("group relative w-full", className)}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.2rem] border-[clamp(6px,0.8vw,12px)] border-[#25281d] bg-night">
        <div className={cn("absolute inset-0", hoverLift)}>
          <ArtCover art={p.art} seed={p.seed} w={640} h={400} />
        </div>
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid h-[22%] aspect-square place-items-center rounded-full bg-accent text-accent-ink shadow-[0_10px_40px_rgba(0,0,0,.35)] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="ml-[8%] h-[38%] w-[38%]" fill="currentColor" aria-hidden="true">
              <path d="M7 4.5v15l13-7.5z" />
            </svg>
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-[4%] pb-[3%] pt-[8%]">
          <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-paper/30">
            <span className="block h-full w-[38%] bg-accent" />
          </span>
          <span className="label text-[9px] text-paper/80">New every week</span>
        </div>
      </div>
      <div className="mx-auto h-[clamp(10px,1.2vw,18px)] w-[14%] bg-[#25281d]" />
      <div className="mx-auto h-[5px] w-[30%] rounded-full bg-[#25281d]" />
    </div>
  )
}

function Sheet({ p, className }: { p: Project; className?: string }) {
  return (
    <div className={cn("group relative aspect-[4/3] w-full overflow-hidden rounded-[1.2rem] bg-[#fbfaf5] p-[5%]", className)}>
      <div className="relative h-full overflow-hidden rounded-[0.8rem]">
        <div className={cn("absolute inset-0", hoverLift)}>
          <ArtCover art={p.art} seed={p.seed} w={480} h={360} />
        </div>
      </div>
    </div>
  )
}

/** A real picture of the work, on the project's own colour. */
function Cover({ p, className }: { p: Project; className?: string }) {
  return (
    <div className={cn("group relative aspect-[16/11] w-full overflow-hidden rounded-[1.4rem]", className)} style={{ background: p.tint ?? "#e8e8e4" }}>
      {p.cover ? (
        <img src={p.cover} alt={p.title} className={cn("absolute inset-0 h-full w-full object-cover", hoverLift)} loading="lazy" decoding="async" />
      ) : (
        <ArtCover art={p.art} seed={p.seed} w={640} h={440} />
      )}
    </div>
  )
}
