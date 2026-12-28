"use client"

import { useState, useEffect, useRef, useSyncExternalStore } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { scrollToTopIfCurrent } from "@/lib/scroll-to-top"

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  window.addEventListener("resize", onChange)
  return () => {
    window.removeEventListener("scroll", onChange)
    window.removeEventListener("resize", onChange)
  }
}

// The home hero fills the screen; the logo sits within its last 80px just before it scrolls away.
const isOverHero = () => window.scrollY < window.innerHeight - 80

// Fixed logo, the same on every page. Mobile: hides while scrolling down, returns on scroll up.
// Desktop: always visible. Plain white over the home video, inverted against the page elsewhere.
export default function SiteLogo() {
  const pathname = usePathname()
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)
  const overHero = useSyncExternalStore(subscribeToScroll, isOverHero, () => true) && pathname === "/"

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      if (y < 100) {
        setHidden(false)
        lastY.current = y
        return
      }
      // Measured from the last change, so slow scrolling counts and tiny jitter doesn't.
      if (Math.abs(y - lastY.current) < 10) return
      setHidden(y > lastY.current)
      lastY.current = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <div
      className={`fixed left-6 top-6 z-[60] transition-[opacity,transform] duration-300 focus-within:pointer-events-auto focus-within:translate-y-0 focus-within:opacity-100 md:left-8 md:top-[30px] md:translate-y-0 md:opacity-100 ${
        overHero ? "" : "mix-blend-difference"
      } ${hidden ? "pointer-events-none -translate-y-4 opacity-0 md:pointer-events-auto" : "translate-y-0 opacity-100"}`}
    >
      <Link
        href="/"
        onClick={(e) => scrollToTopIfCurrent(e, pathname, "/")}
        aria-label="NECom home"
        className="block transition-opacity duration-200 hover:opacity-80"
      >
        <Image
          src="/logo-light.svg"
          alt=""
          width={100}
          height={32}
          priority
          draggable={false}
          className="brightness-0 invert"
        />
      </Link>
    </div>
  )
}
