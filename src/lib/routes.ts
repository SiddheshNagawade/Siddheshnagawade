import { lazy } from "react"
import { loadCase } from "@/data/cases"

const caseStudy = () => import("@/pages/CaseStudy")
const workIndex = () => import("@/pages/WorkIndex")
const play = () => import("@/pages/Play")

export const CaseStudyPage = lazy(caseStudy)
export const WorkIndexPage = lazy(workIndex)
export const PlayPage = lazy(play)

/** Start fetching a route's code (and a case's content) before navigating to it. */
export function prefetchRoute(path: string) {
  const m = path.match(/^\/work\/([^/#?]+)/)
  if (m) {
    void caseStudy()
    void loadCase(m[1])
  } else if (path.startsWith("/work")) void workIndex()
  else if (path.startsWith("/play")) void play()
}
