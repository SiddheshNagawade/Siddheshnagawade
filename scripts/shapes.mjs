// Before the build: writes down the shape (width ÷ height) of every picture
// used in a sideways row, so the page can keep room for it before it loads.
import { readFileSync, writeFileSync, readdirSync } from "node:fs"

function shape(file) {
  const b = readFileSync(file)
  const kind = b.toString("latin1", 12, 16)
  if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  if (kind === "VP8L") {
    const n = b.readUInt32LE(21)
    return [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1]
  }
  throw new Error(`can't measure ${file}`)
}

const out = {}
for (const f of readdirSync("src/data/cases").filter((f) => f.endsWith(".tsx"))) {
  const code = readFileSync(`src/data/cases/${f}`, "utf8")
  if (!code.includes('t: "strip"')) continue
  const dir = [...new Set([...code.matchAll(/"\/projects\/([\w-]+)/g)].map((m) => m[1]))]
  for (const d of dir)
    for (const p of readdirSync(`public/projects/${d}`, { recursive: true })) {
      if (!p.endsWith(".webp") || !code.includes(p.split("/").pop().slice(0, -5))) continue
      const [w, h] = shape(`public/projects/${d}/${p}`)
      out[`/projects/${d}/${p}`] = +(w / h).toFixed(4)
    }
}
writeFileSync("src/data/shapes.json", JSON.stringify(out, null, 0) + "\n")
console.log(`${Object.keys(out).length} picture shapes noted`)
