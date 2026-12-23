import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import type { CaseStudy } from "./types"

const F = "/projects/crinspire"
const OLIVE = "#8AA624"
const INK = "#1F2937"

/* ---- the question palette, explained on the real panel ------------------------- */

// tile centres in palette-panel.webp (533 x 885), a crop of the exam screen's palette
const STATES = [
  { k: "Not visited", c: "#D1D5DB", x: 11.3, y: 64.5, d: "Grey square. You have not opened this question yet." },
  { k: "Not answered", c: "#FCD34D", x: 58.2, y: 35.3, d: "Opened but left blank. On exam day these are the ones worth a second look." },
  { k: "Answered", c: "#10B981", x: 11.3, y: 35.3, d: "Saved with Save & Next. It counts when the paper is marked." },
  { k: "Marked for review", c: "#3B82F6", x: 58.2, y: 54.8, d: "A circle, so it reads differently from the squares at a glance." },
  { k: "Answered and marked", c: "#8B5CF6", x: 81.6, y: 54.8, d: "Has an answer and a flag. It still counts, like in the real exam." },
]

function Palette() {
  const [i, setI] = useState(0)
  const s = STATES[i]
  return (
    <div className="grid w-full items-center gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:gap-14">
      <div className="relative mx-auto w-full max-w-[320px] overflow-hidden rounded-[10px] shadow-[0_20px_50px_-24px_rgba(0,0,0,.45)] md:ml-auto md:mr-0 md:max-w-[340px]">
        <img loading="lazy" decoding="async" src={`${F}/palette-panel.webp`} alt="The question palette from the CrInspire exam screen, with tiles in all five states" className="block w-full" />
        <motion.span
          className="pointer-events-none absolute h-[10.2%] w-[17%] -translate-x-1/2 -translate-y-1/2 rounded-[10px] border-[3px]"
          style={{ borderColor: INK, boxShadow: `0 0 0 5px ${s.c}99` }}
          animate={{ left: `${s.x}%`, top: `${s.y}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        />
      </div>
      <div>
        <p className="text-[13px] uppercase tracking-[0.1em] opacity-60">The question palette</p>
        <p className="mt-2 max-w-[40ch] text-[15px] leading-snug opacity-70">Same five states as the real exam's legend, so the colours already mean something on exam day.</p>
        <div className="mt-4 flex flex-col gap-1">
          {STATES.map((t, j) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setI(j)}
              onMouseEnter={() => setI(j)}
              className="flex items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[15px] transition-colors"
              style={{ background: i === j ? "rgba(138,166,36,.16)" : "transparent", fontWeight: i === j ? 600 : 400 }}
            >
              <span className="h-4 w-4 shrink-0" style={{ background: t.c, borderRadius: j >= 3 ? 99 : 3 }} />
              {t.k}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={s.k} className="mt-4 max-w-[36ch] text-[17px] leading-snug" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {s.d}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---- an attempt you cannot lose: the clock, step by step --------------------------- */

// x, y: the part of the screen to look at (percent); z: how far to zoom in
const GUARDS = [
  { t: "Minute 0 to 30", img: "lock", x: 74, y: 96, z: 1.9, d: "Submit stays grey with a lock. Hovering shows how many minutes are left. A nervous click early on can't end a 2 hour paper." },
  { t: "Any time", img: "palette", x: 88, y: 34, z: 1.8, d: "Every answer and every palette colour is saved in the browser as it changes, and the clock every 5 seconds. Refresh, and you are back on the same question." },
  { t: "Back or reload", img: "palette", x: 50, y: 50, z: 1, d: "The back button asks first, then goes to the dashboard. F5, Ctrl+R and Ctrl+W are blocked with a message. Closing the tab gets the browser's own warning." },
  { t: "Last 5 minutes", img: "amber", x: 92, y: 2, z: 2.2, d: "The timer turns amber. Nothing pops up, because a popup would cost time." },
  { t: "Last minute", img: "red", x: 92, y: 2, z: 2.2, d: "The timer turns red and pulses." },
  { t: "Submit", img: "submit", x: 50, y: 50, z: 1.7, d: "A dialog counts what you answered and what you didn't, with a warning if anything is blank. Resume Test is the first button." },
  { t: "0:00", img: "red", x: 92, y: 2, z: 1.4, d: "The paper submits itself once, with whatever is saved." },
]

function Guards() {
  const [i, setI] = useState(0)
  const g = GUARDS[i]
  return (
    <div className="grid w-full items-center gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] md:gap-10">
      <div>
        <div className="flex flex-wrap gap-1.5">
          {GUARDS.map((x, j) => (
            <button
              key={x.t}
              type="button"
              onClick={() => setI(j)}
              className="rounded-full px-3 py-1.5 text-[13px] font-[600] transition-colors"
              style={{ background: i === j ? OLIVE : "rgba(31,41,55,.07)", color: i === j ? "#fff" : INK }}
            >
              {x.t}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={g.t} className="mt-5 max-w-[360px] text-[17px] leading-snug" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {g.d}
          </motion.p>
        </AnimatePresence>
        <button
          type="button"
          onClick={() => setI((i + 1) % GUARDS.length)}
          className="mt-6 rounded-full px-5 py-2.5 text-[14px] font-[600]"
          style={{ background: INK, color: "#fff" }}
        >
          Save & Next
        </button>
      </div>
      <div className="relative overflow-hidden rounded-[10px] bg-white shadow-[0_20px_50px_-24px_rgba(0,0,0,.45)]" style={{ aspectRatio: "16 / 10" }}>
        {/* zooms into the part of the real screen that changes */}
        <motion.div
          className="absolute inset-0"
          initial={false}
          animate={{ scale: g.z, originX: g.x / 100, originY: g.y / 100 }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
        >
          <AnimatePresence initial={false}>
            <motion.img
              key={g.img}
              src={`${F}/${g.img}.webp`}
              alt={`Exam screen: ${g.t}`}
              className="absolute inset-0 h-full w-full object-cover object-top"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            />
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

/* ---- the case -------------------------------------------------------------------- */

export const crinspire: CaseStudy = {
  slug: "crinspire",
  intro:
    "UCEED, the B.Des entrance for the IITs, is taken on a computer. Most students practise on PDFs and see that screen for the first time on exam day. CrInspire puts 11 past papers into a copy of the real test screen, with a clock that behaves like the real one.",
  facts: [
    ["Built", "Dec 2025 to Feb 2026"],
    ["Live", "crinspire.com"],
    ["Used by", "35 sign ups, 133 visitors from India"],
  ],
  hero: { src: `${F}/exam.webp`, alt: "CrInspire exam screen showing a UCEED 2025 question and the question palette" },
  skin: {
    paper: "#FAFAF7",
    paper2: "#EEF2E2",
    ink: INK,
    night: INK,
    accent: OLIVE,
    accentInk: "#FFFFFF",
    muted: "#6B7280",
    display: "'Inter Tight Variable', system-ui, sans-serif",
    titleWeight: 700,
    titleTracking: "-0.04em",
    second: "wide",
    motion: "rise",
    radius: "10px",
  },
  chapters: [
    {
      id: "problem",
      a: "Exam day,",
      b: "before exam day",
      blocks: [
        {
          t: "text",
          lead: true,
          body: ["A PDF has no clock and no negative marking that bites. The real test has both, on a screen you have never used."],
        },
        {
          t: "text",
          body: [
            "So I copied that screen. The real UCEED runs on TCS iON, and I matched its layout: timer top right, sections as tabs, question on the left, palette on the right, actions along the bottom.",
          ],
        },
        { t: "custom", node: <Palette />, bleed: true },
        {
          t: "text",
          body: [
            "One thing differs from the real screen. Category and marks sit on every question, so the result page can show which kinds of question you get wrong.",
          ],
        },
      ],
    },
    {
      id: "before",
      a: "The first",
      b: "two pages",
      blocks: [
        {
          t: "text",
          body: [
            "The real test opens with two pages of instructions and a declaration. I kept both, with the official wording and the palette legend, because reading them is part of the exam's first minutes.",
            "Start stays grey until the box is ticked, like in the hall.",
          ],
        },
        {
          t: "compare",
          before: { src: `${F}/instructions.webp`, alt: "Instructions page one with the palette legend", caption: "Instructions" },
          after: { src: `${F}/declaration.webp`, alt: "Declaration ticked and the start button active", caption: "Declaration" },
          caption: "Drag to go from page one to page two",
        },
      ],
    },
    {
      id: "keypad",
      a: "Typing",
      b: "a number",
      blocks: [
        {
          t: "text",
          body: [
            "Numerical answer questions in UCEED don't use your keyboard. You click digits on a keypad on the screen. It is slow the first time.",
            "CrInspire uses the same keypad, with a read only field, backspace and Clear Input. Practising with it removes one surprise.",
          ],
        },
        { t: "img", src: `${F}/keypad.webp`, alt: "Numerical answer question with the on screen keypad", size: "wide" },
        {
          t: "text",
          body: [
            "Real answer keys often accept a range, or two different answers. Exact matching would mark right answers wrong.",
            "So the checker reads ranges and \"or\". Multiple select questions follow UCEED's part marking.",
          ],
        },
        {
          t: "pairs",
          heads: ["Answer key or case", "How CrInspire marks it"],
          items: [
            ["42", "Only 42 is right"],
            ["109.9 to 112.4", "Anything in that range is right"],
            ["65 or 1.12 to 1.14", "65, or anything from 1.12 to 1.14"],
            ["Multiple select, some right picks, none wrong", "Part marks"],
            ["Multiple select, any wrong pick", "Minus 1"],
          ],
        },
        { t: "img", src: `${F}/result.webp`, alt: "Result page with total score, section scores and topics tagged as needing improvement", caption: "The result page, shown with sample scores: which section and which topic lost the marks", size: "wide" },
      ],
    },
    {
      id: "safe",
      a: "An attempt",
      b: "you can't lose",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "A UCEED paper runs 2 to 3 hours in a browser tab. One refresh or one back swipe could end it, and a practice test that throws away your work teaches you to stop trusting it.",
            "I went through every way an attempt could break and gave each one a guard. Click through the clock.",
          ],
        },
        { t: "custom", node: <Guards />, bleed: true },
        { t: "note", text: "Screens with sample questions are the real app filled with made up data. The tangram question at the top is from UCEED 2025." },
      ],
    },
    {
      id: "admin",
      a: "The other",
      b: "side",
      blocks: [
        {
          t: "text",
          body: [
            "821 questions had to get in somehow. So the instructor side is a product of its own: exam settings, sections you can reorder, questions with images, categories and negative marks.",
          ],
        },
        { t: "img", src: `${F}/admin-list.webp`, alt: "Instructor dashboard listing UCEED papers, some marked premium", caption: "Every paper in one list" },
        {
          t: "text",
          body: [
            "Typing papers in by hand was too slow. So I set one fixed template for a paper. An AI tool fills it, one import loads the whole exam, and I check it in the editor. The same template works for the next paper and the next exam.",
            "Leaving with unsaved edits asks first.",
          ],
        },
        {
          t: "strip",
          items: [
            { src: `${F}/admin-edit.webp`, alt: "Edit exam settings and the NAT section", caption: "Exam settings and sections" },
            { src: `${F}/admin-question.webp`, alt: "Question editor with image upload and correct answer", caption: "One question, with its image and answer" },
            { src: `${F}/admin-json.webp`, alt: "AI Format panel with a JSON template", caption: "AI Format template" },
          ],
        },
      ],
    },
    {
      id: "paying",
      a: "Paying",
      b: "for more",
      blocks: [
        {
          t: "text",
          body: [
            "Two papers are free, so a student can sit a full test before deciding. The rest open with a plan at ₹59 a month, paid through Razorpay checkout.",
            "A payment can fail when the checkout doesn't load, when the order isn't created, or when the bank says yes and our check says no. The student gets a message in the same window for each one, and can try again from there.",
          ],
        },
      ],
    },
    {
      id: "judgement",
      a: "What I",
      b: "decided",
      blocks: [
        {
          t: "text",
          lead: true,
          body: [
            "I designed the product: how the exam screen behaves, every path through it, and what happens when something goes wrong. AI wrote the code to that design. Once real papers went in, I made these calls.",
          ],
        },
        {
          t: "pairs",
          heads: ["First version from AI", "My decision, and why"],
          items: [
            ["Number answers had to match the key exactly", "Ranges and second answers count too, because the official key accepts them"],
            ["Saving a paper deleted every question and wrote them all again. One save emptied a whole paper", "A save touches only what changed, so a bad connection can't wipe a paper"],
            ["Sections came back in a different order after a save", "Every section keeps its place, because the real paper has a fixed order"],
          ],
        },
      ],
    },
    {
      id: "result",
      a: "Who",
      b: "used it",
      blocks: [
        {
          t: "stats",
          items: [
            { v: "133", l: "visitors from India" },
            { v: "8", l: "minutes each, on average" },
            { v: "35", l: "sign ups in two months" },
            { v: "20", l: "tests submitted" },
          ],
        },
        {
          t: "text",
          body: [
            "Visitors and time are from Google Analytics, December 2025 to December 2026. I count India only, because most of the other traffic looks automated. My own visits are in there too. Sign ups and tests are from the database on 2 February 2026, when it held 11 papers and 821 questions.",
            "Next I would close one gap. If the internet drops, answers survive in the browser, but a failed final submit just moves on. It needs a retry and a clear offline message.",
            "The part I'm proudest of is the list of things that can go wrong in a 3 hour test, with a design answer for each.",
          ],
        },
        { t: "links", items: [{ label: "crinspire.com", href: "https://www.crinspire.com", note: "Live site" }] },
      ],
    },
  ],
  credits: "Solo project, December 2025 to February 2026.",
}
