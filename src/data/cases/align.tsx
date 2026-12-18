import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import type { CaseStudy } from "./types"
import { EXPO } from "@/lib/motion"
import { Bhawans, Fixes, FoundBuilt, Journey, Market, Records, RepairBars, RepairChain, SmallThings, TypeLive } from "./align-live"

const A = "/projects/align"
const s = (n: string) => `${A}/slides/slide-${n}.webp`
const sc = (n: string) => `${A}/screens/${n}.webp`

/* ---- made for Align: three apps in their own colours, Bob keeping watch --- */

function AlignHero() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const up = useTransform(scrollYProgress, [0, 1], [60, -60])
  const down = useTransform(scrollYProgress, [0, 1], [-30, 50])
  const lanes = [
    { c: "#FFD265", ink: "#00224E", who: "Student", src: sc("student-whats-wrong"), r: -6 },
    { c: "#0794FF", ink: "#fff", who: "Technician · हिंदी", src: sc("technician-job"), r: 0 },
    { c: "#0E2DD2", ink: "#fff", who: "Supervisor", src: sc("supervisor-desk"), r: 5, wide: true },
  ]
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[2.2rem] bg-[#00224E] px-[5%] pb-[16%] pt-[7%]">
      <motion.span style={{ y: down }} className="absolute -right-[12%] -top-[22%] aspect-square w-[46%] rounded-full bg-[#0794FF]" />
      <motion.span style={{ y: up }} className="absolute -bottom-[30%] -left-[10%] aspect-square w-[44%] rounded-full bg-[#FFD265]" />
      <span className="absolute left-[46%] top-[8%] text-[#FFD265]">✦</span>
      <div className="relative flex items-end justify-center gap-[3%]">
        {lanes.map((l, i) => (
          <motion.div
            key={l.who}
            className={l.wide ? "w-[46%]" : "w-[22%]"}
            initial={{ y: 80, opacity: 0, rotate: 0 }}
            animate={{ y: 0, opacity: 1, rotate: l.r }}
            transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.5 + i * 0.12 }}
          >
            <span className="label mb-2 inline-block rounded-full px-2.5 py-1 text-[9px] md:text-[10px]" style={{ background: l.c, color: l.ink }}>
              {l.who}
            </span>
            <div className={l.wide ? "overflow-hidden rounded-[0.8rem] border-[5px] border-[#001534] bg-white" : "overflow-hidden rounded-[1.4rem] border-[5px] border-[#001534] bg-white"}>
              <img src={l.src} alt={`${l.who} screen`} className="block w-full" />
            </div>
          </motion.div>
        ))}
      </div>
      <motion.div
        className="absolute bottom-[-3%] right-[5%] w-[17%]"
        initial={{ y: "70%" }}
        animate={{ y: "8%" }}
        transition={{ duration: 1.4, ease: EXPO, delay: 1.2 }}
      >
        <motion.span
          className="absolute -left-[95%] top-[2%] whitespace-nowrap rounded-full rounded-br-none bg-[#FFFBF3] px-3 py-1.5 text-[11px] font-[650] text-[#00224E] md:text-[14px]"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 14, delay: 2.1 }}
        >
          Ravi is nearby.
        </motion.span>
        <img src={`${A}/mascot-bob.webp`} alt="Bob the beaver, Align's mascot" className="block w-full drop-shadow-[0_10px_20px_rgba(0,0,0,.35)]" />
      </motion.div>
    </div>
  )
}

function AlignBackdrop() {
  return (
    <>
      <span className="absolute -left-[14vw] top-[140vh] aspect-square w-[30vw] rounded-full bg-[#BDDDFF]/45" />
      <span className="absolute -right-[10vw] top-[420vh] aspect-square w-[26vw] rounded-full bg-[#FFD265]/35" />
      <span className="absolute -left-[8vw] top-[760vh] aspect-square w-[22vw] rounded-full bg-[#0794FF]/12" />
      <span className="absolute -right-[12vw] top-[1100vh] aspect-square w-[34vw] rounded-full bg-[#BDDDFF]/45" />
    </>
  )
}

export const align: CaseStudy = {
  slug: "align",
  intro:
    "Hostel repairs at IIT Roorkee rarely fail at the repair. They fail at finding a time when the student and the technician are both there. Align is a service with three apps, for students, technicians and supervisors, that plans each visit around both of them.",
  facts: [
    ["Team", "Shobhana Nagarkar & Siddhesh Nagawade"],
    ["Course", "DEC 301, User Interaction Project"],
    ["Guides", "Sonal Atreya & Ranjit Konkar"],
    ["Research", "36 interviews in 12 Bhawans"],
  ],
  hero: { src: s("01"), alt: "Align" },
  heroNode: <AlignHero />,
  backdrop: <AlignBackdrop />,
  skin: {
    paper: "#FFFBF3",
    paper2: "#E6F1FF",
    ink: "#00224E",
    night: "#00224E",
    accent: "#FFD265",
    accentInk: "#00224E",
    muted: "#5B6F8C",
    display: "'League Spartan Variable', sans-serif",
    titleWeight: 700,
    titleTracking: "-0.035em",
    motion: "scale",
    radius: "1.4rem",
  },
  chapters: [
    {
      id: "spark",
      a: "Things",
      b: "break",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "A few electricians, plumbers and carpenters look after many Bhawans. We had both waited days for a fan, so we started there.",
            "A repair has five steps and each one waits for the one before. The weak link is the fourth.",
          ],
        },
        { t: "custom", node: <RepairChain /> },
        { t: "quote", text: "How might we plan repairs around people's day?" },
      ],
    },
    {
      id: "looking",
      a: "Looking",
      b: "closely",
      blocks: [
        {
          t: "text",
          body: [
            "We drew the repair as a comic before designing anything. It showed what a flowchart hides: most of the time goes into people waiting for each other. Then we followed one student, Siddhi, and drew her mood through four phases.",
          ],
        },
        {
          t: "row",
          items: [
            { src: s("12"), alt: "Task analysis drawn as a hand drawn comic", caption: "Task analysis as a comic" },
            { src: s("14"), alt: "Hand drawn mood curve of a student waiting for a repair", caption: "Her mood drops at every wait" },
          ],
        },
        { t: "text", body: ["Each Bhawan runs its own system, so moving complaints online alone wouldn't help. Some already were."] },
        { t: "custom", node: <Bhawans /> },
        { t: "text", body: ["We also looked at six existing systems. Each one records and routes complaints well. None plans the visit."] },
        { t: "custom", node: <Market /> },
      ],
    },
    {
      id: "listening",
      a: "36",
      b: "conversations",
      blocks: [
        {
          t: "stats",
          items: [
            { v: "36", l: "people: 18 students, 12 supervisors, 6 technicians" },
            { v: "12", l: "Bhawans" },
            { v: "50 to 60", l: "complaints a day per Bhawan in January and July" },
          ],
        },
        {
          t: "pairs",
          heads: ["Who", "What they told us"],
          items: [
            ["Students", "The technician comes during class, and “Pending” never says **when**."],
            ["Technicians", "**Locked rooms** are the biggest problem. Second trips happen daily because the right part wasn't packed."],
            ["Supervisors", "The portal and the paper register never match. Jobs get closed over the phone, so they asked for an **OTP**."],
          ],
        },
        { t: "text", body: ["Technicians were interviewed in Hindi. Electrical, carpentry and plumbing make up most reports, so a small standard kit could save many second trips."] },
        { t: "custom", node: <RepairBars /> },
        { t: "custom", node: <SmallThings bob={`${A}/mascot-bob.webp`} />, bleed: true },
      ],
    },
    {
      id: "system",
      a: "One",
      b: "journey",
      blocks: [
        {
          t: "text",
          body: [
            "We designed one journey of ten stages instead of three separate apps. Each person only sees their part. Tap a role to follow it.",
          ],
        },
        { t: "custom", node: <Journey />, bleed: true },
        { t: "text", body: ["All three apps read the same five records, so there's never a second copy to fall out of date."] },
        { t: "custom", node: <Records />, bleed: true },
        {
          t: "row",
          items: [
            { src: s("25"), alt: "Whiteboard sketch of the ecosystem", caption: "Whiteboard first" },
            { src: s("28"), alt: "Wireframes for the student and technician apps", caption: "Wireframes: student 8 screens, technician 6" },
          ],
        },
      ],
    },
    {
      id: "voice",
      a: "A calm",
      b: "voice",
      blocks: [
        {
          t: "text",
          body: [
            "We wrote it like a good caretaker talks. “Technician dispatched to your location” became **“Ravi is nearby.”** Each app has its own colour so you know whose screen it is, and the technician app is Hindi first.",
          ],
        },
        {
          t: "palette",
          items: [
            { hex: "#FFD265", name: "Yellow", use: "student" },
            { hex: "#0794FF", name: "Azure", use: "technician" },
            { hex: "#0E2DD2", name: "Royal", use: "supervisor" },
            { hex: "#00224E", name: "Navy", use: "text" },
            { hex: "#BDDDFF", name: "Sky", use: "panels" },
            { hex: "#FFFBF3", name: "Cream", use: "page" },
          ],
        },
        { t: "custom", node: <TypeLive /> },
        {
          t: "row",
          items: [
            { src: `${A}/mascot-sheet.webp`, alt: "Bob the beaver in many poses", caption: "Bob, our mascot" },
            { src: `${A}/icon-sheet.webp`, alt: "Hand drawn icons of a tube light, switchboard, tap, door and toolbox", caption: "Icons a student can point at" },
          ],
        },
      ],
    },
    {
      id: "apps",
      a: "Three",
      b: "apps",
      blocks: [
        { t: "text", body: ["**Student.** Tap the broken thing on a drawing of your room, say what it's doing, and pick the hours you're free. You close the job yourself with a code."] },
        {
          t: "phones",
          caption: "Student app",
          items: [
            { src: sc("student-signin"), alt: "Student app sign in", caption: "Sign in" },
            { src: sc("student-home"), alt: "Student app home", caption: "Home" },
            { src: sc("student-whats-wrong"), alt: "Student app: point at what is broken", caption: "What's wrong?" },
            { src: sc("student-pick-slot"), alt: "Student app: pick free time slots", caption: "Free hours" },
            { src: sc("student-review"), alt: "Student app review", caption: "Review" },
            { src: sc("student-complaint-detail"), alt: "Student app: track the repair", caption: "Track it" },
          ],
        },
        { t: "text", body: ["**Technician.** Hindi first, big buttons, little typing. A morning checklist for the bag, and the job only closes with the student's code."] },
        {
          t: "phones",
          caption: "Technician app, Hindi first",
          items: [
            { src: sc("technician-staff-login"), alt: "Technician app staff login", caption: "Staff number" },
            { src: sc("technician-jobs"), alt: "Technician app jobs list", caption: "Today's jobs" },
            { src: sc("technician-job"), alt: "Technician app job", caption: "The job" },
            { src: sc("technician-job-details"), alt: "Technician app job details", caption: "Details" },
            { src: sc("technician-working"), alt: "Technician app working", caption: "Working" },
            { src: sc("technician-completion-code"), alt: "Technician app completion code", caption: "Close" },
          ],
        },
        { t: "text", body: ["**Supervisor.** One desk for every open job, a forecast of the week, and disputes settled within 48 hours."] },
        {
          t: "strip",
          caption: "Supervisor desk",
          items: [
            { src: sc("supervisor-desk"), alt: "Supervisor desk", caption: "The desk" },
            { src: sc("supervisor-forecast"), alt: "Supervisor forecast", caption: "The week ahead" },
            { src: sc("supervisor-review"), alt: "Supervisor review and merge", caption: "Merge repeats" },
            { src: sc("supervisor-blocked"), alt: "Supervisor blocked jobs", caption: "Blocked jobs" },
            { src: sc("supervisor-disputes"), alt: "Supervisor disputes", caption: "Disputes" },
          ],
        },
        {
          t: "links",
          items: [
            { label: "Student app", href: "https://student-hm.vercel.app", note: "live" },
            { label: "Technician app", href: "https://technician-hm.vercel.app", note: "Hindi" },
            { label: "Supervisor desk", href: "https://supervisor-hm.vercel.app", note: "desktop" },
          ],
        },
      ],
    },
    {
      id: "break",
      a: "Go break",
      b: "it",
      blocks: [
        { t: "text", body: ["Six people used it while we watched. Most of what they hit was effort: too much typing, too few choices."] },
        { t: "custom", node: <Fixes slide={s} />, bleed: true },
        { t: "note", text: "six people is a small group, so we treat this as a sign, not proof." },
      ],
    },
    {
      id: "learned",
      a: "Found it,",
      b: "built it",
      blocks: [
        { t: "custom", node: <FoundBuilt />, bleed: true },
        {
          t: "text",
          body: [
            "It's still a prototype. Alerts, location and the institute's records aren't connected, and the forecast uses rough numbers from supervisors. The next step would be a semester long trial in one Bhawan, counting second trips, waiting time and reopened jobs.",
            "The most useful work happened before any screen. The comic and the Hindi interviews turned “a better complaint form” into “a better plan for a visit”.",
          ],
        },
      ],
    },
  ],
  credits: "Shobhana Nagarkar & Siddhesh Nagawade. Guided by Sonal Atreya & Ranjit Konkar, Department of Design, IIT Roorkee",
}
