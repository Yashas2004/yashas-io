'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

// Other components can listen to Lenis scroll events through onScroll()
// (the smoke background uses it for velocity and scroll position).
type ScrollListener = (velocity: number, scroll: number) => void
const listeners = new Set<ScrollListener>()

export function onScroll(listener: ScrollListener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// Smooth scrolling with Lenis. Skipped when the visitor prefers reduced motion.
// `anchors: true` makes the nav's #links scroll through Lenis (it respects scroll-margin-top).
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true, autoRaf: true })
    lenis.on('scroll', () => listeners.forEach((listener) => listener(lenis.velocity, lenis.scroll)))
    return () => lenis.destroy()
  }, [])

  return null
}
