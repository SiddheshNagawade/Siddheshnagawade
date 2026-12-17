import { motion, useScroll, useSpring, useTransform } from "framer-motion"
import { useEffect, useRef } from "react"
import { useParams } from "react-router-dom"
import { ArtCover, RollText } from "@/components/site/bits"
import { ProjectVisual } from "@/components/site/ProjectVisual"
import { useGo } from "@/components/site/Transition"
import { Footer } from "@/components/site/Footer"
import { PROJECTS, getProject, type Project } from "@/data/projects"
import { EXPO, useIntroDone } from "@/lib/motion"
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

export default function CaseStudy() {
  const { slug } = useParams()
  const p = getProject(slug) ?? PROJECTS[0]
  const index = PROJECTS.indexOf(p)
  const next = PROJECTS[(index + 1) % PROJECTS.length]
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length]
  const go = useGo()
  const ready = useIntroDone()
  const heroRef = useRef<HTMLElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = `${p.title} — Siddhesh Nagawade`
  }, [p.title])

  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ["start start", "end start"] })
  const coverY = useTransform(heroP, [0, 1], [0, 140])
  const coverR = useTransform(heroP, [0, 1], [-2, 4])
  const { scrollYProgress: bodyP } = useScroll({ target: bodyRef, offset: ["start center", "end center"] })
  const read = useSpring(bodyP, { stiffness: 120, damping: 30 })

  const words = p.title.split(" ")

  return (
    <main className="bg-paper [--k:0.4] md:[--k:1]">
      {/* reading line, left edge */}
      <div className="pointer-events-none fixed left-3 top-1/2 z-40 hidden h-[56vh] -translate-y-1/2 md:block">
        <div className="absolute left-0 top-0 h-full w-[2px] rounded-full bg-ink/10" />
        <motion.div className="absolute left-0 top-0 h-full w-[2px] origin-top rounded-full bg-accent" style={{ scaleY: read }} />
      </div>

      <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden px-4 pb-[10vh] pt-[18vh] md:px-[3vw]">
        <div className="label flex flex-wrap gap-x-6 gap-y-1 text-muted">
          <span>Case {String(index + 1).padStart(2, "0")}</span>
          <span>{p.kind}</span>
        </div>

        <h1 className="relative z-10 mt-6 text-[17vw] font-[780] leading-[0.8] tracking-[-0.075em] md:text-[13vw]">
          {words.map((w, i) => (
            <span key={i} className="block overflow-hidden pb-[0.04em]" style={{ marginLeft: i ? "14vw" : 0 }}>
              <motion.span
                className={cn("block", i % 2 === 1 && "f-wide font-[300] tracking-[-0.035em]")}
                initial={{ y: "105%" }}
                animate={ready ? { y: "0%" } : undefined}
                transition={{ duration: 1.1, ease: EXPO, delay: 0.1 + i * 0.08 }}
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
          transition={{ duration: 1, ease: EXPO, delay: 0.5 }}
        >
          {p.line}
          <span className="mt-3 block f-wide font-[300] text-[1.1em] text-ink/60">— {p.note}</span>
        </motion.p>

        <div className="relative mt-[8vh] md:flex md:items-start md:gap-[5vw]">
          <motion.div style={{ y: coverY, rotate: coverR }} className={cn("relative z-0 md:ml-[10vw]", p.shape === "reel" ? "w-[60vw] md:w-[24vw]" : p.shape === "film" ? "md:w-[70vw]" : "md:w-[56vw]")}>
            <motion.div initial={{ opacity: 0, y: 80 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 1.3, ease: EXPO, delay: 0.35 }}>
              <div className={p.shape === "landscape" || p.shape === "film" || p.shape === "devices" || p.shape === "screen" ? "rounded-[1.6rem] bg-night p-3 md:p-5" : ""}>
                <ProjectVisual p={p} />
              </div>
            </motion.div>
          </motion.div>

          <dl className="relative z-10 mt-12 grid grid-cols-2 gap-6 md:mt-[6vh] md:block md:space-y-7">
            {[
              ["Role", p.role],
              ["When", p.year],
              ["Tools", p.tools.join(" · ")],
              ["Focus", p.tags.join(", ")],
            ].map(([k, v], i) => (
              <motion.div key={k} style={{ marginLeft: `calc(${[0, 3, 1, 4][i]}vw * var(--k))` }} initial={{ opacity: 0, x: 20 }} animate={ready ? { opacity: 1, x: 0 } : undefined} transition={{ duration: 0.9, ease: EXPO, delay: 0.7 + i * 0.07 }}>
                <dt className="label text-muted">{k}</dt>
                <dd className="mt-1 text-[16px] font-[550] tracking-[-0.01em]">{v}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </section>

      <div ref={bodyRef}>
        {CHAPTERS.map((c, i) => (
          <Chapter key={c.id} c={c} i={i} p={p} />
        ))}
      </div>

      {/* next project */}
      <section className="relative overflow-hidden bg-paper-2 px-4 py-[14vh] md:px-[3vw]">
        <p className="label text-muted">Next up</p>
        <button
          type="button"
          onClick={() => go(`/work/${next.slug}`, next.title)}
          className="group relative mt-6 block w-full text-left"
        >
          <span className="block text-[16vw] font-[780] leading-[0.82] tracking-[-0.075em] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-[2vw] md:text-[12vw]">
            {next.title}
          </span>
          <span className="mt-4 flex items-center gap-4 md:ml-[30vw]">
            <span className="f-wide font-[300] text-[22px] italic text-ink/60">{next.line}</span>
          </span>
          <span className="absolute right-0 top-0 hidden aspect-[4/3] w-[22vw] -rotate-3 overflow-hidden rounded-[1rem] opacity-0 transition-all duration-700 ease-[var(--ease-expo)] group-hover:rotate-2 group-hover:opacity-100 md:block">
            <ArtCover art={next.art} seed={next.seed} w={360} h={270} />
          </span>
        </button>
        <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-3">
          <button type="button" onClick={() => go(`/work/${prev.slug}`, prev.title)} className="roll-host label text-ink/60 hover:text-ink">
            <RollText text={`← ${prev.title}`} />
          </button>
          <button type="button" onClick={() => go("/work", "All work")} className="roll-host label text-ink/60 hover:text-ink">
            <RollText text="All work" />
          </button>
        </div>
      </section>

      <Footer />
    </main>
  )
}
