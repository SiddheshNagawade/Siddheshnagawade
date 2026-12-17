import { useState } from "react"
import { Route, Routes } from "react-router-dom"
import { MotionConfig } from "framer-motion"
import Home from "@/pages/Home"
import CaseStudy from "@/pages/CaseStudy"
import WorkIndex from "@/pages/WorkIndex"
import { Cursor } from "@/components/site/Cursor"
import { Loader } from "@/components/site/Loader"
import { Nav } from "@/components/site/Nav"
import { WorkBar } from "@/components/site/WorkBar"
import { TransitionProvider } from "@/components/site/Transition"
import { IntroContext, useSmoothScroll } from "@/lib/motion"
import { GrainDefs } from "@/lib/grain"

export default function App() {
  const [introDone, setIntroDone] = useState(false)
  useSmoothScroll()

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext.Provider value={introDone}>
        <TransitionProvider>
          <GrainDefs />
          <Nav />
          <WorkBar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<WorkIndex />} />
            <Route path="/work/:slug" element={<CaseStudy />} />
            <Route path="*" element={<Home />} />
          </Routes>
          {!introDone ? <Loader onDone={() => setIntroDone(true)} /> : null}
          <Cursor />
        </TransitionProvider>
      </IntroContext.Provider>
    </MotionConfig>
  )
}
