import { useEffect, useRef, useState } from 'react'
import './scenes.css'

// The "It compares" card, acted out: a cursor checks each store's price, the rows sort themselves lowest first, the
// cheapest one lights up, the others get struck through, and the cursor picks it. Plays once each time the card comes
// on screen; people who ask for less motion just see the end.
const STORES = [
  { id: 'sephora', name: 'Sephora', price: '$52.00', v: 52, x: 11, y: 9 },
  { id: 'amazon', name: 'Amazon', price: '$48.00', v: 48, x: 7, y: 6 },
  { id: 'walmart', name: 'Walmart', price: '$49.50', v: 49.5, x: 7, y: 10 },
]
const SORTED = [...STORES].sort((a, b) => a.v - b.v).map((s) => s.id)
const ROW_H = 52

export default function CompareScene() {
  const cardRef = useRef(null), priceRefs = useRef({}), rowRefs = useRef({})
  const [checked, setChecked] = useState({})        // prices the cursor has looked at
  const [sorted, setSorted] = useState(false)       // rows in price order, cheapest marked
  const [picked, setPicked] = useState(false)
  const [cur, setCur] = useState({ x: 0, y: 0, on: false, press: 0 })

  useEffect(() => {
    const card = cardRef.current
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let timers = []
    const at = (ms, fn) => timers.push(setTimeout(fn, ms))
    const reset = () => { timers.forEach(clearTimeout); timers = []; setChecked({}); setSorted(false); setPicked(false); setCur((c) => ({ ...c, on: false })) }
    // where an element sits inside the card (the cursor's tip goes there)
    const spot = (el, fx = 0.5, fy = 0.5) => {
      const C = card.getBoundingClientRect(), r = el.getBoundingClientRect()
      return { x: r.left - C.left + r.width * fx, y: r.top - C.top + r.height * fy }
    }
    const moveTo = (el, fx, fy) => setCur((c) => ({ ...c, ...spot(el, fx, fy), on: true }))
    const click = () => setCur((c) => ({ ...c, press: c.press + 1 }))

    const play = () => {
      if (still) { setChecked({ sephora: 1, amazon: 1, walmart: 1 }); setSorted(true); setPicked(true); return }
      const C = card.getBoundingClientRect()
      setCur({ x: C.width - 24, y: C.height + 10, on: false, press: 0 })      // comes in from the bottom right
      at(250, () => setCur((c) => ({ ...c, on: true })))
      // look at each price in the order they came in
      STORES.forEach((s, i) => {
        at(500 + i * 850, () => moveTo(priceRefs.current[s.id], 0.2, 0.6))
        at(1050 + i * 850, () => setChecked((k) => ({ ...k, [s.id]: 1 })))
      })
      // sort, lowest first
      at(3200, () => setSorted(true))
      // pick the cheapest
      at(4100, () => moveTo(rowRefs.current.amazon, 0.4, 0.55))
      at(4800, () => { click(); setPicked(true) })
      at(5600, () => setCur((c) => ({ ...c, on: false })))
    }

    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); else reset() }, { threshold: 0.6 })
    io.observe(card)
    return () => { io.disconnect(); timers.forEach(clearTimeout) }
  }, [])

  const order = sorted ? SORTED : STORES.map((s) => s.id)
  return (
    <div className="sc-card cmp" data-node="" ref={cardRef}>
      <div className="sc-k"><span>Compare</span><span className="cmp-state">{sorted ? 'Lowest first' : 'Checking prices'}</span></div>
      <div className="cmp-rows" style={{ height: ROW_H * STORES.length }}>
        {STORES.map((s) => {
          const pos = order.indexOf(s.id), best = sorted && s.id === SORTED[0]
          return (
            <div key={s.id} ref={(el) => { rowRefs.current[s.id] = el }}
              className={`cmp-row${pos === 0 ? ' first' : ''}${best ? ' best' : ''}${best && picked ? ' picked' : ''}`}
              style={{ transform: `translateY(${pos * ROW_H}px)` }}>
              <i className="sc-ml" style={{ '--x': s.x, '--y': s.y }} />
              <div className="sc-t"><b>Daily skincare set</b><small>{best ? `${s.name}, lowest price` : s.name}</small></div>
              <span className={`cmp-p${checked[s.id] ? ' seen' : ''}${sorted && !best ? ' cut' : ''}`} ref={(el) => { priceRefs.current[s.id] = el }}>{s.price}</span>
            </div>
          )
        })}
      </div>
      <span className={`cmp-cursor${cur.on ? ' on' : ''}`} style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }} aria-hidden="true">
        <span key={cur.press} className={cur.press ? 'ring go' : 'ring'} />
        <svg width="20" height="22" viewBox="0 0 22 24"><path d="M2.5 1.8 19 12.6l-7.4 1.3-3.6 6.9z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      </span>
    </div>
  )
}
