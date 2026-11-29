import { useEffect, useRef } from 'react'
import { createLiquid } from '../engine/liquid'
import { onTick, reducedMotion, watchVisible } from '../engine/ticker'

// A canvas filled with the blue liquid. It only draws while it is on screen, and renders at `scale` of its CSS size
// (the liquid is soft, so a half-size render stretched up looks the same and costs a quarter of the pixels).
export default function Liquid({ z = 1, speed = 1, scale = 0.55, maxPx = 1100, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const L = createLiquid(cv, { z })
    if (!L) { cv.remove(); return }
    let visible = false
    const stopWatch = watchVisible(cv, (v) => { visible = v })
    const t0 = performance.now(), still = reducedMotion()
    let drewStill = false
    const off = onTick((now) => {
      if (!visible || (still && drewStill)) return
      const w = cv.clientWidth, h = cv.clientHeight
      if (!w || !h) return
      const k = Math.min(scale, maxPx / Math.max(w, h))
      L.resize(w * k, h * k)
      L.draw(still ? 12 : ((now - t0) / 1000) * speed + 12)
      drewStill = true
    })
    return () => { off(); stopWatch(); L.dispose() }
  }, [z, speed, scale, maxPx])
  return <canvas ref={ref} className={className} aria-hidden="true" />
}
