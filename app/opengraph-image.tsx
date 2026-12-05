import { ImageResponse } from 'next/og'
import { site } from '@/lib/content'

export const alt = `${site.name}: ${site.tagline}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 120px',
          background: '#0b0b0b',
          color: '#ededed',
        }}
      >
        <div style={{ fontSize: 24, letterSpacing: 6, color: '#8a8a8a', textTransform: 'uppercase' }}>
          {site.location}
        </div>
        <div style={{ fontSize: 120, fontStyle: 'italic', margin: '24px 0 28px', letterSpacing: -2 }}>{site.name}</div>
        <div style={{ fontSize: 34, color: '#8a8a8a' }}>{site.tagline}</div>
      </div>
    ),
    size,
  )
}
