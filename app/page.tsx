import type { CSSProperties, ReactNode } from 'react'
import { Nav } from '@/components/nav'
import { SmoothScroll } from '@/components/smooth-scroll'
import { Reveal } from '@/components/reveal'
import { ProjectList } from '@/components/ProjectList'
import { SmokeBackground } from '@/components/SmokeBackground'
import { ArrowUpRight, SocialIcon } from '@/components/icons'
import { experience, links, projects, recognition, site, socials } from '@/lib/content'
import { getPosts } from '@/lib/medium'

// Rebuild this page (and re-fetch the Medium feed) at most once a day.
export const revalidate = 86400

// Props for links that open in a new tab.
const external = { target: '_blank', rel: 'noopener noreferrer' }

// Mailto links open in the same tab; everything else opens in a new one.
const linkProps = (href: string) => (href.startsWith('http') ? external : {})

// "--i" sets the stagger delay for list rows (see .reveal in globals.css).
const stagger = (i: number) => ({ '--i': i }) as CSSProperties

const pad = (n: number) => String(n).padStart(2, '0')

// A row that is a link when it has an href, and plain text when it doesn't.
function MaybeLink({ href, className, children }: { href?: string; className: string; children: ReactNode }) {
  if (!href) return <div className={className}>{children}</div>
  return (
    <a className={className} href={href} {...external}>
      {children}
    </a>
  )
}

function SectionHeading({ id, number, title }: { id: string; number: number; title: string }) {
  return (
    <div className="section-heading">
      <p className="label mono" data-reveal="fade">
        {pad(number)}
      </p>
      <h2 id={id} className="serif" data-reveal="rise" style={stagger(1)}>
        {title}
      </h2>
    </div>
  )
}

export default async function Page() {
  const posts = await getPosts(4)
  const [featured, ...olderPosts] = posts

  // Writing is hidden when the feed is empty, so the numbers after it shift up by one.
  const hasWriting = posts.length > 0
  const number = {
    experience: 1,
    work: 2,
    writing: 3,
    recognition: hasWriting ? 4 : 3,
    contact: hasWriting ? 5 : 4,
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SmokeBackground />
      <Nav />
      <SmoothScroll />
      <Reveal />

      <main id="main" className="page">
        <section className="hero" aria-labelledby="hero-name">
          <p className="label mono" data-reveal="fade">
            {site.location}
          </p>
          <h1 id="hero-name" className="hero-name serif" data-reveal="fade-slow">
            {site.name}
          </h1>
          <p className="hero-tagline" data-reveal="fade" style={stagger(4)}>
            {site.tagline}
          </p>
          {site.about.length > 0 && (
            <div className="hero-about" data-reveal="fade" style={stagger(5)}>
              {site.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          )}
          <ul className="inline-links" data-reveal="fade" style={stagger(6)}>
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} {...linkProps(s.href)}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <aside className="currently" aria-label="Currently" data-reveal="rise">
          <p className="label mono">currently</p>
          <p>{site.currently}</p>
        </aside>

        <section id="experience" className="section" aria-labelledby="experience-title">
          <SectionHeading id="experience-title" number={number.experience} title="Experience" />
          <ul className="rows" data-reveal="line">
            {experience.map((job, i) => (
              <li key={job.company} data-reveal="rise" style={stagger(i)}>
                <div className="row">
                  <span className="meta mono">{job.year || '—'}</span>
                  <span>
                    {job.company} <span className="muted">· {job.role}</span>
                    <span className="muted row-sub">{job.oneLiner}</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="work" className="section" aria-labelledby="work-title">
          <SectionHeading id="work-title" number={number.work} title="Selected work" />
          <ProjectList projects={projects} />
          <a className="more-link mono" href={links.githubRepos} {...external}>
            more on GitHub <span aria-hidden="true">→</span>
          </a>
        </section>

        {hasWriting && (
          <section id="writing" className="section" aria-labelledby="writing-title">
            <div className="section-head">
              <SectionHeading id="writing-title" number={number.writing} title="Writing" />
              <a className="see-all mono" href={links.medium} {...external}>
                see all <span aria-hidden="true">→</span>
              </a>
            </div>

            <a className="post-featured" href={featured.url} {...external} data-reveal="fade">
              <h3 className="serif">{featured.title}</h3>
              {featured.excerpt && <p className="post-excerpt">{featured.excerpt}</p>}
              <p className="meta mono">
                {featured.date} · {featured.readTime}
                <ArrowUpRight className="arrow" />
              </p>
            </a>

            {olderPosts.length > 0 && (
              <ul className="rows" data-reveal="line">
                {olderPosts.map((post, i) => (
                  <li key={post.url} data-reveal="rise" style={stagger(i)}>
                    <a className="row row-post" href={post.url} {...external}>
                      <span className="meta mono">{post.date}</span>
                      <span>{post.title}</span>
                      <ArrowUpRight className="arrow" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section id="recognition" className="section" aria-labelledby="recognition-title">
          <SectionHeading id="recognition-title" number={number.recognition} title="Recognition" />
          <ul className="rows" data-reveal="line">
            {recognition.map((r, i) => (
              <li key={r.title} data-reveal="rise" style={stagger(i)}>
                <MaybeLink className="row" href={r.href}>
                  <span className="meta mono">{r.year}</span>
                  <span>
                    {r.title}
                    <span className="muted row-sub">{r.detail}</span>
                  </span>
                  {r.href ? <ArrowUpRight className="arrow" /> : <span />}
                </MaybeLink>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="section" aria-labelledby="contact-title">
          <SectionHeading id="contact-title" number={number.contact} title="Contact" />
          <p className="contact-lede">Reach me by email.</p>
          <ul className="contact-links">
            <li data-reveal="slide">
              <a className="serif" href={`mailto:${links.email}`}>
                {links.email}
              </a>
            </li>
            {socials
              .filter((s) => s.label !== 'Email')
              .map((s, i) => (
                <li key={s.label} data-reveal="slide" style={stagger(i + 1)}>
                  <a className="serif" href={s.href} {...external}>
                    {/* Show the address itself, e.g. github.com/Yashas2004 */}
                    {s.href.replace(/^https:\/\/(www\.)?/, '')}
                  </a>
                </li>
              ))}
          </ul>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <ul className="footer-links mono">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} {...linkProps(s.href)}>
                  <SocialIcon name={s.label} />
                  {s.label.toLowerCase()}
                </a>
              </li>
            ))}
          </ul>
          <p className="mono">© 2026 {site.name}</p>
        </div>
      </footer>
    </>
  )
}
