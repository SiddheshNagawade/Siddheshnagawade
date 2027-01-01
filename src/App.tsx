import { Suspense, useEffect, useState, type ReactNode } from "react"
import { Route, Routes, useLocation } from "react-router-dom"
import { MotionConfig } from "framer-motion"
import Home from "@/pages/Home"
import { CaseStudyPage as CaseStudy, PlayPage as Play, WorkIndexPage as WorkIndex } from "@/lib/routes"
import { Cursor } from "@/components/site/Cursor"
import { ScrollThumb } from "@/components/site/ScrollThumb"
import { Nav } from "@/components/site/Nav"
import { WorkBar } from "@/components/site/WorkBar"
import { TransitionProvider, useHeld } from "@/components/site/Transition"
import { Opening, Safety } from "@/components/site/Safety"
import { IntroContext, useIntroDone, useSmoothScroll } from "@/lib/motion"
import { GrainDefs } from "@/lib/grain"

/** One page at a time: it can wait for its files, fail safely, and only plays its entrance once it can be seen. */
function Page({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const ready = useIntroDone()
  const held = useHeld()
  return (
    <IntroContext.Provider value={ready && !held}>
      <Safety key={pathname}>
        <Suspense fallback={<Opening />}>{children}</Suspense>
      </Safety>
    </IntroContext.Provider>
  )
}

export default function App() {
  // no loading screen: the page is there as soon as it can be drawn, and plays
  // its entrance straight away. The signature signs itself small, in the corner.
  const [introDone, setIntroDone] = useState(false)
  useEffect(() => setIntroDone(true), [])
  useSmoothScroll()

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext.Provider value={introDone}>
        <TransitionProvider>
          <GrainDefs />
          <Nav />
          <WorkBar />
          <Page>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<WorkIndex />} />
            <Route path="/work/:slug" element={<CaseStudy />} />
            <Route path="/play" element={<Play />} />
            <Route path="*" element={<Home />} />
          </Routes>
          </Page>
          <ScrollThumb />
          <Cursor />
        </TransitionProvider>
      </IntroContext.Provider>
    </MotionConfig>
  )
}
