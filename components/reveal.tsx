'use client'

import { useEffect } from 'react'

// Adds "is-in" to every [data-reveal] element the first time it scrolls into view.
// The actual animations live in globals.css, keyed off the data-reveal value.
// The inline script in layout.tsx only adds html.reveal when motion is allowed,
// so with reduced motion (or no JS) everything is simply visible.
export function Reveal() {
  useEffect(() => {
    if (!document.documentElement.classList.contains('reveal')) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )

    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return null
}
