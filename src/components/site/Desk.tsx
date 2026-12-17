import { motion } from "framer-motion"
import { useRef, useState, type ReactNode } from "react"
import GlassFolder, { type FolderFile } from "@/components/ui/glass-folder-cards"
import { useGo } from "./Transition"
import { PROJECTS } from "@/data/projects"
import { useMedia } from "@/lib/motion"

type Pos = { x: number; y: number; r: number }

const FOLDERS = [
  { id: "games", label: "Games & Worlds", art: "verdant" as const, seed: 4, tone: "light" as const, place: "bottom-left" as const },
  { id: "product", label: "Product & UX", art: "glacier" as const, seed: 9, tone: "light" as const, place: "top-left" as const },
  { id: "film", label: "Motion & Film", art: "ember" as const, seed: 11, tone: "dark" as const, place: "top-right" as const },
  { id: "tools", label: "Tools I built", art: "dusk" as const, seed: 2, tone: "dark" as const, place: "bottom-left" as const },
]

/** Where everything lands, in % of the desk. Desktop, then phone. */
const LAYOUT: Record<string, { d: Pos; m: Pos }> = {
  games: { d: { x: 5, y: 24, r: -4 }, m: { x: 3, y: 9, r: -3 } },
  product: { d: { x: 35, y: 9, r: 3 }, m: { x: 16, y: 27, r: 3 } },
  film: { d: { x: 66, y: 27, r: -2 }, m: { x: 2, y: 50, r: -2 } },
  tools: { d: { x: 22, y: 57, r: 5 }, m: { x: 14, y: 70, r: 4 } },
  noteB: { d: { x: 62, y: 66, r: 5 }, m: { x: 40, y: 88, r: 5 } },
}

function Draggable({
  id,
  pos,
  z,
  onLift,
  bounds,
  children,
}: {
  id: string
  pos: Pos
  z: number
  onLift: (id: string) => void
  bounds: React.RefObject<HTMLDivElement | null>
  children: ReactNode
}) {
  const dragged = useRef(false)
  return (
    <motion.div
      drag
      dragConstraints={bounds}
      dragElastic={0.18}
      dragMomentum
      onPointerDown={() => onLift(id)}
      onDragStart={() => {
        dragged.current = true
      }}
      onDragEnd={() => {
        window.setTimeout(() => (dragged.current = false), 60)
      }}
      onClickCapture={(e) => {
        // a drag that ends over the folder should not also open it
        if (dragged.current) {
          e.stopPropagation()
          e.preventDefault()
        }
      }}
      whileDrag={{ scale: 1.04, rotate: 0, filter: "drop-shadow(0 30px 30px rgba(20,21,15,.25))" }}
      initial={{ opacity: 0, y: 60, rotate: pos.r * 3 }}
      whileInView={{ opacity: 1, y: 0, rotate: pos.r }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: "spring", stiffness: 80, damping: 16 }}
      className="absolute touch-none"
      style={{ left: `${pos.x}%`, top: `${pos.y}%`, zIndex: z }}
    >
      {children}
    </motion.div>
  )
}

/**
 * The archive: every project, sorted into folders on a desk. Open a folder
 * and its files fan out; pick a file to read the case study. Everything can
 * be dragged around.
 */
export function Desk() {
  const bounds = useRef<HTMLDivElement>(null)
  const phone = useMedia("(max-width: 767px)")
  const go = useGo()
  const [stack, setStack] = useState<string[]>(Object.keys(LAYOUT))
  const lift = (id: string) => setStack((s) => [...s.filter((x) => x !== id), id])
  const z = (id: string) => 10 + stack.indexOf(id)
  const at = (id: string) => (phone ? LAYOUT[id].m : LAYOUT[id].d)
  const width = phone ? 250 : 300

  const filesFor = (folder: string): FolderFile[] =>
    PROJECTS.filter((p) => p.folder === folder).map((p) => ({
      name: p.title,
      meta: p.year.split(" ")[0],
      art: p.art,
    }))

  return (
    <section id="archive" className="relative overflow-hidden bg-paper pb-10 pt-[16vh]">
      <div className="pointer-events-none relative z-10 px-4 md:px-[3vw]">
        <h2 className="f-wide font-[300] text-[19vw] italic leading-[0.8] tracking-[-0.04em] text-ink md:ml-[8vw] md:text-[12vw]">
          the archive<span data-anchor="archive-dot" className="not-italic text-accent">.</span>
        </h2>
        <p className="mt-5 max-w-[32ch] text-[15px] leading-snug text-ink/70 md:absolute md:right-[8vw] md:top-[1vh] md:mt-0">
          Every project, sorted into folders. Open a folder and pick a file to read about it. You can push things around, too.
        </p>
      </div>

      <div ref={bounds} className="dots relative mx-2 mt-6 h-[2050px] rounded-[2rem] md:mx-[2vw] md:h-[1080px]">
        {FOLDERS.map((f) => (
          <Draggable key={f.id} id={f.id} pos={at(f.id)} z={z(f.id)} onLift={lift} bounds={bounds}>
            <GlassFolder
              label={f.label}
              art={f.art}
              seed={f.seed}
              tone={f.tone}
              width={width}
              action="none"
              labelPlacement={f.place}
              files={filesFor(f.id)}
              onFileSelect={(file) => {
                const p = PROJECTS.find((x) => x.title === file.name)
                if (p) go(`/work/${p.slug}`, p.title)
              }}
            />
          </Draggable>
        ))}

        <Draggable id="noteB" pos={at("noteB")} z={z("noteB")} onLift={lift} bounds={bounds}>
          <div data-hover className="w-[180px] bg-[#fbfaf5] p-5 shadow-[0_18px_30px_-14px_rgba(20,21,15,.35)]">
            <span className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 rotate-3 bg-ink/15" />
            <p className="label text-ink/50">Every week</p>
            <p className="mt-2 f-wide font-[300] text-[22px] italic leading-[1.05] text-ink">
              A new Designomics episode on YouTube.
            </p>
          </div>
        </Draggable>

      </div>
    </section>
  )
}
