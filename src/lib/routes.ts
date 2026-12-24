import { lazy } from "react"
import { forgetFailed, loadCase } from "@/data/cases"
import { retry } from "@/lib/ready"

const caseStudy = () => retry(() => import("@/pages/CaseStudy"))
const workIndex = () => retry(() => import("@/pages/WorkIndex"))
const play = () => retry(() => import("@/pages/Play"))

export const CaseStudyPage = lazy(caseStudy)
export const WorkIndexPage = lazy(workIndex)
export const PlayPage = lazy(play)

/** Fetch everything a page needs before it can be drawn. Fails if it can't be had. */
export async function loadRoute(path: string): Promise<void> {
  const m = path.match(/^\/work\/([^/#?]+)/)
  if (m) {
    forgetFailed(m[1])
    await Promise.all([caseStudy(), loadCase(m[1])])
  }
  else if (path.startsWith("/work")) await workIndex()
  else if (path.startsWith("/play")) await play()
}

/** The same, ahead of time and without fuss: a miss here doesn't matter. */
export function prefetchRoute(path: string) {
  loadRoute(path).catch(() => {})
}
