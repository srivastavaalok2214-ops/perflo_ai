import { useEffect, useRef } from 'react'

// Phones: a progressive (Gaussian) blur along the bottom of the screen on the first view, so the dashboard
// softens into the edge and the hero text gets the attention. It fades away as soon as the visitor scrolls.
export default function BottomBlur() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const f = () => { const o = Math.max(0, 1 - scrollY / (innerHeight * 0.35)); el.style.opacity = o.toFixed(3); el.style.visibility = o > 0 ? 'visible' : 'hidden' }
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f)
    return () => { removeEventListener('scroll', f); removeEventListener('resize', f) }
  }, [])
  return (
    <div className="pblur" ref={ref} aria-hidden="true">
      <i /><i /><i /><i /><i /><i />
    </div>
  )
}
