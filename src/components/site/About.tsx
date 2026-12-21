import { motion } from "framer-motion"
import { type ReactNode } from "react"
import { EXPO } from "@/lib/motion"
import { SITE } from "@/data/site"
import { cn } from "@/lib/utils"

/**
 * Who I am, in four lines. Each line slides in from a side, out of focus,
 * and settles sharp, so you read it as it arrives.
 */
function Line({ children, from, delay = 0, className }: { children: ReactNode; from: "left" | "right"; delay?: number; className?: string }) {
  return (
    <motion.span
      className={cn("block", className)}
      initial={{ opacity: 0, x: from === "left" ? "-14vw" : "14vw", filter: "blur(14px)" }}
      whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 1.25, ease: EXPO, delay }}
    >
      {children}
    </motion.span>
  )
}

const FACTS = [
  { k: "Open to", v: SITE.openTo },
  { k: "Making now", v: "WildRoam, an open-world game" },
  { k: "How I start", v: "User flows and edge cases first, screens after" },
]

export function About() {
  return (
    <section id="about" className="relative overflow-hidden pb-[18vh] pt-[16vh] md:pb-[24vh] md:pt-[20vh]">
      <div className="relative z-10 px-4 md:px-[3vw]">
        <p className="label mb-8 text-muted md:mb-10">About</p>
        <h2 className="text-[9.6vw] font-[640] leading-[1] tracking-[-0.05em] md:text-[5vw]">
          <Line from="left">
            Hi, I&apos;m {SITE.first}
            {/* no alt: it sits right after the name, and would read "Siddhesh Siddhesh" */}
            {/* a portrait like a sticker on the line: it rises above the words so the lines keep their spacing */}
            <span className="relative mx-[0.16em] inline-block h-[0.8em] w-[1.5em] align-[-0.08em]">
              <span
                data-anchor="about-avatar"
                className="absolute bottom-[-0.1em] left-0 block h-[1.9em] w-[1.5em] -rotate-[5deg] overflow-hidden rounded-[0.16em] bg-white shadow-[0_18px_40px_-18px_rgba(0,0,0,.45)] ring-[0.05em] ring-white transition-transform duration-700 ease-[var(--ease-expo)] hover:rotate-0"
              >
                <img loading="lazy" decoding="async" src="/me.jpg" alt="" width={800} height={1000} className="absolute inset-0 h-full w-full object-cover" />
              </span>
            </span>
            ,
          </Line>
          <Line from="right" delay={0.05} className="md:pl-[12vw]">
            a design student at <span className="f-wide font-[300]">IIT Roorkee</span>
          </Line>
          <Line from="left" delay={0.1} className="md:pl-[4vw]">
            who plans the flows behind the screens,
          </Line>
          <Line from="right" delay={0.15} className="md:pl-[20vw]">
            until the whole thing{" "}
            <span data-anchor="about-clicks" className="grain-text f-wide inline-block font-[850]">
              clicks.
            </span>
          </Line>
        </h2>

        <motion.dl
          className="mt-14 grid gap-6 sm:grid-cols-3 md:ml-[20vw] md:mt-20 md:max-w-[62vw]"
          initial="hide"
          whileInView="show"
          viewport={{ once: true, amount: 0.6 }}
          transition={{ staggerChildren: 0.08 }}
        >
          {FACTS.map((f) => (
            <motion.div
              key={f.k}
              className="border-t border-ink/15 pt-3"
              variants={{ hide: { opacity: 0, y: 14, filter: "blur(6px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.9, ease: EXPO } } }}
            >
              <dt className="label text-muted">{f.k}</dt>
              <dd className="mt-1.5 text-[16px] font-[520] leading-snug tracking-[-0.01em]">{f.v}</dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>
    </section>
  )
}
