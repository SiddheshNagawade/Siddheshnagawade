// Run with: npm run check
// Catches the mistakes we keep making, before they reach the live site.
// The rules behind each check are in notes/site-rules.md.
import { readFileSync, existsSync } from "node:fs"

const src = readFileSync("src/data/projects.ts", "utf8")
const body = src.slice(src.indexOf("export const PROJECTS"))
const blocks = body.split(/\n  \{\n/).slice(1).map((b) => "\n" + b)
const problems = []
const field = (b, k) => (b.match(new RegExp(`\\n\\s+${k}: "([^"]*)"`)) || [])[1]

for (const b of blocks) {
  const slug = field(b, "slug")
  if (!slug) continue
  const hook = field(b, "hook")
  const cover = field(b, "cover")
  const say = (m) => problems.push(`${slug}: ${m}`)

  if (!hook) say("no hook. Every project needs one plain sentence saying what it is.")
  else {
    if (hook.length > 70) say(`hook is ${hook.length} letters, keep it to 70 so it reads at a glance.`)
    if (/[—–]| - /.test(hook)) say("hook has a dash. Write it as a plain sentence.")
    if (/^I (made|built|designed|created)/i.test(hook)) say("hook starts with 'I made'. Say what the thing is or does.")
    if (/!|\?\?|you won't believe|secret|ultimate|insane/i.test(hook)) say("hook sounds like clickbait. Keep it honest and human.")
  }
  if (!cover) say("no cover picture. Lists and cards would show generated art instead of the real work.")
  else if (!existsSync("public" + cover)) say(`cover file missing: public${cover}`)
  for (const k of ["line", "note", "kind"]) {
    const v = field(b, k)
    if (v && /[—–]/.test(v)) say(`${k} has a dash.`)
  }
}

if (problems.length) {
  console.log(`\n${problems.length} thing(s) to fix:\n`)
  for (const p of problems) console.log("  · " + p)
  console.log("")
  process.exit(1)
}
console.log("All projects pass the first-time-visitor checks.")
