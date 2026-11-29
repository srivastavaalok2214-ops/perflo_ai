import { useEffect, useRef, useState } from 'react'

// Shared bits for the acted-out story cards: a cursor that glides and clicks, and a little timeline that plays once each
// time the card comes on screen (and resets when it leaves). People who ask for less motion get the end state at once.
export function useScene(cardRef, script, { threshold = 0.6 } = {}) {
  const [cur, setCur] = useState({ x: 0, y: 0, on: false, press: 0 })
  const scriptRef = useRef(script); scriptRef.current = script
  useEffect(() => {
    const card = cardRef.current
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let timers = []
    const at = (ms, fn) => timers.push(setTimeout(fn, ms))
    const spot = (el, fx = 0.5, fy = 0.5) => {
      const C = card.getBoundingClientRect(), r = el.getBoundingClientRect()
      return { x: r.left - C.left + r.width * fx, y: r.top - C.top + r.height * fy }
    }
    const api = {
      at,
      still,
      moveTo: (el, fx, fy) => el && setCur((c) => ({ ...c, ...spot(el, fx, fy), on: true })),
      click: () => setCur((c) => ({ ...c, press: c.press + 1 })),
      hide: () => setCur((c) => ({ ...c, on: false })),
      enter: () => { const C = card.getBoundingClientRect(); setCur({ x: C.width - 24, y: C.height + 10, on: false, press: 0 }); at(250, () => setCur((c) => ({ ...c, on: true }))) },
    }
    const io = new IntersectionObserver(([e]) => {
      timers.forEach(clearTimeout); timers = []
      if (e.isIntersecting) scriptRef.current.play(api)
      else { scriptRef.current.reset(); api.hide() }
    }, { threshold })
    io.observe(card)
    return () => { io.disconnect(); timers.forEach(clearTimeout) }
  }, [cardRef, threshold])
  return cur
}

export function Cursor({ cur }) {
  return (
    <span className={`cmp-cursor${cur.on ? ' on' : ''}`} style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }} aria-hidden="true">
      <span key={cur.press} className={cur.press ? 'ring go' : 'ring'} />
      <svg width="20" height="22" viewBox="0 0 22 24"><path d="M2.5 1.8 19 12.6l-7.4 1.3-3.6 6.9z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
    </span>
  )
}

// types `text` into a setter, one character at a time, starting at `start` ms
export function typeInto(api, set, text, start, perChar = 38) {
  for (let i = 1; i <= text.length; i++) api.at(start + i * perChar, () => set(text.slice(0, i)))
  return start + text.length * perChar
}
