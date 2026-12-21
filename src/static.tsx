import type { ComponentType } from "react"
import { prerender } from "react-dom/static"
import { Route, Routes, StaticRouter } from "react-router-dom"
import { IntroContext } from "@/lib/motion"
import { TransitionProvider } from "@/components/site/Transition"
import Home from "@/pages/Home"
import CaseStudy from "@/pages/CaseStudy"
import WorkIndex from "@/pages/WorkIndex"
import Play from "@/pages/Play"

/**
 * Draws one page to HTML while the site is being built (see scripts/pages.mjs).
 * Never runs in a visitor's browser.
 */
export async function renderPage(path: string): Promise<string> {
  const page = (C: ComponentType) => <C />
  const { prelude } = await prerender(
    <StaticRouter location={path}>
      <IntroContext.Provider value={true}>
        <TransitionProvider>
          <Routes>
            <Route path="/" element={page(Home)} />
            <Route path="/work" element={page(WorkIndex)} />
            <Route path="/work/:slug" element={page(CaseStudy)} />
            <Route path="/play" element={page(Play)} />
          </Routes>
        </TransitionProvider>
      </IntroContext.Provider>
    </StaticRouter>,
    // a page that can't be drawn must stop the build, not go out empty
    { onError: (e) => { throw e } },
  )
  return new Response(prelude).text()
}
