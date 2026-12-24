import type { AnchorHTMLAttributes, MouseEvent } from "react"
import { useGo } from "./Transition"
import { prefetchRoute } from "@/lib/routes"

/**
 * A real link to another page of the site. A plain click plays the page
 * change; opening in a new tab, copying the address and search engines all
 * work as they do with any link.
 */
export function PageLink({ to, label, onClick, ...rest }: { to: string; label?: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const go = useGo()
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(to, label)
  }
  // start fetching the page as soon as someone looks like opening it
  const ahead = () => prefetchRoute(to)
  return <a href={to} onClick={click} onPointerEnter={ahead} onFocus={ahead} {...rest} />
}
