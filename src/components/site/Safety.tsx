import { Component, type ReactNode } from "react"
import { Wave } from "./Wave"

/** What shows while a page's own files are still on the way. */
export function Opening() {
  return (
    <div role="status" className="late grid min-h-[100svh] place-items-center bg-paper text-ink">
      <Wave />
      <span className="sr-only">Opening the page</span>
    </div>
  )
}

const KEY = "sn-retry"

/**
 * If a page can't be drawn, the visitor never gets an empty screen. Most often
 * the site was updated while their tab was open, so it reloads once by itself;
 * if that doesn't help, it says so and offers a way on.
 */
export class Safety extends Component<{ children: ReactNode }, { broken: "no" | "again" | "yes" }> {
  state = { broken: "no" as const }

  static getDerivedStateFromError() {
    const last = Number(sessionStorage.getItem(KEY) ?? 0)
    return { broken: Date.now() - last > 20000 ? "again" : "yes" }
  }

  componentDidCatch() {
    if ((this.state.broken as string) !== "again") return
    sessionStorage.setItem(KEY, String(Date.now()))
    window.location.reload()
  }

  render() {
    const b = this.state.broken as string
    if (b === "no") return this.props.children
    if (b === "again") return <Opening />
    return (
      <main className="grid min-h-[100svh] content-center gap-6 bg-paper px-5 text-ink md:px-[3vw]">
        <h1 className="max-w-[14ch] text-[12vw] font-[760] leading-[0.95] tracking-[-0.05em] md:text-[6vw]">This page didn't open.</h1>
        <p className="max-w-[40ch] text-[18px] leading-snug">The connection may have dropped. Try once more, or head back to the work.</p>
        <p className="flex flex-wrap gap-3">
          <button type="button" onClick={() => window.location.reload()} className="grain-fill rounded-full px-5 py-2.5 text-[15px] font-[620] text-accent-ink">
            Try again
          </button>
          <a href="/work" className="rounded-full bg-ink px-5 py-2.5 text-[15px] font-[620] text-paper">
            All work
          </a>
        </p>
      </main>
    )
  }
}
