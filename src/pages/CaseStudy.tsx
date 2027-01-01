import { useLazyVideo } from "@/lib/video"
import { motion, useScroll, useTransform } from "framer-motion"
import { use, useEffect, useRef } from "react"
import { useParams } from "react-router-dom"
import { ArtCover, Thumb, RollText } from "@/components/site/bits"
import { ProjectVisual } from "@/components/site/ProjectVisual"
import { PageLink } from "@/components/site/PageLink"
import { Footer } from "@/components/site/Footer"
import { CATEGORIES, DOOR_PIC, PROJECTS, getProject, neighbours, type Project } from "@/data/projects"
import { InlinePic } from "@/components/site/InlinePic"
import { StoryStrip } from "@/components/site/case/Story"
import { EXPO, useIntroDone, useMedia } from "@/lib/motion"
import { loadCase } from "@/data/cases"
import type { CaseStudy as Case, Chapter as CaseChapter } from "@/data/cases/types"
import { BlockView, MotionCtx, ZoomProvider } from "@/components/site/case/Blocks"
import { ChapterDial } from "@/components/site/case/ChapterDial"
import type { Skin } from "@/data/cases/types"
import type { CSSProperties } from "react"

/** A project's skin as CSS variables: the whole page (and the menus on it) recolours. */
function skinVars(k?: Skin): CSSProperties | undefined {
  if (!k) return undefined
  // the site keeps its own colours on every page; a project brings its
  // type, its corners and its own elements, not a new paint job
  return {
    ["--case-display" as string]: k.display,
    ["--case-body" as string]: k.body ?? "var(--font-sans)",
    ["--case-radius" as string]: k.radius ?? "1rem",
  }
}

function Second({ text, skin }: { text: string; skin?: Skin }) {
  const m = skin?.second ?? "wide"
  if (m === "italic") return <span className="italic font-[400] tracking-[-0.02em]">{text}</span>
  if (m === "accent") return <span className="text-accent">{text}</span>
  if (m === "outline") return <span className="outline-type">{text}</span>
  return <span className={skin ? "font-[300] opacity-80" : "f-wide font-[300] tracking-[-0.03em]"}>{text}</span>
}
import { cn } from "@/lib/utils"

/**
 * One page per project. The words here are prompts, not copy: replace each
 * one with your own story. Pictures go where the dashed frames are.
 */
const CHAPTERS = [
  {
    id: "spark",
    a: "The",
    b: "spark",
    prompt: "What started this? A moment, a frustration, a question you couldn't let go of. Two or three sentences, told like a story.",
    frames: [{ label: "A photo, a sketch, the first scribble", w: 34, x: 52, r: 3 }],
  },
  {
    id: "problem",
    a: "The",
    b: "problem",
    prompt: "Who is this for, and what is hard for them today? Why does it matter? Show one real person if you can.",
    frames: [
      { label: "Research: quotes, photos, notes", w: 30, x: 8, r: -2 },
      { label: "A map of the problem", w: 26, x: 48, r: 2 },
    ],
  },
  {
    id: "digging",
    a: "Digging",
    b: "in",
    prompt: "Sketches, references, prototypes. What you tried, what failed, what you threw away and why. This is where people see how you think.",
    frames: [
      { label: "Early sketches", w: 24, x: 4, r: -4 },
      { label: "Prototype v1", w: 28, x: 34, r: 1 },
      { label: "What changed", w: 22, x: 70, r: 5 },
    ],
  },
  {
    id: "made",
    a: "What I",
    b: "made",
    prompt: "The final thing. The key screens, clips or scenes, and the two or three decisions that made it work.",
    frames: [{ label: "The hero shot of the final work", w: 62, x: 18, r: 0 }],
  },
  {
    id: "learned",
    a: "What I",
    b: "learned",
    prompt: "Results, numbers, feedback, a quote from someone who used it. And what you would do differently next time.",
    frames: [],
  },
]

function Frame({ p, label, w, r, i }: { p: Project; label: string; w: number; r: number; i: number }) {
  return (
    <motion.div
      className="relative mb-8 w-full md:mb-0 md:inline-block md:w-auto md:align-top"
      initial={{ opacity: 0, y: 60, rotate: r * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: r }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.2, ease: EXPO, delay: i * 0.08 }}
    >
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-[1.2rem] border-2 border-dashed border-ink/25 md:w-[var(--fw)]"
        style={{ ["--fw" as string]: `${w}vw` }}
      >
        <ArtCover art={p.art} seed={p.seed + 40 + i * 7} w={360} h={270} className="opacity-25" />
        <span className="label absolute bottom-3 left-3 rounded-full bg-paper px-3 py-1.5 text-ink/70">Drop: {label}</span>
      </div>
    </motion.div>
  )
}

function Chapter({ c, i, p }: { c: (typeof CHAPTERS)[number]; i: number; p: Project }) {
  const indents = [6, 22, 2, 30, 12]
  return (
    <section id={c.id} className="relative py-[12vh]">
      <div className="relative px-4 md:px-0" style={{ marginLeft: `calc(${indents[i]}vw * var(--k))` }}>
        <span className="outline-type pointer-events-none absolute -top-[0.35em] left-[-0.05em] select-none text-[38vw] font-[800] leading-none tracking-[-0.08em] text-ink/10 md:text-[18vw]">
          {String(i + 1).padStart(2, "0")}
        </span>
        <h2 className="relative text-[14vw] font-[720] leading-[0.85] tracking-[-0.065em] md:text-[7vw]">
          <motion.span className="block" initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: EXPO }}>
            {c.a}{" "}
            <span className="f-wide font-[300] tracking-[-0.03em]">{c.b}</span>
          </motion.span>
        </h2>
        <p className="relative mt-6 max-w-[46ch] text-[17px] leading-[1.55] text-ink/55 md:ml-[12vw] md:text-[19px]">
          <span className="label mr-2 rounded-full bg-accent px-2 py-0.5 text-accent-ink">write</span>
          {c.prompt}
        </p>
      </div>
      {c.frames.length ? (
        <div className="relative mt-14 px-4 md:flex md:flex-wrap md:items-start md:px-0">
          {c.frames.map((f, j) => (
            <div key={j} style={{ marginLeft: `calc(${j === 0 ? f.x : 3}vw * var(--k))`, marginTop: `calc(${j * 6}vw * var(--k))` }}>
              <Frame p={p} label={f.label} w={f.w} r={f.r} i={j} />
            </div>
          ))}
        </div>
      ) : null}
    </section>
  )
}

const TEXTY = new Set(["text", "list", "quote", "note"])
const PAIRS = new Set(["img", "row", "stats", "pairs", "palette", "compare", "links", "custom"])

/** Words next to the picture they describe, so you read and look at once. */
function groupBlocks(blocks: CaseChapter["blocks"]) {
  const out: CaseChapter["blocks"][] = []
  for (let k = 0; k < blocks.length; k++) {
    const a = blocks[k]
    const b = blocks[k + 1]
    if (b && TEXTY.has(a.t) && PAIRS.has(b.t) && !(b.t === "custom" && b.bleed)) {
      out.push([a, b])
      k++
    } else out.push([a])
  }
  return out
}

/* each chapter sits a little differently inside one calm column */
const INDENTS = [0, 6, 2, 9, 4, 7, 1, 5]

function RealChapter({ c, i, skin }: { c: CaseChapter; i: number; skin?: Skin }) {
  const indent = INDENTS[i % INDENTS.length]
  return (
    <section id={c.id} className="relative py-[8vh] md:py-[10vh]">
      <div className="relative mx-auto max-w-[1180px] px-5 md:pl-[88px] md:pr-10">
        <div className="relative" style={{ paddingLeft: `calc(${indent}% * var(--k))` }}>
          <span className="outline-type pointer-events-none absolute -top-[0.3em] left-[-0.05em] select-none text-[34vw] font-[800] leading-none tracking-[-0.08em] text-ink/10 md:text-[min(15vw,220px)]">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h2
            className={cn("case-display relative text-[13vw] leading-[0.9] md:text-[min(5.4vw,80px)]", skin?.upper && "uppercase")}
            style={{ fontWeight: skin?.titleWeight ?? 720, letterSpacing: skin?.titleTracking ?? "-0.065em" }}
          >
            <motion.span className="block" initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: EXPO }}>
              {c.a} <Second text={c.b} skin={skin} />
            </motion.span>
          </h2>
        </div>
        <div className="relative mt-8 space-y-14 md:mt-12 md:space-y-[14vh]">
          {groupBlocks(c.blocks).map((g, j) =>
            g.length === 2 ? (
              <div key={j} className={cn("grid items-start gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14", (i + j) % 2 && "md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]")}>
                <div className={cn("md:sticky md:top-[24vh]", (i + j) % 2 && "md:order-2")}>
                  <BlockView b={g[0]} />
                </div>
                <div className="md:[&_figure]:!ml-0 md:[&_figure]:!w-full">
                  <BlockView b={g[1]} />
                </div>
              </div>
            ) : (
              <div key={j} className={TEXTY.has(g[0].t) ? "max-w-[640px] md:ml-[12%]" : ""}>
                <BlockView b={g[0]} />
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  )
}

function CaseHero({ k }: { k: Case }) {
  const ready = useIntroDone()
  return (
    <motion.div initial={{ opacity: 0, y: 80 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.8, ease: EXPO, delay: 0.1 }}>
      <div className="overflow-hidden rounded-[1.6rem] bg-night p-2 md:p-3">
        {k.hero.video ? (
          <HeroVideo src={k.hero.video} poster={k.hero.src} className="block w-full rounded-[1.1rem]" style={{ aspectRatio: k.hero.ratio }} />
        ) : (
          <img src={k.hero.src} alt={k.hero.alt} fetchPriority="high" decoding="async" className="block w-full rounded-[1.1rem]" />
        )}
      </div>
    </motion.div>
  )
}

export default function CaseStudy() {
  const { slug } = useParams()
  const p = getProject(slug) ?? PROJECTS[0]
  const k = use(loadCase(p.slug))
  const index = PROJECTS.indexOf(p)
  const { next, prev } = neighbours(p)
  const ready = useIntroDone()
  const heroRef = useRef<HTMLElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = `${p.title} · Siddhesh Nagawade`
  }, [p.title])

  // pictures further down are lazy <img>s; the browser fetches them as you near them

  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ["start start", "end start"] })
  // on phones the cover sits right above the facts, so it stays still there
  const wide = useMedia("(min-width: 768px)")
  const coverY = useTransform(heroP, [0, 1], wide ? [0, 140] : [0, 0])
  const coverR = useTransform(heroP, [0, 1], wide ? [-2, 4] : [0, 0])

  // short names get a word per line; long titles are packed into a few lines
  // and set smaller, so the hero doesn't push everything below the fold
  const words = (() => {
    const w = p.title.split(" ")
    if (w.length <= 2) return w
    const lines: string[] = []
    for (const x of w) {
      const last = lines[lines.length - 1]
      if (last && (last + " " + x).length <= 14) lines[lines.length - 1] = last + " " + x
      else lines.push(x)
    }
    return lines
  })()
  const long = p.title.split(" ").length > 2
  // on phones, size the name so its longest line still fits the screen
  const longest = Math.max(...words.map((w) => w.length))
  const phoneVw = long ? 12 : Math.min(17, Math.floor(72 / (longest * 0.58)))

  return (
    <main className={cn("case-body relative bg-paper [--k:0.4] md:[--k:1]", false)} style={skinVars(k?.skin)}>
      {k?.backdrop ? <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">{k.backdrop}</div> : null}
      <ChapterDial chapters={(k ? k.chapters : CHAPTERS).map((c) => ({ id: c.id, label: `${c.a} ${c.b}` }))} />

      <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden px-4 pb-[10vh] pt-[18vh] md:px-[3vw] md:pb-[6vh] md:pt-[14vh]">
        <div className="label flex flex-wrap gap-x-6 gap-y-1 text-muted">
          <span>Case {String(index + 1).padStart(2, "0")}</span>
          <span>{p.kind}</span>
          {/* a project link may be the first page someone sees */}
          <span className="text-ink">By Siddhesh Nagawade, IIT Roorkee</span>
        </div>
        <motion.p
          className="relative z-10 mt-4 max-w-[30ch] text-[22px] font-[640] leading-[1.15] tracking-[-0.025em] md:text-[2vw]"
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.9, ease: EXPO, delay: 0.05 }}
        >
          {p.hook}
        </motion.p>

        <h1
          className={cn("case-display relative z-10 mt-6 leading-[0.82]", long ? "text-[length:var(--ts)] md:text-[6.6vw]" : "text-[length:var(--ts)] md:text-[13vw]", k?.skin?.upper && "uppercase")}
          style={{ ["--ts" as string]: `${phoneVw}vw`, fontWeight: k?.skin?.titleWeight ?? 780, letterSpacing: k?.skin?.titleTracking ?? "-0.075em" }}
        >
          {words.map((w, i) => (
            <span key={i} className="block overflow-hidden pb-[0.04em]" style={{ marginLeft: i ? (long ? `${i * 4}vw` : "14vw") : 0 }}>
              <motion.span
                className={cn("block", i % 2 === 1 && (k?.skin ? "font-[300] opacity-80" : "f-wide font-[300] tracking-[-0.035em]"))}
                initial={{ y: "105%" }}
                animate={ready ? { y: "0%" } : undefined}
                transition={{ duration: 0.8, ease: EXPO, delay: i * 0.05 }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          className="relative z-10 mt-6 max-w-[36ch] text-[18px] leading-snug md:absolute md:right-[5vw] md:top-[22vh] md:mt-0 md:text-[20px]"
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.7, ease: EXPO, delay: 0.2 }}
        >
          {k ? k.intro : p.line}
          <span className="mt-3 block f-wide font-[300] text-[1.1em] text-ink/60">{p.note}</span>
        </motion.p>

        <div className="relative mt-[8vh] md:mt-[3vh] md:flex md:items-start md:gap-[5vw]">
          <motion.div style={{ y: coverY, rotate: coverR }} className={cn("relative z-0 md:ml-[10vw]", k ? "md:w-[60vw]" : p.shape === "reel" ? "w-[60vw] md:w-[24vw]" : p.shape === "film" ? "md:w-[70vw]" : "md:w-[56vw]")}>
            <motion.div initial={{ opacity: 0, y: 80 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.8, ease: EXPO, delay: 0.1 }}>
              <div className={!k && (p.shape === "landscape" || p.shape === "film" || p.shape === "devices" || p.shape === "screen") ? "rounded-[1.6rem] bg-night p-3 md:p-5" : ""}>
                {k ? k.heroNode ?? <CaseHero k={k} /> : <ProjectVisual p={p} />}
              </div>
            </motion.div>
          </motion.div>

          <dl className="relative z-10 mt-12 grid grid-cols-2 gap-6 md:mt-[6vh] md:block md:space-y-7">
            {[
              ["Role", p.role],
              ["When", p.year],
              ["Tools", p.tools.join(" · ")],
              ["Focus", p.tags.join(", ")],
              ...(k?.facts ?? []),
            ].map(([kk, v], i) => (
              <motion.div key={kk} style={{ marginLeft: `calc(${[0, 3, 1, 4, 2, 0, 3, 1][i % 8]}vw * var(--k))` }} initial={{ opacity: 0, x: 20 }} animate={ready ? { opacity: 1, x: 0 } : undefined} transition={{ duration: 0.9, ease: EXPO, delay: 0.3 + i * 0.05 }}>
                <dt className="label text-muted">{kk}</dt>
                <dd className="mt-1 text-[16px] font-[550] tracking-[-0.01em]">
                  {kk === "Live" ? (
                    v.split(", ").map((u) => (
                      <a key={u} href={`https://${u}`} target="_blank" rel="noopener" className="block w-fit underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink">
                        {u} ↗
                      </a>
                    ))
                  ) : (
                    v
                  )}
                </dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </section>

      <StoryStrip slug={p.slug} />

      <MotionCtx.Provider value={k?.skin?.motion ?? "rise"}>
      <ZoomProvider>
        <div ref={bodyRef}>
          {k ? k.chapters.map((c, i) => <RealChapter key={c.id} c={c} i={i} skin={k.skin} />) : CHAPTERS.map((c, i) => <Chapter key={c.id} c={c} i={i} p={p} />)}
          {k?.credits ? <p className="label px-4 pb-[8vh] text-ink/50 md:ml-[16vw] md:px-0">{k.credits}</p> : null}
        </div>
      </ZoomProvider>
      </MotionCtx.Provider>

      {/* next project */}
      <section className="relative overflow-hidden bg-paper-2 px-4 py-[10vh] md:px-[3vw]">
        <p className="label text-muted">Next up</p>
        <PageLink
          to={`/work/${next.slug}`}
          label={next.title}
          className="group relative mt-6 block w-full text-left"
        >
          <span className="grid items-center gap-6 md:grid-cols-[1fr_30vw] md:gap-[4vw]">
            <span>
              <span className="label block text-muted">
                {next.title} · {next.kind.split(" · ")[0]}
              </span>
              <span className="mt-3 block text-[9vw] font-[760] leading-[1] tracking-[-0.045em] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-[1vw] md:text-[4.4vw]">
                {next.hook} <span className="inline-block transition-transform duration-500 group-hover:-rotate-45">→</span>
              </span>
            </span>
            <span className="relative block aspect-[16/11] overflow-hidden rounded-[1.2rem]" style={{ background: next.tint }}>
              <span className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]">
                <Thumb p={next} w={640} h={440} />
              </span>
            </span>
          </span>
        </PageLink>
        {/* then the other sides of the work, for anyone curious */}
        <p className="mt-[8vh] max-w-[30ch] text-[24px] font-[300] leading-[1.3] tracking-[-0.03em] md:max-w-none md:text-[2.2vw]">
          <span className="text-ink/55">Or see </span>
          {CATEGORIES.filter((c) => c.id !== p.folder).map((c, i) => (
            <span key={c.id}>
              {i ? <span className="text-ink/55"> or </span> : null}
              <PageLink to={`/work?c=${c.id}`} label={c.label} data-cursor="See these" className="inline font-[680] underline decoration-ink/20 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-ink">
                {DOORS[c.id]}
              </PageLink>
              <InlinePic src={getProject(DOOR_PIC[c.id])?.cover} tint={getProject(DOOR_PIC[c.id])?.tint} />
            </span>
          ))}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-3">
          <PageLink to={`/work/${prev.slug}`} label={prev.title} className="roll-host inline-block label text-left text-ink/60 hover:text-ink">
            {/* the rolling letters can't wrap, so phones get plain text that can */}
            <span data-skip="" className="md:hidden">{`← ${prev.hook}`}</span>
            <span className="hidden md:inline">
              <RollText text={`← ${prev.hook}`} />
            </span>
          </PageLink>
          <PageLink to="/work" label="All work" className="roll-host inline-block label text-ink/60 hover:text-ink">
            <RollText text="All work" />
          </PageLink>
        </div>
      </section>

      <Footer compact />
    </main>
  )
}

/** How the other kinds of work are named at the end of a project. */
const DOORS = { product: "things you can hold", digital: "the apps and research", games: "the game I'm building" }

function HeroVideo({ src, poster, className, style }: { src: string; poster?: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null)
  const near = useLazyVideo(ref, { margin: "200px" })
  return <video ref={ref} src={near ? src : undefined} poster={poster} muted loop playsInline preload="auto" className={className} style={style} />
}
