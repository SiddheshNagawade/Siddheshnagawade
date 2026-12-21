import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { siBehance, siInstagram, siYoutube } from "simple-icons"
import { RollText } from "./bits"
import type { Playground as Game, PlaygroundConfig } from "./playground/engine"
import { EXPO, scrollToTop } from "@/lib/motion"
import { SIG, SIG_D } from "@/lib/thread"
import { GRAIN } from "@/lib/grain"
import { P } from "@/theme"
import { SITE } from "@/data/site"
import { cn } from "@/lib/utils"

/* ---- a button that leans toward the cursor -------------------------------- */

function Magnetic({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 180, damping: 14 })
  const sy = useSpring(y, { stiffness: 180, damping: 14 })
  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * 0.28)
        y.set((e.clientY - (r.top + r.height / 2)) * 0.28)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      className={className}
    >
      {children}
    </motion.button>
  )
}

/* ---- the signature: drawn by the page's line on the home page, by itself elsewhere */

function SelfSignature() {
  return (
    <motion.svg viewBox={`0 0 ${SIG.w} ${SIG.h}`} className="absolute inset-0 h-full w-full overflow-visible" fill="none" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.6 }}>
      <motion.path
        d={SIG_D}
        stroke={GRAIN}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{ hide: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1.5, ease: [0.55, 0.05, 0.25, 1] } } }}
      />
      <motion.circle
        cx={SIG.dot[0]}
        cy={SIG.dot[1]}
        r={7}
        fill={GRAIN}
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        variants={{ hide: { scale: 0 }, show: { scale: 1, transition: { delay: 1.45, type: "spring", stiffness: 500, damping: 14 } } }}
      />
    </motion.svg>
  )
}

/* ---- the playground ------------------------------------------------------- */

// LinkedIn isn't in the free icon set any more; this is the Material Design one
const LINKEDIN =
  "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"

const ICONS: Record<string, string> = {
  Instagram: siInstagram.path,
  YouTube: siYoutube.path,
  LinkedIn: LINKEDIN,
  Behance: siBehance.path,
}

const CONFIG: PlaygroundConfig = {
  socials: SITE.socials.map((s) => ({
    id: s.label.toLowerCase(),
    label: s.label,
    url: s.href,
    icon: ICONS[s.label] ?? "",
    borderColor: P.glow,
    fillColor: "#1D1D1B",
    iconColor: "#F4F4F1",
    particleColors: [P.glow, P.glowLight, "#F4F4F1", "#FFFFFF"],
  })),
  physics: {
    gravityY: 1.0,
    maxPull: 110,
    launchPower: 0.215,
    respawnDelayMs: 1200,
    maxActiveStones: 3,
    stoneHitThreshold: 3.2,
    debrisHitThreshold: 5.6,
    gracePeriodMs: 650,
    impactSwellMs: 340,
    openDelayMs: 1150,
  },
  accent: P.glow,
  accentLight: P.glowLight,
  sound: true,
  height: (w) => (w < 768 ? 360 : 320),
}

function Playground() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // the game (and matter.js) loads only once the footer is near the screen;
    // the engine itself sleeps whenever it is scrolled away
    const el = root.current
    if (!el) return
    let game: Game | undefined
    let dead = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        void import("./playground/engine").then(({ mountPlayground }) => {
          if (!dead) game = mountPlayground(el, CONFIG)
        })
      },
      { rootMargin: "800px 0px" },
    )
    io.observe(el)
    return () => {
      dead = true
      io.disconnect()
      game?.destroy()
    }
  }, [])

  return (
    <section aria-label="A small game: knock down my social links with a slingshot" className="relative z-10 mt-[5vh] md:mt-[3vh]">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pb-4 md:px-[3vw]">
        <p className="label text-paper/55">
          Knock my socials down <span className="text-paper/35">or just <span className="[@media(pointer:coarse)]:hidden">click</span><span data-skip="" className="hidden [@media(pointer:coarse)]:inline">tap</span> them</span>
        </p>
      </div>

      <div ref={root} className="af relative h-[300px] w-full overflow-hidden border-y border-paper/10 bg-night md:h-[320px]">
        <canvas data-af="canvas" data-native-cursor="" aria-label="Slingshot game: pull the stone back and let go to knock down my social links" />
        <div data-af="toast" data-skip="" className="af-toast" role="status" aria-live="polite">
          <a data-af="toast-link" href="#" target="_blank" rel="noopener noreferrer" className="af-toast__link">
            <span className="af-toast__star">★</span>
            <span data-af="toast-text" />
          </a>
          <button type="button" data-af="toast-close" className="af-toast__close" aria-label="Dismiss">
            ×
          </button>
        </div>
        <div data-af="banner" className="af-banner" aria-live="assertive">
          <div className="af-banner__card">
            <div data-af="banner-eyebrow" className="af-banner__eyebrow" />
            <div data-af="banner-title" className="af-banner__title" />
            <div data-af="banner-sub" className="af-banner__sub" />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---- the footer ----------------------------------------------------------- */

function Rise({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.span className={cn("block overflow-hidden", className)} initial="hide" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
      <motion.span className="block" variants={{ hide: { y: "100%" }, show: { y: 0, transition: { duration: 1.1, ease: EXPO, delay } } }}>
        {children}
      </motion.span>
    </motion.span>
  )
}

/**
 * The last screen: one question, one way to answer it, the signature the
 * line has been heading for all along, and a small game to end on.
 * `threaded` means the page's line will draw the signature.
 */
export function Footer({ threaded = false, compact = false }: { threaded?: boolean; compact?: boolean }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
    } catch {
      /* the mailto link still works */
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <footer id="contact" className="relative overflow-hidden rounded-t-[2.5rem] bg-night text-paper">
      <div className={cn("px-4 md:px-[3vw]", compact ? "pt-[9vh]" : "pt-[8vh]")}>
        <h2 className={cn("relative z-10 text-[12vw] leading-[0.9] tracking-[-0.05em]", compact ? "md:text-[5vw]" : "md:text-[6.4vw]")}>
          <Rise className="f-narrow font-[300]">Got a</Rise>
          <Rise className="pb-[0.08em] md:ml-[16vw]" delay={0.08}>
            <span data-anchor="contact-idea" className="grain-text f-wide inline-block font-[850] tracking-[-0.045em]">
              wild idea?
            </span>
          </Rise>
        </h2>

        <div className="relative z-10 mt-10 flex flex-col gap-10 md:mt-8 md:flex-row md:items-end md:justify-between">
          <div className="md:ml-[6vw]">
            <p className="label mb-4 text-paper/50">{SITE.availability}</p>
            <Magnetic
              onClick={copy}
              className="roll-host group relative flex h-16 items-center gap-4 overflow-hidden rounded-full bg-accent pl-6 pr-2 text-[clamp(16px,2vw,26px)] font-[650] tracking-[-0.03em] text-accent-ink md:h-20 md:pl-8"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={copied ? "c" : "e"} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.35, ease: EXPO }}>
                  {copied ? "Copied, talk soon ✓" : <RollText text={SITE.email} />}
                </motion.span>
              </AnimatePresence>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-accent transition-transform duration-500 group-hover:-rotate-6 md:h-16 md:w-16">
                <svg viewBox="0 0 24 24" className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="8" y="8" width="12" height="12" rx="3" />
                  <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                </svg>
              </span>
            </Magnetic>
            <a href={SITE.resume} target="_blank" rel="noopener" className="mt-3 flex h-14 w-fit items-center gap-3 rounded-full border-2 border-accent bg-night px-6 text-[16px] font-[620] tracking-[-0.02em] text-accent transition-colors duration-300 hover:bg-accent hover:text-accent-ink md:h-16 md:px-8 md:text-[19px]">
              Download my resume
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div data-anchor="signature" className={cn("relative w-[60vw] self-end md:mr-[2vw]", compact ? "md:w-[18vw]" : "md:w-[26vw]")} style={{ aspectRatio: `${SIG.w} / ${SIG.h}` }}>
            {threaded ? null : <SelfSignature />}
            <span className="sr-only">Signed, {SITE.first}</span>
          </div>
        </div>
      </div>

      {compact ? <div className="h-[6vh]" /> : <Playground />}

      <div className="label relative z-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-6 text-paper/50 md:px-[3vw]">
        <span>© 2026 {SITE.name}</span>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {SITE.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer" className="roll-host -my-4 inline-block py-4 text-[13px] text-paper/80 transition-colors hover:text-accent">
                <RollText text={s.label} />
              </a>
            </li>
          ))}
        </ul>
        <button type="button" onClick={scrollToTop} className="roll-host text-paper hover:text-accent">
          <RollText text="Back to top ↑" />
        </button>
      </div>
    </footer>
  )
}
