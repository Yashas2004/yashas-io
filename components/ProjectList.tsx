'use client'

import { useState, type CSSProperties } from 'react'
import type { Project } from '@/lib/content'

// "Selected work" as an accordion: one project open at a time.
//
// Each row header is a <div> with the click handler, so clicking anywhere on it
// toggles. Inside it, the real <button> (number, name, kind) carries aria-expanded
// and keyboard support: Enter/Space "click" the button, and that click bubbles up
// to the row's handler. The GitHub link stops propagation so it never toggles.
export function ProjectList({ projects }: { projects: Project[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggle = (i: number) => setOpenIndex((current) => (current === i ? null : i))

  return (
    <ul className="rows" data-reveal="line">
      {projects.map((project, i) => {
        const open = openIndex === i
        const panelId = `project-panel-${i}`
        const number = String(i + 1).padStart(2, '0')

        return (
          <li
            key={project.name}
            className="project"
            // Open state lives in data-open, not className: Reveal adds "is-in" to this
            // element's class list, and changing className here would wipe it.
            data-open={open}
            data-reveal="rise"
            style={{ '--i': i } as CSSProperties}
          >
            <div className="project-head" onClick={() => toggle(i)}>
              <button type="button" className="project-toggle" aria-expanded={open} aria-controls={panelId}>
                <span className="meta mono">{number}</span>
                <span className="project-name">{project.name}</span>
                <span className="project-kind muted">{project.kind}</span>
              </button>

              {project.href && (
                <a
                  className="project-gh mono"
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                >
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              )}

              <span className="project-plus" aria-hidden="true">
                +
              </span>
            </div>

            {/* Animates 0fr -> 1fr; inert keeps closed content out of tab order and screen readers. */}
            <div id={panelId} className="project-panel" inert={!open}>
              <div className="project-panel-inner">
                <p>{project.oneLiner}</p>
                <p className="mono muted">{project.tags}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
