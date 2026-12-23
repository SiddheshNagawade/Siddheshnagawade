import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import type { CaseStudy } from "./types"
import { EXPO } from "@/lib/motion"
import { BobLines, Bhawans, Clip, Fixes, FoundBuilt, GoesWrong, Journey, Market, Records, RepairBars, RepairChain, SmallThings, ThreeSides, TypeLive } from "./align-live"

const A = "/projects/align"
const s = (n: string) => `${A}/slides/slide-${n}.webp`
const lv = (n: string) => `${A}/live/${n}.webp`

/* ---- made for Align: three apps in their own colours, Bob keeping watch --- */

function AlignHero() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const up = useTransform(scrollYProgress, [0, 1], [60, -60])
  const down = useTransform(scrollYProgress, [0, 1], [-30, 50])
  const lanes = [
    { c: "#FFD265", ink: "#00224E", who: "Student", src: lv("student-whatswrong"), r: -6 },
    { c: "#0794FF", ink: "#fff", who: "Technician · हिंदी", src: lv("technician-job"), r: 0 },
    { c: "#0E2DD2", ink: "#fff", who: "Supervisor", src: lv("supervisor-desk"), r: 5, wide: true },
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
              <img loading="lazy" decoding="async" src={l.src} alt={`${l.who} screen`} className="block w-full" />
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
        <img loading="lazy" decoding="async" src={`${A}/mascot-bob.webp`} alt="Bob the beaver, Align's mascot" className="block w-full drop-shadow-[0_10px_20px_rgba(0,0,0,.35)]" />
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
    ["Built", "3 working apps from 83 Figma screens"],
    ["Live", "student-hm.vercel.app, technician-hm.vercel.app, supervisor-hm.vercel.app"],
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
        {
          t: "custom",
          node: (
            <p className="f-wide max-w-[20em] text-[8vw] font-[300] leading-[1.05] tracking-[-0.04em] md:ml-[12%] md:text-[min(3vw,40px)]">
              “How might we plan repairs around people's day?”
            </p>
          ),
        },
      ],
    },
    {
      id: "looking",
      a: "Looking",
      b: "closely",
      blocks: [
        {
          t: "text",
          body: ["We drew one repair as a comic before designing anything. Most of the panels are people waiting for each other: a missed call in class, a register, a second visit."],
        },
        { t: "img", src: `${A}/research/comic.webp`, alt: "Hand drawn comic of a student reporting a broken fan and waiting for the technician", caption: "Task analysis, drawn as a comic" },
        {
          t: "text",
          body: ["Then we followed one student, Siddhi, and drew her mood. It drops at every wait and peaks when the technician finally explains the work."],
        },
        { t: "img", src: `${A}/research/mood.webp`, alt: "Hand drawn curve of a student's mood from reporting a problem to the repair", caption: "Her mood through one repair" },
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
        { t: "text", body: ["Bob speaks in each app, in a few words. On the technician app he speaks Hindi."] },
        { t: "custom", node: <BobLines /> },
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
        {
          t: "text",
          body: [
            "**Student.** Tap the broken thing on a drawing of your room, say what it's doing, and pick the hours you're free. Pointing works even when you don't know the name of the part.",
          ],
        },
        {
          t: "custom",
          node: (
            <div className="mx-auto w-[62%] md:w-[48%]">
              <Clip src={`${A}/motion/student-report-sent.mp4`} alt="Sending a report: Bob stacks logs, then a paper plane flies off" />
            </div>
          ),
        },
        {
          t: "strip",
          tall: true,
          caption: "Student app, from report to repair",
          items: [
            { src: lv("student-home"), alt: "Student app home", caption: "Home" },
            { src: lv("student-whatswrong"), alt: "Student app: tap what is broken", caption: "What broke?" },
            { src: lv("student-slot"), alt: "Student app: pick a free time", caption: "When you're free" },
            { src: lv("student-review"), alt: "Student app: ticket style review", caption: "Check it" },
            { src: lv("student-detail"), alt: "Student app: repair timeline", caption: "Track it" },
            { src: lv("student-near"), alt: "Student app: Ravi is nearby", caption: "Ravi is nearby" },
            { src: lv("student-closed"), alt: "Student app: closed receipt with a stamp", caption: "Closed" },
          ],
        },
        {
          t: "text",
          body: [
            "**Technician.** Hindi first, big buttons, little typing. The day starts with a bag check, because second trips came from missing parts. A job closes only with the student's four digit code. A tab bar sits on every screen because testers kept getting lost.",
          ],
        },
        {
          t: "custom",
          node: (
            <div className="mx-auto w-[62%] md:w-[48%]">
              <Clip src={`${A}/motion/tech-job-closed.mp4`} alt="Technician types the student's code 4729 and the job closes" />
            </div>
          ),
        },
        {
          t: "strip",
          tall: true,
          caption: "Technician app, Hindi first",
          items: [
            { src: lv("technician-bag"), alt: "Technician app: morning bag checklist", caption: "Morning bag" },
            { src: lv("technician-jobs"), alt: "Technician app: today's jobs", caption: "Today's jobs" },
            { src: lv("technician-job"), alt: "Technician app: one job with the room number large", caption: "The job" },
            { src: lv("technician-working"), alt: "Technician app: working timer and photos", caption: "Working" },
            { src: lv("technician-code"), alt: "Technician app: ask the student for the code", caption: "Ask for the code" },
          ],
        },
        {
          t: "text",
          body: [
            "**Supervisor.** One desk for every open job. The forecast warns when a day has more jobs than people, and moves the extra ones in one tap. Rules are written as sentences with words you can change.",
          ],
        },
        { t: "custom", node: <Clip wide src={`${A}/motion/supervisor-forecast-move.mp4`} alt="Supervisor forecast: two jobs move from Tuesday to Monday" /> },
        {
          t: "strip",
          caption: "Supervisor desk",
          items: [
            { src: lv("supervisor-desk"), alt: "Supervisor desk", caption: "Three things need you" },
            { src: lv("supervisor-blockedOne"), alt: "Supervisor: one blocked job with a part quote", caption: "Blocked on a part" },
            { src: lv("supervisor-rules"), alt: "Supervisor rules written as sentences", caption: "Rules as sentences" },
          ],
        },
        { t: "text", body: ["The closing code is where the three apps meet. Here is the same job from each side."] },
        { t: "custom", node: <ThreeSides />, bleed: true },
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
      id: "linked",
      a: "Linked",
      b: "up",
      blocks: [
        {
          t: "text",
          lead: true,
          body: ["Testing a visit used to need one of us pretending to be the technician. So we linked the three apps."],
        },
        {
          t: "steps",
          items: [
            { k: "A student reports", d: "The photo, the note and the free hours land on the supervisor's desk." },
            { k: "The supervisor accepts", d: "It becomes the technician's next job, with everything the student wrote." },
            { k: "The technician moves", d: "Each step shows up on the student's screen while it is open." },
          ],
        },
        {
          t: "row",
          items: [
            { src: lv("student-sent"), alt: "Student app: the report has been sent", caption: "Student: sent" },
            { src: lv("technician-jobs"), alt: "Technician app: today's jobs in Hindi", caption: "Technician: today's jobs" },
            { src: lv("student-near"), alt: "Student app: Ravi is nearby", caption: "Student: Ravi is nearby" },
          ],
        },
        {
          t: "text",
          body: [
            "All three apps share one set of buttons, icons, sounds and page moves. A fix made once goes to all three, so a fourth app for another role would start with most of its parts ready.",
          ],
        },
      ],
    },
    {
      id: "judgement",
      a: "Where we",
      b: "stepped in",
      blocks: [
        {
          t: "text",
          body: ["We designed every screen in Figma and AI wrote the code from it. The first build came back quickly and didn't look like our design, so we sent it back with a list of every screen and drawing to check against."],
        },
        {
          t: "pairs",
          heads: ["What the AI built", "What we changed, and why"],
          items: [
            ["Its own versions of our hand drawn objects", "Our drawings, exactly as they are in Figma. They are what people point at"],
            ["A phone frame inside the phone screen", "Full screen, like any app on the phone"],
            ["Extra blob characters around the screens", "Taken out. Bob is the only one who talks"],
            ["Pages that scrolled and bounced like a website", "The screen stays still, and the buttons stay within reach"],
          ],
        },
      ],
    },
    {
      id: "wrong",
      a: "When it",
      b: "goes wrong",
      blocks: [
        {
          t: "text",
          body: [
            "The happy path was the easy part. Most of what people told us was about the visit failing. Pick a problem to see what we heard and the screen that answers it.",
          ],
        },
        { t: "custom", node: <GoesWrong />, bleed: true },
        {
          t: "note",
          text: "one gap: if none of the student's hours fit, the app has no answer yet. That would be the next thing to design.",
        },
      ],
    },
    {
      id: "break",
      a: "Go break",
      b: "it",
      blocks: [
        { t: "text", body: ["Six people used it while we watched. Most of what they hit was effort: too much typing, too few choices."] },
        { t: "custom", node: <Fixes />, bleed: true },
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
            "The apps work end to end on sample data. Alerts, location and the institute's records aren't connected yet, and the forecast uses rough numbers from supervisors. The next step would be a semester long trial in one Bhawan, counting second trips, waiting time and reopened jobs.",
            "The most useful work happened before any screen. The comic and the Hindi interviews turned “a better complaint form” into “a better plan for a visit”.",
          ],
        },
      ],
    },
  ],
  credits: "Shobhana Nagarkar & Siddhesh Nagawade. Guided by Sonal Atreya & Ranjit Konkar, Department of Design, IIT Roorkee",
}
