import { motion } from "framer-motion"
import { PageLink } from "./PageLink"
import { InlinePic } from "./InlinePic"
import { PROJECTS } from "@/data/projects"
import { EXPO } from "@/lib/motion"

/**
 * After the highlights: everything else, in one big link. The choice between
 * kinds of work is made in the hero, so it isn't asked again here.
 */
export function Choose() {
  const rest = PROJECTS.filter((p) => p.cover && !p.featured).slice(0, 4)
  return (
    <section id="choose" aria-labelledby="choose-h" className="relative z-[6] flex min-h-[70svh] flex-col justify-center bg-paper px-4 py-[12vh] md:px-[3vw]">
      <p id="choose-h" className="label text-muted">
        There's more
      </p>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, ease: EXPO }}
      >
        <PageLink to="/work" label="All work" data-cursor="See them all" className="group mt-5 block w-fit text-left text-[9.6vw] font-[760] leading-[1.06] tracking-[-0.05em] md:text-[6vw]">
          See all {PROJECTS.length} projects
          <span className="ml-[0.12em] hidden whitespace-nowrap md:inline">
            {rest.map((p) => (
              <InlinePic key={p.slug} src={p.cover} tint={p.tint} className="!mx-[0.05em]" />
            ))}
          </span>{" "}
          <span className="inline-block transition-transform duration-500 group-hover:-rotate-45">→</span>
        </PageLink>
      </motion.div>
      {/* the side work, one step away from the main work */}
      <PageLink
        to="/play"
        label="Extras"
        className="group mt-[5vh] inline-flex w-fit items-center gap-3 text-[18px] font-[600] tracking-[-0.02em] text-ink/60 transition-colors hover:text-ink md:text-[22px]"
      >
        <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-accent transition-transform duration-500 group-hover:scale-110">
          <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <path d="M7 4.5v15l12-7.5z" />
          </svg>
        </span>
        Films and posters, for fun
      </PageLink>
    </section>
  )
}
