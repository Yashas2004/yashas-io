import { XMLParser } from 'fast-xml-parser'
import { links } from './content'

// Fetches my latest Medium posts from the RSS feed. Runs on the server only
// (Medium blocks browser requests). The page revalidates once a day, so the
// feed is fetched at build time and then at most once every 24 hours.

export type Post = {
  title: string
  url: string
  date: string // "Nov 2, 2026"
  readTime: string // "6 min read"
  excerpt: string // plain text, no HTML
}

const WORDS_PER_MINUTE = 230

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

// Turns the post's HTML into plain text.
function stripHtml(html: string): string {
  return html
    .replace(/<figure[\s\S]*?<\/figure>/g, ' ') // drop images and their captions
    .replace(/<[^>]+>/g, ' ') // drop all other tags
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim()
}

// First ~180 characters, cut at a word boundary.
function shorten(text: string, max = 180): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  return cut.slice(0, cut.lastIndexOf(' ')) + '…'
}

// Medium adds "?source=rss..." to every link; drop it.
function cleanUrl(link: string): string {
  return link.split('?')[0]
}

// Returns [] if anything goes wrong, so the page can hide the Writing section.
export async function getPosts(limit: number): Promise<Post[]> {
  try {
    const res = await fetch(links.mediumFeed, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; portfolio-feed/1.0)' },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return []

    const feed = new XMLParser().parse(await res.text())
    let items = feed?.rss?.channel?.item ?? []
    if (!Array.isArray(items)) items = [items] // a feed with one post isn't an array

    return items.slice(0, limit).map((item: Record<string, string>) => {
      const text = stripHtml(item['content:encoded'] ?? '')
      const words = text.split(' ').length
      return {
        title: item.title,
        url: cleanUrl(item.link),
        date: dateFormat.format(new Date(item.pubDate)),
        readTime: `${Math.max(1, Math.round(words / WORDS_PER_MINUTE))} min read`,
        excerpt: shorten(text),
      }
    })
  } catch {
    return []
  }
}
