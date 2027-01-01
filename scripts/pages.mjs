// After the build: gives every page its own HTML file, so search engines and
// link previews see that page's title, description, picture and address.
// Each file also carries the page's own words, for readers that don't run
// scripts (many AI tools). They come from the real pages, so they never go
// out of date. In a browser the live page replaces them straight away.
import { createServer } from "vite"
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
/** Keeps the words, links and picture descriptions of a drawn page; drops the styling. */
const KEEP = new Set("main section nav footer header article div h1 h2 h3 h4 p ul ol li dl dt dd a img figure figcaption blockquote strong em b table thead tbody tr th td".split(" "))
const DROP = new Set("svg canvas video input select textarea script style template".split(" "))
const VOID = new Set("img br hr input source link meta".split(" "))
function wordsOnly(page) {
  let out = ""
  let skip = 0 // how many tags deep we are inside something dropped
  const open = []
  for (const [, comment, close, tag, attrs, self, text] of page.matchAll(/(<!--[\s\S]*?-->|<!doctype[^>]*>)|<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/gi)) {
    if (comment) continue
    if (text !== undefined) {
      if (!skip) out += text
      continue
    }
    const t = tag.toLowerCase()
    if (close) {
      const o = open.pop()
      if (o?.tag !== t) throw new Error(`page text: </${t}> closes <${o?.tag}>`)
      if (o.dropped) skip--
      else if (!skip) out += o.end
      continue
    }
    const attr = (k) => attrs.match(new RegExp(`\\s${k}="([^"]*)"`))?.[1]
    const single = self || VOID.has(t)
    if (skip || DROP.has(t) || attr("aria-hidden") === "true" || attr("data-skip") !== undefined) {
      if (!single) {
        skip++
        open.push({ tag: t, dropped: true })
      }
      continue
    }
    if (t === "img") {
      if (attr("alt")) out += `<img src="${attr("src")}" alt="${attr("alt")}" loading="lazy">`
      continue
    }
    if (t === "br") out += " "
    if (single) continue
    if (KEEP.has(t)) {
      out += `<${t}${t === "a" && attr("href") ? ` href="${attr("href")}"` : ""}>`
      // big animated titles hide their letters and carry the sentence as a label
      if (/^h\d$/.test(t) && attr("aria-label")) out += attr("aria-label")
      open.push({ tag: t, end: `</${t}>` })
    } else {
      // rolling links hide their letters and carry the words as a label
      out += /(^| )roll( |$)/.test(attr("class") ?? "") ? ` ${attr("aria-label")} ` : " "
      open.push({ tag: t, end: " " })
    }
  }
  out = out.replace(/\s+/g, " ")
  for (let was = ""; was !== out; ) {
    was = out
    out = out.replace(/<(\w+)[^>]*>\s*<\/\1>/g, " ").replace(/<div>\s*(<div>(?:(?!<\/?div>).)*<\/div>)\s*<\/div>/g, "$1")
  }
  return out.replace(/\s+/g, " ").replace(/ ([.,;:!?])(?=[\s<])/g, "$1").trim()
}

// what a visitor sees until the live page starts: plain paper, and a small
// moving line only if the connection is slow. It steps aside if scripts are off, or if they never arrive.
const STILL = `<style>#still{padding:24px;max-width:760px;font-family:sans-serif;line-height:1.5}#still img{display:none}#sheet{position:fixed;inset:0;z-index:150;background:#F4F4F1;animation:sheet 0s 12s forwards}@keyframes sheet{to{visibility:hidden}}#sheet span{position:absolute;left:50%;top:50%;width:120px;height:24px;margin:-12px -60px;overflow:hidden;color:#111110;animation:late .4s .8s both}#sheet svg{display:block;width:180px;height:24px;animation:wave .9s linear infinite}@keyframes wave{to{transform:translate3d(-60px,0,0)}}@keyframes late{from{opacity:0}}</style><noscript><style>#sheet{display:none}#still img{display:block;max-width:100%;height:auto}#still a{text-decoration:underline}</style></noscript><div id="sheet"><span><svg viewBox="0 0 180 24" fill="none"><path d="M-15 12q15-16 30 0t30 0 30 0 30 0 30 0 30 0 30 0" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg></span></div>`

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: "custom", logLevel: "error" })
const { renderPage } = await vite.ssrLoadModule("/src/static.tsx")
const { SITE: me } = await vite.ssrLoadModule("/src/data/site.ts")
const menu = `<nav><a href="/">${me.name}</a> <a href="/work">Work</a> <a href="/play">Extras</a> <a href="${me.resume}">Resume (PDF)</a> <a href="mailto:${me.email}">${me.email}</a></nav>`
// who made this and what the page is, in the form search engines read directly
const person = { "@type": "Person", "@id": `${SITE}/#me`, name: me.name, url: `${SITE}/`, image: `${SITE}/me.jpg`, jobTitle: "Product designer", affiliation: { "@type": "CollegeOrUniversity", name: "IIT Roorkee" }, sameAs: me.socials.map((s) => s.href) }
function facts(p) {
  const about = !p
    ? { "@type": "ProfilePage", url: `${SITE}/`, mainEntity: person }
    : p.image
      ? { "@type": "CreativeWork", name: p.alt, description: p.text, url: SITE + p.path, image: SITE + p.image, contributor: person }
      : { "@type": "CollectionPage", name: p.title, description: p.text, url: SITE + p.path, author: person }
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...about }).replace(/</g, "\\u003c")}</script>`
}
async function withWords(h, path, p) {
  h = swap(h, /<\/head>/, `  ${facts(p)}\n  </head>`)
  const words = wordsOnly(await renderPage(path))
  const n = words.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length
  if (n < 60 || !words.includes("<h1>")) throw new Error(`${path}: only ${n} words, or no main title`)
  return swap(h, /<div id="root"><\/div>/, `<div id="root">${STILL}<div id="still">${menu}${words}</div></div>`)
}

writeFileSync("dist/index.html", await withWords(html, "/"))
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
  writeFileSync(`dist${p.path}/index.html`, await withWords(h, p.path, p))
}
await vite.close()
console.log(`${pages.length} page files written`)
