import { useLazyVideo } from "@/lib/video"
import { AnimatePresence, motion } from "framer-motion"
import { useRef, useState } from "react"
import { EXPO } from "@/lib/motion"
import { cn } from "@/lib/utils"

/* Live versions of Align's slides: same facts, but you can poke them. */

const NAVY = "#00224E"
const ROYAL = "#0E2DD2"
const AZURE = "#0794FF"
const SKY = "#BDDDFF"
const YELLOW = "#FFD265"
const CREAM = "#FFFBF3"
const CORAL = "#B8530A" // Align's own warning colour (ember)

const buzz = () => {
  try {
    navigator.vibrate?.(6)
  } catch {
    /* ok */
  }
}

const inView = { initial: "off", whileInView: "on", viewport: { once: true, amount: 0.35 } } as const

/* ---- 1. the chain that breaks at "find a time" ---------------------------- */

export function RepairChain() {
  const steps = ["Report", "Assign", "Call", "Find a time", "Visit"]
  const why = ["You're in class when he arrives", "You're asleep after a late lab", "You miss a call from an unknown number", "Two students report the same thing and never know"]
  return (
    <motion.div {...inView} className="w-full">
      <div className="relative flex items-center">
        {steps.map((s, i) => {
          const broken = i === 3
          return (
            <motion.div
              key={s}
              className="relative -ml-[2.5%] flex-1 first:ml-0"
              variants={{ off: { opacity: 0, y: 20 }, on: { opacity: 1, y: 0, x: broken ? 0 : 0 } }}
              transition={{ duration: 0.7, ease: EXPO, delay: i * 0.12 }}
            >
              <motion.div
                className="aspect-[2.3/1] rounded-full border-[6px] md:border-[10px]"
                style={{ borderColor: broken ? CORAL : i < 3 ? [NAVY, ROYAL, NAVY][i] : NAVY }}
                variants={broken ? { off: { rotate: 0 }, on: { rotate: [0, 0, -6], y: [0, 0, 6] } } : undefined}
                transition={broken ? { duration: 1.6, times: [0, 0.6, 1], delay: 0.9 } : undefined}
              />
              <p className={cn("mt-3 text-center text-[11px] font-[600] md:text-[15px]", broken && "text-[#B8530A]")}>{s}</p>
            </motion.div>
          )
        })}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-2 md:mt-10 md:grid-cols-4 md:gap-3">
        {why.map((w, i) => (
          <motion.p
            key={w}
            variants={{ off: { opacity: 0, y: -10 }, on: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.6, ease: EXPO, delay: 1.5 + i * 0.1 }}
            className="rounded-2xl border border-[#B8530A]/40 bg-white/70 px-4 py-3 text-[13px] leading-snug md:text-[14px]"
          >
            {w}
          </motion.p>
        ))}
      </div>
    </motion.div>
  )
}

/* ---- 2. every Bhawan runs its own system ---------------------------------- */

export function Bhawans() {
  const list = [
    { n: "Jawahar", how: "Campus web portal", note: "Students still walk to the office for urgent or shared problems.", c: YELLOW },
    { n: "VK", how: "Campus web portal", note: "Quick to log, but no visible response for up to a day.", c: SKY },
    { n: "Aravali", how: "Paper register", note: "Every complaint is handwritten.", c: YELLOW },
    { n: "Himalaya", how: "Ask the attendant", note: "The attendant fills in the form for you.", c: SKY },
  ]
  const [on, setOn] = useState(0)
  return (
    <div className="w-full rounded-[1.6rem] p-5 text-white md:p-8" style={{ background: ROYAL }}>
      <div className="grid grid-cols-4 gap-2 md:gap-5">
        {list.map((b, i) => (
          <button
            key={b.n}
            type="button"
            onMouseEnter={() => setOn(i)}
            onClick={() => {
              setOn(i)
              buzz()
            }}
            className="group text-left"
          >
            <motion.span
              className="grid aspect-square place-items-center rounded-full text-[12px] font-[700] md:text-[20px]"
              style={{ background: b.c, color: NAVY }}
              animate={{ scale: on === i ? 1 : 0.86, opacity: on === i ? 1 : 0.7 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              {b.n}
            </motion.span>
          </button>
        ))}
      </div>
      <div className="mt-5 min-h-[64px] md:mt-7">
        <AnimatePresence mode="wait">
          <motion.div key={on} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <p className="label text-[#FFD265]">{list[on].how}</p>
            <p className="mt-1 text-[15px] md:text-[18px]">{list[on].note}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---- 3. six systems, none plans the visit ---------------------------------- */

export function Market() {
  const rows = [
    ["IIT Kanpur Campus Care", "A photo helps when a student can't name the fault"],
    ["SpaceBasic", "Role based views, focused on maintenance"],
    ["FretBox", "A visible lifecycle and a way to dispute a closure"],
    ["IIT Delhi BHM", "Doesn't overload the student"],
    ["IIIT Delhi Facility Mgmt", "Closes only after the user confirms"],
    ["IIT Madras Engineering Unit", "Fixed categories instead of free text"],
  ]
  return (
    <motion.div {...inView} className="w-full">
      <div className="grid grid-cols-[1fr_auto] gap-x-4 border-b-2 pb-2 text-[11px] uppercase tracking-wide opacity-60" style={{ borderColor: NAVY }}>
        <span>System · what it does well</span>
        <span>Plans the visit?</span>
      </div>
      {rows.map(([n, good], i) => (
        <motion.div
          key={n}
          variants={{ off: { opacity: 0, x: -16 }, on: { opacity: 1, x: 0 } }}
          transition={{ duration: 0.6, ease: EXPO, delay: i * 0.07 }}
          className="grid grid-cols-[1fr_auto] items-center gap-x-4 border-b border-[#00224E]/15 py-3"
        >
          <div>
            <p className="text-[15px] font-[600] md:text-[17px]">{n}</p>
            <p className="text-[13px] opacity-65">{good}</p>
          </div>
          <motion.span
            variants={{ off: { scale: 0 }, on: { scale: 1 } }}
            transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.6 + i * 0.08 }}
            className="grid h-8 w-8 place-items-center rounded-full text-[14px] font-[700]"
            style={{ background: "#F6E3D3", color: CORAL }}
          >
            ✕
          </motion.span>
        </motion.div>
      ))}
    </motion.div>
  )
}

/* ---- 4. what breaks most --------------------------------------------------- */

export function RepairBars() {
  const rows = [
    { n: "Electrical", v: 10, f: "Regulators, sockets", c: ROYAL },
    { n: "Carpentry", v: 7, f: "Locks, almirah hinges", c: "#3D5BE0" },
    { n: "Plumbing", v: 5, f: "Spindles, drains", c: AZURE },
    { n: "Civil", v: 2, f: "Tiles, wall damage", c: SKY },
  ]
  return (
    <motion.div {...inView} className="w-full">
      {rows.map((r, i) => (
        <div key={r.n} className="grid grid-cols-[88px_1fr] items-center gap-3 py-2 md:grid-cols-[120px_1fr_200px]">
          <span className="text-[13px] font-[600] md:text-[15px]">{r.n}</span>
          <div className="relative h-7 rounded-full bg-[#00224E]/8">
            <motion.div
              className="flex h-full items-center justify-end rounded-full pr-3 text-[12px] font-[700]"
              style={{ background: r.c, color: i < 2 ? "#fff" : NAVY }}
              variants={{ off: { width: "0%" }, on: { width: `${r.v * 10}%` } }}
              transition={{ duration: 1.1, ease: EXPO, delay: i * 0.1 }}
            >
              {r.v}
            </motion.div>
          </div>
          <span className="col-start-2 -mt-1 text-[12px] opacity-60 md:col-start-auto md:mt-0 md:text-[13px]">{r.f}</span>
        </div>
      ))}
      <p className="mt-3 text-[11px] uppercase tracking-wide opacity-50">Reports by type, from our interviews</p>
    </motion.div>
  )
}

/* ---- 5. the small things --------------------------------------------------- */

export function SmallThings({ bob }: { bob: string }) {
  const items = [
    { v: "45 min", l: "wait for an escort. Male technicians can't enter women's hostels alone.", c: YELLOW },
    { v: "48 to 72 h", l: "for special parts to arrive from the store", c: AZURE },
    { v: "Masked", l: "Students want in app alerts or masked numbers, not direct calls", c: YELLOW },
    { v: "No jet rods", l: "or tile cutters in the technicians' kit", c: SKY },
    { v: "Exam weeks", l: "Unplanned visits end at a closed door", c: SKY },
  ]
  const [flip, setFlip] = useState<number | null>(null)
  return (
    <div className="relative w-full overflow-hidden rounded-[1.6rem] p-5 text-white md:p-10" style={{ background: NAVY }}>
      <div className="grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-3 md:gap-x-10 md:gap-y-10">
        {items.map((it, i) => (
          <motion.button
            type="button"
            key={it.v}
            onMouseEnter={() => setFlip(i)}
            onMouseLeave={() => setFlip(null)}
            onClick={() => {
              setFlip(flip === i ? null : i)
              buzz()
            }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EXPO, delay: i * 0.08 }}
            className="text-left"
          >
            <motion.p className="text-[26px] font-[700] leading-none tracking-[-0.02em] md:text-[40px]" style={{ color: it.c }} animate={{ x: flip === i ? 6 : 0 }}>
              {it.v}
            </motion.p>
            <p className="mt-2 text-[13px] leading-snug text-white/75 md:text-[15px]">{it.l}</p>
          </motion.button>
        ))}
        <motion.img
          src={bob}
          alt="Bob the beaver"
          className="col-span-2 mx-auto w-[46%] md:col-span-1 md:w-[70%]"
          animate={{ rotate: flip === null ? 0 : -8, y: flip === null ? 0 : -6 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
        />
      </div>
    </div>
  )
}

/* ---- 6. one connected journey ---------------------------------------------- */

const LANES = [
  { id: "student", n: "Student", c: YELLOW },
  { id: "supervisor", n: "Supervisor", c: ROYAL },
  { id: "system", n: "System", c: NAVY },
  { id: "technician", n: "Technician", c: AZURE },
] as const
const STAGES: { n: string; lane: (typeof LANES)[number]["id"] }[] = [
  { n: "Report", lane: "student" },
  { n: "Free hours", lane: "student" },
  { n: "Verify", lane: "supervisor" },
  { n: "Assign", lane: "system" },
  { n: "Pack the bag", lane: "technician" },
  { n: "Travel", lane: "technician" },
  { n: "Arrival alert", lane: "system" },
  { n: "Repair", lane: "technician" },
  { n: "Student's code", lane: "student" },
  { n: "Close", lane: "system" },
]

export function Journey() {
  const [lane, setLane] = useState<string | null>(null)
  const [stage, setStage] = useState<number | null>(null)
  const W = 1000
  const H = 300
  const ly = (id: string) => 40 + LANES.findIndex((l) => l.id === id) * 72
  const pts = STAGES.map((s, i) => [60 + i * ((W - 120) / 9), ly(s.lane)] as const)
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")
  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap gap-2">
        {LANES.map((l) => (
          <button
            key={l.id}
            type="button"
            onMouseEnter={() => setLane(l.id)}
            onMouseLeave={() => setLane(null)}
            onClick={() => {
              setLane(lane === l.id ? null : l.id)
              buzz()
            }}
            className="rounded-full border px-3 py-1.5 text-[12px] font-[600] transition-colors md:text-[13px]"
            style={{ borderColor: l.c, background: lane === l.id ? l.c : "transparent", color: lane === l.id ? (l.id === "student" ? NAVY : "#fff") : NAVY }}
          >
            {l.n}
          </button>
        ))}
      </div>
      <div className="hidden rounded-[1.4rem] bg-white/70 ring-1 ring-[#00224E]/10 md:block">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full">
          {LANES.map((l) => (
            <g key={l.id} opacity={lane && lane !== l.id ? 0.35 : 1}>
              <rect x={0} y={ly(l.id) - 30} width={W} height={60} fill={l.c} opacity={0.08} />
            </g>
          ))}
          <motion.path d={d} fill="none" stroke={NAVY} strokeWidth={2} strokeOpacity={0.35} initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.2, ease: "easeInOut" }} />
          {pts.map(([x, y], i) => {
            const s = STAGES[i]
            const c = LANES.find((l) => l.id === s.lane)!.c
            const dim = lane && lane !== s.lane
            const hot = stage === i
            return (
              <motion.g
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: dim ? 0.25 : 1, scale: 1 }}
                animate={{ opacity: dim ? 0.25 : 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.2, type: "spring", stiffness: 260, damping: 18 }}
                style={{ transformOrigin: `${x}px ${y}px`, cursor: "pointer" }}
                onMouseEnter={() => setStage(i)}
                onMouseLeave={() => setStage(null)}
              >
                <circle cx={x} cy={y} r={hot ? 22 : 17} fill={c} stroke="#fff" strokeWidth={3} style={{ transition: "r .2s" }} />
                <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={s.lane === "student" ? NAVY : "#fff"}>
                  {String(i + 1).padStart(2, "0")}
                </text>
                <text x={x} y={y + 36} textAnchor="middle" fontSize={12} fill={NAVY} fontWeight={hot ? 700 : 500}>
                  {s.n}
                </text>
              </motion.g>
            )
          })}
        </svg>
      </div>
      {/* on a phone the ten stages read top to bottom, each in its owner's colour */}
      <ol className="grid gap-1.5 md:hidden">
        {STAGES.map((s, i) => {
          const l = LANES.find((x) => x.id === s.lane)!
          return (
            <motion.li
              key={s.n}
              animate={{ opacity: lane && lane !== s.lane ? 0.3 : 1 }}
              className="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2 ring-1 ring-[#00224E]/10"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-[700]" style={{ background: l.c, color: s.lane === "student" ? NAVY : "#fff" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-[15px] font-[600]">{s.n}</span>
              <span className="label ml-auto opacity-55">{l.n}</span>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}

/* ---- 7. five records ------------------------------------------------------- */

export function Records() {
  const sats = [
    { n: "Place", d: "A room, a washroom, a block", who: "Technician, supervisor", x: 18, y: 18 },
    { n: "Person", d: "A student, worker or warden", who: "Student, supervisor", x: 82, y: 18 },
    { n: "Visit", d: "Who entered, and when", who: "Technician, supervisor", x: 18, y: 82 },
    { n: "Part", d: "A hinge, a washer, a regulator", who: "Technician, supervisor", x: 82, y: 82 },
  ]
  const [on, setOn] = useState<number | null>(null)
  const cur = on === null ? { n: "Problem", d: "What broke and where it stands", who: "All three apps" } : sats[on]
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[1.1fr_1fr] md:gap-12">
      <div className="relative mx-auto aspect-square w-full max-w-[420px]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
          {sats.map((s, i) => (
            <motion.line key={s.n} x1={50} y1={50} x2={s.x} y2={s.y} stroke={on === i ? ROYAL : NAVY} strokeOpacity={on === i ? 0.9 : 0.2} strokeWidth={on === i ? 0.8 : 0.4} strokeDasharray="1.5 1.5" />
          ))}
        </svg>
        <motion.div
          className="absolute left-1/2 top-1/2 grid aspect-square w-[40%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-center text-white"
          style={{ background: ROYAL, boxShadow: `0 0 0 14px ${SKY}88` }}
          animate={{ scale: on === null ? [1, 1.04, 1] : 0.96 }}
          transition={on === null ? { duration: 2.4, repeat: Infinity } : { duration: 0.3 }}
        >
          <span className="text-[16px] font-[700] md:text-[20px]">Problem</span>
        </motion.div>
        {sats.map((s, i) => (
          <button
            key={s.n}
            type="button"
            onMouseEnter={() => setOn(i)}
            onMouseLeave={() => setOn(null)}
            onClick={() => {
              setOn(on === i ? null : i)
              buzz()
            }}
            className="absolute grid aspect-square w-[24%] place-items-center rounded-full border-2 bg-white text-[13px] font-[700] transition-transform md:text-[15px]"
            style={{ left: `${s.x}%`, top: `${s.y}%`, borderColor: on === i ? ROYAL : SKY, color: NAVY, transform: `translate(-50%,-50%) scale(${on === i ? 1.12 : 1})` }}
          >
            {s.n}
          </button>
        ))}
      </div>
      <div>
        <AnimatePresence mode="wait">
          <motion.div key={cur.n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
            <p className="text-[26px] font-[700] leading-none md:text-[34px]" style={{ color: ROYAL }}>
              {cur.n}
            </p>
            <p className="mt-2 text-[16px]">{cur.d}</p>
            <p className="label mt-3 opacity-60">Used by: {cur.who}</p>
          </motion.div>
        </AnimatePresence>
        <p className="mt-6 text-[15px] leading-relaxed opacity-80">A problem a student reports is the same row the technician closes and the supervisor checks. Tap a record to see who reads it.</p>
      </div>
    </div>
  )
}

/* ---- 8. type, live ---------------------------------------------------------- */

export function TypeLive() {
  const [txt, setTxt] = useState("Something broke?")
  return (
    <div className="w-full overflow-hidden rounded-[1.6rem] p-5 text-white md:p-10" style={{ background: NAVY }}>
      <label className="label block text-white/50" htmlFor="align-type">
        Type your own problem
      </label>
      <input
        id="align-type"
        value={txt}
        maxLength={40}
        onChange={(e) => setTxt(e.target.value)}
        className="mt-2 w-full border-b border-white/25 bg-transparent pb-2 text-[30px] font-[700] tracking-[-0.02em] text-[#FFD265] outline-none md:text-[56px]"
        style={{ fontFamily: "'League Spartan Variable', sans-serif" }}
      />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <p className="label text-white/45">League Spartan · headings and buttons</p>
          <p className="mt-1 text-[22px] md:text-[28px]" style={{ fontFamily: "'League Spartan Variable', sans-serif" }}>
            Ravi is nearby.
          </p>
        </div>
        <div>
          <p className="label text-white/45">Baloo 2 + Noto Devanagari · technician app</p>
          <p className="mt-1 text-[24px] font-[700] text-[#FFD265] md:text-[30px]" style={{ fontFamily: "'Baloo 2 Variable', sans-serif" }}>
            पंखा नहीं चल रहा
          </p>
        </div>
      </div>
      <p className="mt-5 text-[13px] text-white/50">Kodchasan for the wordmark, M PLUS Rounded for body text and labels.</p>
    </div>
  )
}

/* ---- 9. testing: what they said, what we changed, see it ------------------- */

export function Fixes() {
  const list = [
    { who: "Student", said: "One problem only, no room for details. And no way home from the progress page.", did: "Several problems in their own words, and a home button on every request.", img: "fix-1" },
    { who: "Student", said: "A half hour slot was too narrow. And “Let them in” confused everyone.", did: "Several slots, so the technician can pick one that fits. “Let them in” is gone.", img: "fix-2" },
    { who: "Technician", said: "Hard to move between screens, and no idea what the problem looks like.", did: "A bottom bar on every screen, and the student's photo on the job.", img: "fix-3" },
    { who: "Supervisor", said: "The forecast took long to read.", did: "The note is gone and there's a back button.", img: "fix-4" },
    { who: "Supervisor", said: "Stuck on the blocked jobs page.", did: "One tap back.", img: "fix-5" },
  ]
  const [on, setOn] = useState(0)
  return (
    <div className="grid w-full items-start gap-5 md:grid-cols-[0.8fr_1.5fr] md:gap-10">
      <div className="flex flex-col">
        {list.map((f, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setOn(i)
              buzz()
            }}
            onMouseEnter={() => setOn(i)}
            className={cn("border-l-[3px] py-3 pl-4 text-left transition-colors", on === i ? "border-[#0E2DD2]" : "border-[#00224E]/10 opacity-60 hover:opacity-90")}
          >
            <span className="label opacity-60">{f.who}</span>
            <p className="mt-1 text-[14px] leading-snug md:text-[15px]">“{f.said}”</p>
            <AnimatePresence initial={false}>
              {on === i ? (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-[14px] font-[600] md:text-[15px]" style={{ color: ROYAL }}>
                  <span className="mt-2 block">{f.did}</span>
                </motion.p>
              ) : null}
            </AnimatePresence>
          </button>
        ))}
      </div>
      <div className="relative grid aspect-[1155/702] place-items-center overflow-hidden rounded-[1.4rem] md:sticky md:top-[14vh]" style={{ background: SKY }}>
        <AnimatePresence mode="wait">
          <motion.img
            key={on}
            src={`/projects/align/fixes/${list[on].img}.webp`}
            alt={`Before and after: ${list[on].did}`}
            className="block max-h-full max-w-full object-contain"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---- 10. found it, built it ------------------------------------------------- */

export function FoundBuilt() {
  const rows = [
    ["Nobody knows when the technician will arrive", "An arrival alert, and visits planned inside the student's free hours"],
    ["Details get lost between student and technician", "One shared record with a photo"],
    ["Second trips because the right part wasn't packed", "A morning bag checklist and a quick “needs a part” flow"],
    ["Jobs marked done without a visit", "A closing code only the student can give"],
    ["The portal and the register never agree", "One desk: queue, blocked jobs, disputes, a 48 hour timer"],
  ]
  const [open, setOpen] = useState<number[]>([])
  const all = open.length === rows.length
  const reveal = () => rows.forEach((_, i) => window.setTimeout(() => setOpen((o) => (o.includes(i) ? o : [...o, i])), 500 + i * 350))
  return (
    <motion.div className="w-full" onViewportEnter={reveal} viewport={{ once: true, amount: 0.5 }}>
      <div className="mb-3 flex items-center justify-between">
        <p className="label opacity-60">What we found, and what we built</p>
        <button type="button" className="label underline underline-offset-4" onClick={() => setOpen(all ? [] : rows.map((_, i) => i))}>
          {all ? "Hide all" : "Show all"}
        </button>
      </div>
      <div className="grid gap-2">
        {rows.map(([a, b], i) => {
          const o = open.includes(i)
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                setOpen(o ? open.filter((x) => x !== i) : [...open, i])
                buzz()
              }}
              className="relative grid overflow-hidden rounded-2xl text-left md:grid-cols-2"
              style={{ background: CREAM, boxShadow: "inset 0 0 0 1px rgba(0,34,78,.12)" }}
            >
              <span className="px-4 py-4 text-[15px] md:px-5">{a}</span>
              <motion.span
                className="px-4 py-4 text-[15px] font-[600] md:px-5"
                style={{ background: YELLOW, color: NAVY }}
                initial={false}
                animate={{ clipPath: o ? "inset(0 0 0 0)" : "inset(0 100% 0 0)" }}
                transition={{ duration: 0.5, ease: EXPO }}
              >
                {b}
              </motion.span>
              {!o ? <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[18px] opacity-40 max-md:hidden">→</span> : null}
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}

/* ---- live captures of the deployed apps ---------------------------------- */

const LIVE = "/projects/align/live"
const live = (n: string) => `${LIVE}/${n}.webp`
const EMBER = "#B8530A"

type Who = "student" | "technician" | "supervisor"
const WHO: Record<Who, { c: string; ink: string; label: string }> = {
  student: { c: YELLOW, ink: NAVY, label: "Student" },
  technician: { c: AZURE, ink: "#fff", label: "Technician" },
  supervisor: { c: ROYAL, ink: "#fff", label: "Supervisor" },
}

function Tag({ who }: { who: Who }) {
  const w = WHO[who]
  return (
    <span className="label inline-block rounded-full px-2.5 py-1 text-[10px]" style={{ background: w.c, color: w.ink }}>
      {w.label}
    </span>
  )
}

function Shot({ who, src, alt, full }: { who: Who; src: string; alt: string; full?: boolean }) {
  const wide = who === "supervisor"
  return (
    <figure className={cn("flex flex-col gap-2", wide || full ? "w-full" : "w-[46%] md:w-[30%]")}>
      <Tag who={who} />
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn("block w-full", wide ? "rounded-[0.8rem]" : "rounded-[1.4rem]")}
        style={{ boxShadow: `0 0 0 2.5px ${NAVY}` }}
      />
    </figure>
  )
}

/** The closing code, as each of the three people sees it. */
export function ThreeSides() {
  const [on, setOn] = useState<Who>("student")
  const sides: { who: Who; src: string; alt: string; say: string }[] = [
    { who: "student", src: live("student-code"), alt: "Student app showing a four digit closing code", say: "The student sees four digits. Bob asks if the fan is spinning. They give the code only when they're happy." },
    { who: "technician", src: live("technician-code"), alt: "Technician app keypad asking for the student's code, in Hindi", say: "Ravi asks for the code and types it on a big keypad. Only those four digits close the job. No code? He can close with a photo." },
    { who: "supervisor", src: live("supervisor-closure"), alt: "Supervisor closure review with before and after photos of a fan", say: "Meera sees three ticks: closed with the code, student said fixed, after photo attached. Supervisors asked for this because jobs were closed over the phone." },
  ]
  const cur = sides.find((s) => s.who === on)!
  return (
    <div className="grid items-start gap-6 md:grid-cols-[0.8fr_1.2fr] md:gap-10">
      <div className="flex flex-col gap-3">
        {sides.map((s) => (
          <button
            key={s.who}
            onClick={() => {
              buzz()
              setOn(s.who)
            }}
            className="rounded-2xl px-4 py-3 text-left transition-colors"
            style={{ background: on === s.who ? WHO[s.who].c : "transparent", color: on === s.who ? WHO[s.who].ink : NAVY, boxShadow: `0 0 0 2px ${NAVY}` }}
          >
            <span className="text-[15px] font-[650] md:text-[17px]">{WHO[s.who].label}</span>
          </button>
        ))}
        <AnimatePresence mode="wait">
          <motion.p
            key={on}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EXPO }}
            className="mt-2 text-[15px] leading-relaxed md:text-[17px]"
          >
            {cur.say}
          </motion.p>
        </AnimatePresence>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={on}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.35, ease: EXPO }}
          className="flex justify-center"
        >
          <div className={on === "supervisor" ? "w-full" : "w-[62%] md:w-[44%]"}>
            <Shot full who={cur.who} src={cur.src} alt={cur.alt} />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/** Each thing we heard in research, and the screen that answers it. */
export function GoesWrong() {
  const cases: { k: string; heard: string; did: string; shots: { who: Who; n: string; alt: string }[] }[] = [
    {
      k: "Locked door",
      heard: "Technicians said locked rooms are their biggest problem.",
      did: "Ravi taps “Can't get in?” and picks door locked or nobody here. The student gets a sticky note saying when he came, and books again. When booking, a student can let the warden open the room.",
      shots: [
        { who: "technician", n: "technician-cant", alt: "Technician app: can't get in, door locked or nobody here" },
        { who: "student", n: "student-missed", alt: "Student app: missed visit note with a rebook button" },
      ],
    },
    {
      k: "Missed visit",
      heard: "Students said the technician comes during class.",
      did: "The student picks free hours before the visit is planned. If a visit is still missed twice, the next slot gets fixed so it can't drift again.",
      shots: [
        { who: "student", n: "student-slot", alt: "Student app: picking free time slots" },
        { who: "technician", n: "technician-nobody", alt: "Technician app: nobody here, notice left" },
      ],
    },
    {
      k: "Wrong code",
      heard: "Supervisors said jobs get closed over the phone.",
      did: "A wrong code tells the student two tries are left. The technician sees the same in Hindi. Nobody can close a job by guessing.",
      shots: [
        { who: "student", n: "student-wrong", alt: "Student app: that code didn't match, two tries left" },
        { who: "technician", n: "technician-code", alt: "Technician app: code keypad with try again" },
      ],
    },
    {
      k: "No code",
      heard: "Sometimes the student just isn't there at the end.",
      did: "The technician closes with a photo instead. That job goes to the supervisor to check, so the shortcut leaves a trace.",
      shots: [
        { who: "technician", n: "technician-photo", alt: "Technician app: close with a photo" },
        { who: "supervisor", n: "supervisor-closure", alt: "Supervisor closure review with before and after photos" },
      ],
    },
    {
      k: "Part missing",
      heard: "Second trips happen daily because the right part wasn't packed.",
      did: "Each morning the technician ticks what's missing from the bag and the store is told. If a job needs a part, he sees if it's in stock and reserves it. The student sees “Waiting for a part”.",
      shots: [
        { who: "technician", n: "technician-bag", alt: "Technician app: morning bag checklist" },
        { who: "technician", n: "technician-reserved", alt: "Technician app: part reserved, collect at the gate" },
        { who: "student", n: "student-part", alt: "Student app: waiting for a part" },
      ],
    },
    {
      k: "Disagreement",
      heard: "The portal and the paper register never matched.",
      did: "If a student says it isn't fixed, it goes to the supervisor, not the technician. She sees both photos side by side, with the time each one came in.",
      shots: [{ who: "supervisor", n: "supervisor-disputeOne", alt: "Supervisor dispute with both photos side by side" }],
    },
    {
      k: "Breaks again",
      heard: "Some fixtures came back again and again.",
      did: "A reopened job shows the technician what was done last time. The supervisor sees fixtures that keep breaking and is asked if one is worth replacing.",
      shots: [
        { who: "technician", n: "technician-reopen", alt: "Technician app: reopened job showing the last repair" },
        { who: "supervisor", n: "supervisor-fixtureOne", alt: "Supervisor: one fixture's repair history" },
      ],
    },
    {
      k: "No signal",
      heard: "Network is patchy in some blocks.",
      did: "Reports save on the phone and send themselves later. The technician's offline page is in Hindi.",
      shots: [
        { who: "student", n: "student-offline", alt: "Student app offline banner" },
        { who: "technician", n: "technician-offline", alt: "Technician app offline page in Hindi" },
      ],
    },
  ]
  const [i, setI] = useState(0)
  const c = cases[i]
  return (
    <div className="grid items-start gap-6 md:grid-cols-[0.75fr_1.25fr] md:gap-10">
      <div>
        <div className="flex flex-wrap gap-2">
          {cases.map((x, j) => (
            <button
              key={x.k}
              onClick={() => {
                buzz()
                setI(j)
              }}
              className="rounded-full px-3.5 py-1.5 text-[13px] font-[600] md:text-[14px]"
              style={{ background: i === j ? EMBER : CREAM, color: i === j ? CREAM : NAVY, boxShadow: `0 0 0 2px ${i === j ? EMBER : NAVY}` }}
            >
              {x.k}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={c.k}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EXPO }}
            className="mt-6"
          >
            <p className="label text-[11px]" style={{ color: EMBER }}>We heard</p>
            <p className="mt-1 text-[17px] font-[600] leading-snug md:text-[20px]">{c.heard}</p>
            <p className="label mt-5 text-[11px] opacity-60">So the app</p>
            <p className="mt-1 text-[15px] leading-relaxed md:text-[17px]">{c.did}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={c.k}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EXPO }}
          className="flex flex-wrap items-start justify-center gap-4"
        >
          {c.shots.map((s) => (
            <Shot key={s.n} who={s.who} src={live(s.n)} alt={s.alt} />
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/** A short screen recording of the live app, trimmed to the moment that matters. Loops silently. */
export function Clip({ src, alt, className, wide }: { src: string; alt: string; className?: string; wide?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const near = useLazyVideo(ref)
  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      poster={src.replace(/\.mp4$/, ".webp")}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="auto"
      className={cn("block w-full", wide ? "aspect-[8/5] rounded-[0.8rem]" : "aspect-[646/1400] rounded-[1.4rem]", className)}
      style={{ boxShadow: `0 0 0 2.5px ${NAVY}` }}
    />
  )
}

/** Bob peeking up on the student home, with the things he says across the apps. */
export function BobLines() {
  const lines: { t: string; who: Who }[] = [
    { t: "Tap whatever broke.", who: "student" },
    { t: "Booked!", who: "student" },
    { t: "Hmm, not that one.", who: "student" },
    { t: "You were out.", who: "student" },
    { t: "The supervisor has it.", who: "student" },
    { t: "नमस्ते रवि!", who: "technician" },
    { t: "बढ़िया फ़ोटो!", who: "technician" },
    { t: "Hi Meera!", who: "supervisor" },
    { t: "Merged into one job.", who: "supervisor" },
    { t: "Tuesday is lighter now.", who: "supervisor" },
    { t: "Settled.", who: "supervisor" },
  ]
  return (
    <div className="grid items-center gap-6 md:grid-cols-[0.9fr_1.1fr] md:gap-8">
      <div className="mx-auto w-[60%] md:w-full">
        <Clip src="/projects/align/motion/student-home-bob-peek.mp4" alt="Bob peeks up on the student home screen and says tap whatever broke" />
      </div>
      <div className="flex flex-wrap gap-2.5">
        {lines.map((l, i) => (
          <motion.span
            key={l.t}
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: i * 0.05 }}
            className="rounded-2xl rounded-bl-none px-3.5 py-2 text-[14px] font-[600] md:text-[16px]"
            style={{ background: WHO[l.who].c, color: WHO[l.who].ink }}
          >
            {l.t}
          </motion.span>
        ))}
      </div>
    </div>
  )
}
