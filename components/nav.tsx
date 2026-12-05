'use client'

import { useEffect, useState } from 'react'
import { site } from '@/lib/content'

const NAV = [
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

/** Every section on the page, in order, so the highlight clears while reading Writing/Recognition. */
const SECTION_IDS = ['experience', 'work', 'writing', 'recognition', 'contact']

function useActiveSection() {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.35
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let current: string | null = null
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      if (atBottom) current = 'contact'
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return active
}

function useLocalTime() {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: site.clock.timeZone,
    })
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      setTime(fmt.format(new Date()).toLowerCase())
      // Re-run at the start of the next minute.
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])

  return time
}

export function Nav() {
  const active = useActiveSection()
  const time = useLocalTime()

  return (
    <header className="nav">
      <div className="nav-inner">
        <nav aria-label="Sections">
          <ul className="nav-links">
            {NAV.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="nav-time mono" aria-label={time ? `Local time in ${site.location}: ${time}` : undefined}>
          <span className="nav-time-city">{site.clock.city} · </span>
          <span className="nav-time-value">{time ?? '--:-- --'}</span> {site.clock.zoneLabel}
        </p>
      </div>
    </header>
  )
}
