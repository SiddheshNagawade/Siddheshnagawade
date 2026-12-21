// After the build: gives every page its own HTML file, so search engines and
// link previews see that page's title, description, picture and address.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs"

const SITE = "https://siddheshnagawade.vercel.app"
const src = readFileSync("src/data/projects.ts", "utf8")
const html = readFileSync("dist/index.html", "utf8")
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

const projects = src.split(/^    slug: /m).slice(1).map((b) => {
  const slug = b.match(/^"([^"]+)"/)[1]
  const get = (k) => {
    const m = b.match(new RegExp(`^    ${k}:\\s*("(?:[^"\\\\]|\\\\.)*")`, "m"))
    if (!m) throw new Error(`${slug}: no ${k} in projects.ts`)
    return JSON.parse(m[1])
  }
  if (!existsSync(`public/og/${slug}.jpg`)) throw new Error(`missing public/og/${slug}.jpg`)
  return { path: `/work/${slug}`, title: `${get("title")} · Siddhesh Nagawade`, text: `${get("hook")}. ${get("line")}`, image: `/og/${slug}.jpg`, alt: get("title") }
})
const pages = [
  { path: "/work", title: "All work · Siddhesh Nagawade", text: "Physical products I model and test in CAD, and software I design for the people who use it." },
  { path: "/play", title: "Extras · Siddhesh Nagawade", text: "Films and posters by Siddhesh Nagawade, made for fun." },
  ...projects,
]

const swap = (h, re, to) => {
  if (!re.test(h)) throw new Error(`index.html is missing ${re}`)
  return h.replace(re, () => to)
}
for (const p of pages) {
  const [t, d, u] = [esc(p.title), esc(p.text), SITE + p.path]
  let h = html
  h = swap(h, /<title>.*?<\/title>/, `<title>${t}</title>`)
  h = swap(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${d}" />`)
  h = swap(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${u}" />`)
  h = swap(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${u}" />`)
  h = swap(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t}" />`)
  h = swap(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${d}" />`)
  if (p.image) {
    h = swap(h, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${SITE + p.image}" />`)
    h = swap(h, /\s*<meta property="og:image:width"[^>]*>/, "")
    h = swap(h, /\s*<meta property="og:image:height"[^>]*>/, "")
    h = swap(h, /<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="${esc(p.alt)}" />`)
  }
  mkdirSync(`dist${p.path}`, { recursive: true })
  writeFileSync(`dist${p.path}/index.html`, h)
}
console.log(`${pages.length} page files written`)
