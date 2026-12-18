import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { useSearchParams } from "react-router-dom"
import { Footer } from "@/components/site/Footer"
import { EXPO, useIntroDone } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Side work: films, posters and drawings, laid out like a place to watch.
 * One piece fills the big screen with its story under it; everything else
 * waits in a list beside it, sorted by kind. Click any piece to put it on.
 */

const P = "/projects"

type Kind = "film" | "posters" | "drawing"

type Piece = {
  id: string
  kind: Kind
  title: string
  tag: string
  short: string
  more: string[]
  thumb: string
  stage: () => ReactNode
  dark?: boolean
}

const KINDS: { id: Kind | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "film", label: "Films" },
  { id: "posters", label: "Posters" },
  { id: "drawing", label: "Drawings & boards" },
]

const PlayIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M7 4.5v15l12-7.5z" />
  </svg>
)

/* ---- what goes on the big screen ------------------------------------------ */

/** The film's teaser with its own small controls: play, sound and a bar you can click. */
function Player({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [t, setT] = useState(0)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    const tick = () => setT(v.duration ? v.currentTime / v.duration : 0)
    v.addEventListener("timeupdate", tick)
    return () => v.removeEventListener("timeupdate", tick)
  }, [src])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {})
    else {
      v.pause()
      setPlaying(false)
    }
  }

  return (
    <div className="group/p relative h-full w-full">
      <video ref={ref} src={src} poster={poster} muted={muted} loop playsInline preload="metadata" onClick={toggle} className="block h-full w-full cursor-pointer object-cover" />
      <AnimatePresence>
        {!playing ? (
          <motion.button
            type="button"
            aria-label="Play the teaser"
            onClick={toggle}
            className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper text-ink shadow-xl"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <PlayIcon className="ml-1 h-6 w-6" />
          </motion.button>
        ) : null}
      </AnimatePresence>
      <span className="label absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-white backdrop-blur-sm">Teaser</span>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-10 text-white transition-opacity duration-300 md:opacity-0 md:group-hover/p:opacity-100">
        <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="grid h-8 w-8 place-items-center">
          {playing ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
            </svg>
          ) : (
            <PlayIcon className="h-5 w-5" />
          )}
        </button>
        <button
          type="button"
          aria-label="Move through the teaser"
          className="relative h-1.5 flex-1 rounded-full bg-white/30"
          onClick={(e) => {
            const v = ref.current
            const r = e.currentTarget.getBoundingClientRect()
            if (v?.duration) v.currentTime = ((e.clientX - r.left) / r.width) * v.duration
          }}
        >
          <span className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${t * 100}%` }} />
        </button>
        <button type="button" onClick={() => setMuted((m) => !m)} className="label rounded-full bg-white/15 px-2.5 py-1">
          {muted ? "Sound on" : "Sound off"}
        </button>
      </div>
    </div>
  )
}

/** A hand of posters fanned across the screen: click one to bring it forward. */
function PosterFan({ items }: { items: { src: string; alt: string }[] }) {
  const [front, setFront] = useState(Math.floor(items.length / 2))
  const n = items.length
  return (
    <div className="relative h-full w-full">
      {items.map((it, i) => {
        const off = i - (n - 1) / 2
        const isFront = i === front
        return (
          <motion.button
            key={it.src}
            type="button"
            aria-label={it.alt}
            onClick={() => setFront(i)}
            className="absolute bottom-[8%] left-1/2 w-[22%] origin-bottom overflow-hidden rounded-[6px] shadow-[0_18px_40px_rgba(0,0,0,.3)]"
            style={{ zIndex: isFront ? 50 : 10 + i, x: "-50%" }}
            initial={false}
            animate={{ rotate: off * 8, x: `calc(-50% + ${off * 62}%)`, y: Math.abs(off) * 12 - (isFront ? 22 : 0), scale: isFront ? 1.08 : 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
          >
            <img src={it.src} alt={it.alt} className="block w-full" loading="lazy" />
          </motion.button>
        )
      })}
    </div>
  )
}

/** Drag across to ink in the colour. */
function InkCompare({ line, colour, alt }: { line: string; colour: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null)
  const x = useMotionValue(50)
  const clip = useTransform(x, (v) => `inset(0 ${100 - v}% 0 0)`)
  const left = useTransform(x, (v) => `${v}%`)
  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    x.set(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)))
  }
  return (
    <div className="grid h-full w-full place-items-center p-[4%]">
      <div
        ref={box}
        className="relative h-full max-w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-[10px] bg-white"
        style={{ aspectRatio: "800 / 519" }}
        onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons) && move(e.clientX)}
        onPointerDown={(e) => move(e.clientX)}
      >
        <img loading="lazy" decoding="async" src={line} alt={`${alt}, line drawing`} className="block h-full w-full object-cover" draggable={false} />
        <motion.img src={colour} alt={`${alt}, coloured`} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: clip }} draggable={false} />
        <motion.span className="absolute inset-y-0 w-px bg-black/60" style={{ left }} />
        <motion.span className="label absolute top-3 -translate-x-1/2 rounded-full bg-black px-2 py-0.5 text-white" style={{ left }}>
          drag
        </motion.span>
      </div>
    </div>
  )
}

/** A long strip: drag it sideways to walk along it. */
function Strip({ src, alt }: { src: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} className="relative h-full w-full cursor-grab overflow-hidden active:cursor-grabbing">
      <motion.img
        src={src}
        alt={alt}
        drag="x"
        dragConstraints={box}
        dragElastic={0.06}
        className="absolute left-0 top-[8%] h-[84%] w-auto max-w-none select-none"
        draggable={false}
      />
      <span className="label pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink px-2.5 py-1 text-paper">drag sideways</span>
    </div>
  )
}

/** Pictures side by side, sized to the screen. */
function Spread({ items }: { items: { src: string; alt: string }[] }) {
  return (
    <div className="flex h-full w-full items-center justify-center gap-[3%] p-[5%]">
      {items.map((it) => (
        <img key={it.src} src={it.src} alt={it.alt} loading="lazy" className="h-full w-auto min-w-0 rounded-[6px] object-contain shadow-[0_14px_30px_rgba(0,0,0,.2)]" />
      ))}
    </div>
  )
}

const Contain = ({ src, alt }: { src: string; alt: string }) => (
  <div className="grid h-full w-full place-items-center p-[4%]">
    <img src={src} alt={alt} loading="lazy" className="max-h-full max-w-full rounded-[8px] object-contain" />
  </div>
)

/* ---- the pieces --------------------------------------------------------- */

const POSTERS = [
  { src: `${P}/nuskha/poster-4-story-trail.webp`, alt: "Nuskha poster: story trail" },
  { src: `${P}/nuskha/poster-2-baap-beta.webp`, alt: "Nuskha poster: father and son" },
  { src: `${P}/nuskha/poster-5-city-in-a-bottle.webp`, alt: "Nuskha poster: a city in a bottle" },
  { src: `${P}/nuskha/poster-1-baarish.webp`, alt: "Nuskha poster: rain" },
  { src: `${P}/nuskha/poster-3-itr-nagri.webp`, alt: "Nuskha poster: Itr Nagri" },
]

const PIECES: Piece[] = [
  {
    id: "nuskha",
    kind: "film",
    title: "Nuskha",
    tag: "Animated short · 8 min · with Tanmay Gautam",
    short: "A boy from Kannauj, India's perfume city, is handed a ticket out. The first rain brings him home.",
    more: ["Made for the Design Communication course.", "This is the teaser. The full film link is coming soon."],
    thumb: `${P}/nuskha/video/poster.webp`,
    stage: () => <Player src={`${P}/nuskha/video/teaser.mp4`} poster={`${P}/nuskha/video/poster.webp`} />,
    dark: true,
  },
  {
    id: "darbaar",
    kind: "film",
    title: "IIT Roorkee Darbaar",
    tag: "Animated film · Hinglish · with Rutuja Doke",
    short: "The campus buildings as a royal court. The library is Mantri ji, the main building is Thomson Raja ji.",
    more: ["Drawn in Procreate and cut in Final Cut.", "We tried stop motion first and dropped it."],
    thumb: `${P}/mgcl/video/poster.webp`,
    stage: () => <Player src={`${P}/mgcl/video/teaser.mp4`} poster={`${P}/mgcl/video/poster.webp`} />,
    dark: true,
  },
  {
    id: "nuskha-posters",
    kind: "posters",
    title: "Five posters, one city",
    tag: "A0 posters · for Nuskha",
    short: "Each poster carries one line of the film. Click one to bring it forward.",
    more: ["Rain, a father and son, the perfume streets, a city in a bottle and the story trail: the film in five frames."],
    thumb: `${P}/nuskha/poster-1-baarish.webp`,
    stage: () => <PosterFan items={POSTERS} />,
  },
  {
    id: "exhibition",
    kind: "posters",
    title: "The exhibition set",
    tag: "Posters · for Nuskha",
    short: "The posters that showed Nuskha at the course exhibition.",
    more: ["One poster explains Kannauj and the research behind the film. The other two carry its rain and its perfume streets."],
    thumb: `${P}/nuskha/exhibition-poster-1-itr-nagri.webp`,
    stage: () => (
      <Spread
        items={[
          { src: `${P}/nuskha/exhibition-academic-poster-kannauj.webp`, alt: "Exhibition poster about Kannauj" },
          { src: `${P}/nuskha/exhibition-poster-1-itr-nagri.webp`, alt: "Exhibition poster: Itr Nagri" },
          { src: `${P}/nuskha/exhibition-poster-2-baarish.webp`, alt: "Exhibition poster: rain" },
        ]}
      />
    ),
  },
  {
    id: "storyboard",
    kind: "drawing",
    title: "Nuskha, mapped on one board",
    tag: "Story board · for Nuskha",
    short: "The whole film laid out act by act, with notes and references, before the animation began. Drag it sideways to walk through.",
    more: ["Characters on the left, then each act with its scenes, notes and colour chips."],
    thumb: `${P}/nuskha/creative-dump-storyboard-overview.webp`,
    stage: () => <Strip src={`${P}/nuskha/creative-dump-storyboard-overview.webp`} alt="The Nuskha storyboard" />,
  },
  {
    id: "gate",
    kind: "drawing",
    title: "The gate, inked",
    tag: "Drawing · for Darbaar",
    short: "The campus gate redrawn as a busy old town street, then coloured. Drag across to see both.",
    more: ["A background from Darbaar. The line drawing came first, the colour went on top."],
    thumb: `${P}/mgcl/photos/mgcl-darbaar-p28-25.webp`,
    stage: () => <InkCompare line={`${P}/mgcl/photos/mgcl-darbaar-p19-15.webp`} colour={`${P}/mgcl/photos/mgcl-darbaar-p28-25.webp`} alt="The IIT Roorkee gate as an old town street" />,
  },
  {
    id: "bob",
    kind: "drawing",
    title: "Bob",
    tag: "Mascot · for Align",
    short: "A beaver in a builder's hat, for a hostel repair app. Beavers fix things.",
    more: ["Drawn in many poses so he can appear across the app's screens."],
    thumb: `${P}/align/mascot-sheet.webp`,
    stage: () => <Contain src={`${P}/align/mascot-sheet.webp`} alt="Bob the beaver in many poses" />,
  },
]

/* ---- the page ----------------------------------------------------------- */

export default function Play() {
  const ready = useIntroDone()
  const [params, setParams] = useSearchParams()
  const [kind, setKind] = useState<Kind | "all">("all")
  const [more, setMore] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)

  const now = PIECES.find((p) => p.id === params.get("p")) ?? PIECES[0]
  const list = PIECES.filter((p) => kind === "all" || p.kind === kind)

  useEffect(() => {
    document.title = "Extras · Siddhesh Nagawade"
  }, [])
  useEffect(() => setMore(false), [now.id])

  const put = (id: string) => {
    setParams({ p: id }, { replace: true })
    const r = stageRef.current?.getBoundingClientRect()
    if (r && r.top < 0) stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const count = (k: Kind) => PIECES.filter((p) => p.kind === k).length

  return (
    <main className="relative bg-paper text-ink">
      <section className="px-4 pb-[4vh] pt-[14vh] md:px-[3vw] md:pt-[15vh]">
        <motion.div
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.9, ease: EXPO }}
        >
          <h1 className="text-[16vw] font-[740] leading-[0.85] tracking-[-0.06em] md:text-[7.5vw]">
            Extras<span className="text-accent">.</span>
          </h1>
          <div className="max-w-[46ch] md:pb-2 md:text-right">
            <p className="text-[17px] leading-snug text-ink/75 md:text-[19px]">Films, posters and drawings I made around the main work, for courses and for fun.</p>
            <p className="label mt-2 text-muted">
              {count("film")} films · {count("posters")} poster sets · {count("drawing")} drawings and boards
            </p>
          </div>
        </motion.div>
      </section>

      <section aria-label="Side work" className="grid gap-8 px-4 pb-[14vh] md:px-[3vw] lg:grid-cols-[minmax(0,1fr)_minmax(320px,30%)] lg:gap-[2.4vw]">
        {/* the big screen */}
        <div ref={stageRef} className="min-w-0 scroll-mt-24">
          <div className={cn("relative aspect-video overflow-hidden rounded-[1.2rem] transition-colors duration-500", now.dark ? "bg-black" : "bg-[#E7E6E0]")}>
            <AnimatePresence mode="wait">
              <motion.div
                key={now.id}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EXPO }}
              >
                {now.stage()}
              </motion.div>
            </AnimatePresence>
          </div>

          <h2 className="mt-5 text-[26px] font-[720] leading-tight tracking-[-0.035em] md:text-[34px]">{now.title}</h2>
          <p className="label mt-2 text-muted">{now.tag}</p>

          {/* the story: short first, more on a click */}
          <div className="mt-4 max-w-[70ch] rounded-[1rem] bg-ink/[0.05] p-4 md:p-5">
            <p className="text-[16px] leading-relaxed md:text-[17px]">{now.short}</p>
            <AnimatePresence initial={false}>
              {more ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: EXPO }}
                  className="overflow-hidden"
                >
                  <div className="space-y-2 pt-3 text-[15px] leading-relaxed text-ink/70">
                    {now.more.map((m) => (
                      <p key={m}>{m}</p>
                    ))}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <button type="button" onClick={() => setMore((m) => !m)} className="label mt-3 text-ink underline decoration-accent underline-offset-4">
              {more ? "Less" : "More about it"}
            </button>
          </div>
        </div>

        {/* everything else, sorted by kind */}
        <aside aria-label="All side work" className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={kind === k.id}
                onClick={() => setKind(k.id)}
                className={cn(
                  "label rounded-full px-3 py-2 transition-colors duration-300",
                  kind === k.id ? "bg-ink text-paper" : "bg-ink/[0.06] text-ink/70 hover:bg-ink/10 hover:text-ink",
                )}
              >
                {k.label}
              </button>
            ))}
          </div>

          <ul className="mt-4 space-y-2">
            <AnimatePresence initial={false} mode="popLayout">
              {list.map((p) => {
                const on = p.id === now.id
                return (
                  <motion.li
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.4, ease: EXPO }}
                  >
                    <button
                      type="button"
                      onClick={() => put(p.id)}
                      aria-current={on ? "true" : undefined}
                      className={cn("group flex w-full gap-3 rounded-[0.9rem] p-2 text-left transition-colors duration-300", on ? "bg-ink/[0.07]" : "hover:bg-ink/[0.04]")}
                    >
                      <span className="relative block aspect-video w-[42%] shrink-0 overflow-hidden rounded-[0.6rem] bg-[#E7E6E0]">
                        <img
                          src={p.thumb}
                          alt=""
                          loading="lazy"
                          className={cn(
                            "absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.05]",
                            p.kind === "posters" && "object-top",
                          )}
                        />
                        {p.kind === "film" ? (
                          <span className="absolute bottom-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white">
                            <PlayIcon className="ml-0.5 h-3 w-3" />
                          </span>
                        ) : null}
                      </span>
                      <span className="min-w-0 py-0.5">
                        <span className="block text-[15px] font-[640] leading-tight tracking-[-0.02em]">{p.title}</span>
                        <span className="label mt-1 block text-muted">{p.tag.split(" · ")[0]}</span>
                        {on ? <span className="label mt-1.5 inline-block rounded-full bg-accent px-2 py-0.5 text-accent-ink">On screen</span> : null}
                      </span>
                    </button>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        </aside>
      </section>

      <Footer compact />
    </main>
  )
}
