'use client'

import { useEffect, useRef } from 'react'
import { onScroll } from './smooth-scroll'

// ─── Tunables ───────────────────────────────────────────────────────────────
// Colours
const DARK = '#0b0b0b' // background, and where the smoke is thinnest
const MID = '#0f3d2e' // body of the smoke
const HIGHLIGHT = '#2fbf8a' // brightest wisps, used sparingly

// Brightness (0 = invisible, 1 = full colour)
const REST_INTENSITY = 0.3 // when the page is still
const SCROLL_INTENSITY = 0.7 // at full scroll speed
const REST_HIGHLIGHT = 0.25 // how much of HIGHLIGHT shows at rest
const SCROLL_HIGHLIGHT = 0.8 // ...and at full scroll speed
const VELOCITY_FOR_MAX = 35 // Lenis velocity (px per frame) that counts as full speed

// Motion
const SPEED = 0.04 // how fast the smoke swirls at rest
const SCROLL_SPEED_BOOST = 6 // swirl speed multiplier added at full scroll speed
const SCROLL_FLOW = 0.35 // extra drift in the scroll direction at full speed
const SCROLL_PARALLAX = 0.25 // how far the smoke moves per screen-height scrolled
const RISE_MS = 150 // smoothing when speeding up
const SETTLE_MS = 300 // smoothing when slowing down (≈1s to settle fully)
const NOISE_SCALE = 1.6 // bigger = smaller, busier swirls

// Keeping text readable: the smoke fades out behind the centre column.
const CLEAR_HALF_WIDTH = 360 // px from the centre where smoke is at its dimmest (content is 340)
const FADE_WIDTH = 320 // px over which it fades back in towards the edges
const CENTER_LEVEL = 0.12 // smoke strength left behind the text (0 = none)
const VIGNETTE = 0.35 // extra darkening at the top and bottom of the screen

// Cursor glow (desktop only)
const MOUSE_GLOW = 0.25
const MOUSE_RADIUS = 220 // px

// Performance
const RESOLUTION = 0.5 // render at this fraction of screen size, then upscale
const MAX_DPR = 1.5
const MOBILE_WIDTH = 640
const MOBILE_RESOLUTION = 0.35
const MOBILE_INTENSITY = 0.7 // multiplies all brightness on small screens
const REST_FPS = 30 // the slow resting drift doesn't need 60fps
const IGNORE_HEIGHT_CHANGE = 150 // px; smaller height-only resizes (mobile address bar) are ignored
// ────────────────────────────────────────────────────────────────────────────

const VERTEX_SHADER = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

// Domain-warped fBm: fractal noise whose input is pushed around by more fractal
// noise, twice over. That self-warping is what makes it look like slow ink or smoke.
const fragmentShader = (octaves: number) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;          // canvas size in pixels
uniform float uTime;        // flow time (runs faster while scrolling)
uniform vec2 uOffset;       // scroll offset in noise space
uniform float uIntensity;
uniform float uHighlight;
uniform float uScale;
uniform vec2 uMouse;        // cursor in canvas pixels
uniform float uMouseGlow;
uniform float uMouseRadius;
uniform float uClearHalf;   // px, see CLEAR_HALF_WIDTH
uniform float uFade;        // px, see FADE_WIDTH
uniform float uCenterLevel;
uniform float uVignette;
uniform vec3 uDark;
uniform vec3 uMid;
uniform vec3 uHigh;

// 2D simplex noise (Ashima Arts / Stefan Gustavson, MIT licence).
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 a0 = x - floor(x + 0.5);
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// Fractal Brownian motion: layers of noise, each finer and fainter. Roughly -1..1.
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rotate = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < ${octaves}; i++) {
    value += amplitude * snoise(p);
    p = rotate * p * 2.0 + vec2(1.7, 9.2);
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 p = gl_FragCoord.xy / uRes.y * uScale + uOffset;
  float t = uTime;

  // Warp twice, then sample.
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.6)), fbm(p + vec2(5.2, 1.3) - vec2(t * 0.4, 0.0)));
  vec2 r = vec2(fbm(p + 2.0 * q + vec2(1.7, 9.2) + t * 0.3), fbm(p + 2.0 * q + vec2(8.3, 2.8) - t * 0.25));
  float density = clamp(fbm(p + 2.0 * r) * 0.5 + 0.5, 0.0, 1.0);

  // Colour: dark -> mid green, with highlights only in the densest, most-warped wisps.
  vec3 color = mix(uDark, uMid, smoothstep(0.35, 0.85, density));
  float highlight = smoothstep(0.65, 0.95, density) * clamp(length(r), 0.0, 1.0);
  color = mix(color, uHigh, highlight * uHighlight);

  // Mask: strong at the left/right edges, faint behind the centre column, darker top and bottom.
  float fromCenter = abs(gl_FragCoord.x - uRes.x * 0.5);
  float mask = mix(uCenterLevel, 1.0, smoothstep(uClearHalf, uClearHalf + uFade, fromCenter));
  float y = gl_FragCoord.y / uRes.y;
  mask *= mix(1.0 - uVignette, 1.0, smoothstep(0.0, 0.25, y) * smoothstep(1.0, 0.75, y));

  // Gentle glow around the cursor (also masked, so it never brightens behind text).
  float d = length(gl_FragCoord.xy - uMouse) / uMouseRadius;
  float glow = exp(-d * d) * uMouseGlow * density;

  float strength = clamp(mask * (uIntensity + glow), 0.0, 1.0);
  gl_FragColor = vec4(mix(uDark, color, strength), 1.0);
}
`

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('SmokeBackground shader error:', gl.getShaderInfoLog(shader))
    return null
  }
  return shader
}

// A fixed WebGL canvas behind the page. If WebGL isn't available the canvas
// stays empty and the plain dark body background shows instead.
export function SmokeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    })
    if (!gl) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.innerWidth < MOBILE_WIDTH

    // ── Set up the shader program and a single full-screen triangle ──
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader(isMobile ? 4 : 5))
    if (!vertex || !fragment) return

    const program = gl.createProgram()!
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    gl.useProgram(program)

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const u = (name: string) => gl.getUniformLocation(program, name)
    gl.uniform3fv(u('uDark'), hexToRgb(DARK))
    gl.uniform3fv(u('uMid'), hexToRgb(MID))
    gl.uniform3fv(u('uHigh'), hexToRgb(HIGHLIGHT))
    gl.uniform1f(u('uScale'), NOISE_SCALE)
    gl.uniform1f(u('uCenterLevel'), CENTER_LEVEL)
    gl.uniform1f(u('uVignette'), VIGNETTE)

    // ── Sizing: CSS pixels -> canvas pixels ──
    // The canvas is 100lvh tall in CSS (the large viewport, as if the mobile address bar
    // were hidden), so its height doesn't change while the bar slides in and out.
    let pxScale = 1 // canvas pixels per CSS pixel
    let cssWidth = 0 // canvas size in CSS pixels, as of the last resize()
    let cssHeight = 0
    let windowHeight = 0 // window.innerHeight at the last resize(), to measure height-only changes
    function resize() {
      cssWidth = window.innerWidth
      cssHeight = canvas.clientHeight || window.innerHeight
      windowHeight = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      pxScale = dpr * (cssWidth < MOBILE_WIDTH ? MOBILE_RESOLUTION : RESOLUTION)
      canvas.width = Math.round(cssWidth * pxScale)
      canvas.height = Math.round(cssHeight * pxScale)
      gl!.viewport(0, 0, canvas.width, canvas.height)
      gl!.uniform2f(u('uRes'), canvas.width, canvas.height)
      gl!.uniform1f(u('uClearHalf'), CLEAR_HALF_WIDTH * pxScale)
      gl!.uniform1f(u('uFade'), FADE_WIDTH * pxScale)
      gl!.uniform1f(u('uMouseRadius'), MOUSE_RADIUS * pxScale)
    }

    // ── Animation state ──
    let flowTime = 0 // advances faster while scrolling
    let flowDrift = 0 // extra movement in the scroll direction
    let scrollY = window.scrollY // Lenis only reports once scrolling starts
    let velocity = 0 // smoothed, signed, -1..1 (1 = full speed downwards)
    let targetVelocity = 0
    let lastScrollEvent = 0
    let mouseX = -1e4
    let mouseY = -1e4
    let frame = 0
    let lastTime = 0
    let lastDraw = 0

    function draw() {
      const energy = Math.abs(velocity) // 0 at rest, 1 at full scroll speed
      const brightness = isMobile ? MOBILE_INTENSITY : 1
      const offsetY = (scrollY / cssHeight) * SCROLL_PARALLAX + flowDrift

      gl!.uniform1f(u('uTime'), flowTime)
      // Subtracting moves the smoke up the screen as the page scrolls down.
      gl!.uniform2f(u('uOffset'), 0, -offsetY)
      gl!.uniform1f(u('uIntensity'), (REST_INTENSITY + (SCROLL_INTENSITY - REST_INTENSITY) * energy) * brightness)
      gl!.uniform1f(u('uHighlight'), REST_HIGHLIGHT + (SCROLL_HIGHLIGHT - REST_HIGHLIGHT) * energy)
      gl!.uniform2f(u('uMouse'), mouseX * pxScale, (cssHeight - mouseY) * pxScale)
      gl!.uniform1f(u('uMouseGlow'), reducedMotion || isMobile ? 0 : MOUSE_GLOW)
      gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    }

    function tick(time: number) {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(lastTime ? time - lastTime : 16, 100) // ms, capped after tab switches
      lastTime = time

      // Lenis stops sending events once it settles; treat silence as "stopped".
      if (time - lastScrollEvent > 120) targetVelocity = 0

      // Exponential smoothing (frame-rate independent): quick to rise, slower to settle.
      const rising = Math.abs(targetVelocity) > Math.abs(velocity)
      velocity += (targetVelocity - velocity) * (1 - Math.exp(-dt / (rising ? RISE_MS : SETTLE_MS)))

      const energy = Math.abs(velocity)
      flowTime += (dt / 1000) * SPEED * (1 + SCROLL_SPEED_BOOST * energy)
      flowDrift += (dt / 1000) * SCROLL_FLOW * velocity

      // At rest, draw at a lower frame rate to save battery.
      if (energy < 0.01 && time - lastDraw < 1000 / REST_FPS) return
      lastDraw = time
      draw()
    }

    function start() {
      if (!frame && !document.hidden && !reducedMotion) {
        lastTime = 0
        frame = requestAnimationFrame(tick)
      }
    }
    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
    }

    // Re-setup only when the width changes (or on rotation). Small height-only changes are
    // the mobile address bar showing/hiding; re-setting up then would make the smoke jump.
    function handleResize() {
      const widthChanged = window.innerWidth !== cssWidth
      const heightChange = Math.abs(window.innerHeight - windowHeight)
      if (!widthChanged && heightChange < IGNORE_HEIGHT_CHANGE) return
      resize()
      draw()
    }
    function handleOrientation() {
      resize()
      draw()
    }
    function handleVisibility() {
      if (document.hidden) stop()
      else start()
    }
    function handleMouse(event: MouseEvent) {
      mouseX = event.clientX
      mouseY = event.clientY
    }

    resize()
    draw() // with reduced motion this single static frame is all that's ever drawn
    start()

    window.addEventListener('resize', handleResize)
    screen.orientation?.addEventListener('change', handleOrientation)
    document.addEventListener('visibilitychange', handleVisibility)
    canvas.addEventListener('webglcontextlost', stop)
    if (!reducedMotion && !isMobile) window.addEventListener('mousemove', handleMouse, { passive: true })

    // Lenis only exists when motion is allowed, so this never fires with reduced motion.
    const unsubscribe = onScroll((lenisVelocity, lenisScroll) => {
      scrollY = lenisScroll
      targetVelocity = Math.max(-1, Math.min(1, lenisVelocity / VELOCITY_FOR_MAX))
      lastScrollEvent = performance.now()
    })

    return () => {
      stop()
      unsubscribe()
      window.removeEventListener('resize', handleResize)
      screen.orientation?.removeEventListener('change', handleOrientation)
      document.removeEventListener('visibilitychange', handleVisibility)
      canvas.removeEventListener('webglcontextlost', stop)
      window.removeEventListener('mousemove', handleMouse)
    }
  }, [])

  return <canvas ref={canvasRef} className="smoke-bg" aria-hidden="true" />
}
