import { useEffect, useRef } from 'react'

// The page transition from the dial into Products, on scroll. A Perflo-blue panel rises from the bottom with one smooth
// arc for its top edge (a dome on the corners, tallest halfway, flat at the top) and covers the screen; then it keeps
// going up, its bottom edge arcing the same way, and uncovers Products underneath. The block overlaps the last screen
// of the dial and the first screen of Products, so the panel passes over both. Scrolling back plays it in reverse.
// The arc maths is Cue's ArcReveal.
const COLOR = '#9db0ff', DOME = 0.22, SMOOTH = 0.13

export default function ArcReveal() {
  const root = useRef(null), stage = useRef(null), path = useRef(null), svg = useRef(null), art = useRef(null)
  const rimSvg = useRef(null), rimTop = useRef(null), rimBot = useRef(null), light = useRef(null)
  useEffect(() => {
    let cur = -1, raf = 0
    const clamp = (v) => Math.min(1, Math.max(0, v))
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    // y of an edge that travels from the bottom (t = 0) to the top (t = 1), and its dome
    const edge = (t, vh, W) => {
      const dMax = Math.min(vh * DOME, (W * DOME * 2) / 3)
      return { side: vh - (vh + 2) * t, d: dMax * Math.pow(Math.sin(Math.PI * t), 0.6) }
    }
    const loop = () => {
      const r = root.current.getBoundingClientRect(), room = r.height - innerHeight
      const target = room > 0 ? clamp(-r.top / room) : 0
      cur = cur < 0 ? target : cur + (target - cur) * SMOOTH
      if (Math.abs(target - cur) < 0.0002) cur = target
      const W = innerWidth, vh = innerHeight
      svg.current.setAttribute('viewBox', `0 0 ${W} ${vh}`)
      // first half: the top edge rises and covers; second half: the bottom edge rises and uncovers
      // eased, so each edge sets off and lands softly
      const up = ease(clamp(cur / 0.5)), out = ease(clamp((cur - 0.5) / 0.5))
      const a = edge(up, vh, W), b = edge(out, vh, W)
      const topC = `M0 ${a.side} Q ${W / 2} ${a.side - 2 * a.d} ${W} ${a.side}`
      const botC = `M${W} ${b.side} Q ${W / 2} ${b.side - 2 * b.d} 0 ${b.side}`
      const bottom = out > 0 ? `L ${W} ${b.side} Q ${W / 2} ${b.side - 2 * b.d} 0 ${b.side} Z` : `L ${W} ${vh + 4} L 0 ${vh + 4} Z`
      const d = up <= 0 || out >= 1 ? 'M0 0' : topC + ' ' + bottom
      path.current.setAttribute('d', d)
      art.current.style.clipPath = `path('${d}')`
      // a thin light along each moving edge, like the rim of glass
      rimSvg.current.setAttribute('viewBox', `0 0 ${W} ${vh}`)
      rimTop.current.setAttribute('d', up > 0 && up < 1 && out < 1 ? topC : 'M0 0')
      rimBot.current.setAttribute('d', out > 0 && out < 1 ? botC : 'M0 0')
      // the light inside drifts a little against the scroll, for depth
      light.current.style.transform = `translateY(${((cur - 0.5) * -70).toFixed(1)}px)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div ref={root} aria-hidden="true" style={{ position: 'relative', zIndex: 5, height: '250vh', margin: '-90vh 0', pointerEvents: 'none' }}>
      <div ref={stage} style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        <svg ref={svg} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}><path ref={path} fill={COLOR} d="M0 0" /></svg>
        {/* the Products band's soft blue light, clipped to the arc: deep streak, bright blue, sky glow, pale haze */}
        <div ref={art} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#c9d6ff' }}>
          <div ref={light} style={{ position: 'absolute', inset: '-60px 0', willChange: 'transform' }}>
          <span style={{ position: 'absolute', left: '-14%', top: '14%', width: '72%', height: '18%', borderRadius: '50%', background: '#1f3fd0', filter: 'blur(40px)', transform: 'rotate(5deg)' }} />
          <span style={{ position: 'absolute', left: '8%', top: '22%', width: '110%', height: '24%', borderRadius: '50%', background: '#4c78f0', filter: 'blur(60px)', opacity: .85 }} />
          <span style={{ position: 'absolute', left: '-10%', top: '42%', width: '120%', height: '26%', borderRadius: '50%', background: '#9ec2ff', filter: 'blur(70px)', opacity: .9 }} />
          <span style={{ position: 'absolute', left: '28%', top: '50%', width: '44%', height: '16%', borderRadius: '50%', background: '#7fd0ff', filter: 'blur(60px)', opacity: .6 }} />
          <span style={{ position: 'absolute', left: '0', top: '66%', width: '110%', height: '30%', borderRadius: '50%', background: '#dfe4ff', filter: 'blur(70px)' }} />
          </div>
        </div>
        <svg ref={rimSvg} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
          <defs><linearGradient id="arcRim" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
          <path ref={rimTop} d="M0 0" fill="none" stroke="url(#arcRim)" strokeWidth="2" />
          <path ref={rimBot} d="M0 0" fill="none" stroke="url(#arcRim)" strokeWidth="2" />
        </svg>
      </div>
    </div>
  )
}
