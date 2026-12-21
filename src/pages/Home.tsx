import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { Hero } from "@/components/site/Hero"
import { About } from "@/components/site/About"
import { Works } from "@/components/site/Works"
import { Footer } from "@/components/site/Footer"
import { Choose } from "@/components/site/Choose"
import { Toolbox } from "@/components/site/Toolbox"
import { Thread } from "@/components/site/Thread"
import { scrollToId } from "@/lib/motion"

/**
 * Who I am, what I made, how to reach me. One textured line runs through
 * it all and ends as my signature.
 */
export default function Home() {
  const { hash } = useLocation()
  useEffect(() => {
    document.title = "Siddhesh Nagawade · Product Designer, IIT Roorkee"
    if (hash) window.setTimeout(() => scrollToId(hash.slice(1), true), 60)
  }, [hash])

  return (
    <main className="relative">
      <Thread />
      <Hero />
      <About />
      <Toolbox />
      <Works />
      <Choose />
      <Footer threaded />
    </main>
  )
}
