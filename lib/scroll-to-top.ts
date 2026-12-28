import type { MouseEvent } from "react"

/** Clicking a link to the page you are already on scrolls back to the top (otherwise nothing happens). */
export function scrollToTopIfCurrent(e: MouseEvent, pathname: string, href: string) {
  if (pathname !== href || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
}
