import { useEffect, useRef } from 'react'

// The headline that reveals on scroll: letters start light, a stretch of blue liquid passes through them, they settle black.
function ShineHeading({ text }) {
  const ref = useRef(null)
  useEffect(() => {
    const h = ref.current
    const cs = [...h.querySelectorAll('.c')], N = cs.length, BAND = 7
    let last = -1, queued = false
    const tick = () => {
      queued = false
      const r = h.getBoundingClientRect(), vh = innerHeight
      const p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.45)))   // starts as it enters, done by mid-screen
      const front = Math.round(p * (N + BAND))
      if (front === last) return
      last = front
      // read every position first, then write, so the browser lays the page out once
      const lefts = cs.map((c, i) => { const d = front - i; return d > 0 && d <= BAND ? c.offsetLeft : null })
      cs.forEach((c, i) => {
        const d = front - i
        c.className = d > BAND ? 'c on' : d > 0 ? 'c lq' : 'c'
        if (lefts[i] !== null) c.style.setProperty('--o', -lefts[i] + 'px')
      })
    }
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(tick) } }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); tick()
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll) }
  }, [text])
  const words = text.trim().split(/\s+/)
  return (
    <h2 data-shine ref={ref}>
      {words.map((w, wi) => (
        <span key={wi}>{wi > 0 && ' '}<span className="w">{[...w].map((ch, ci) => <span className="c" key={ci}>{ch}</span>)}</span></span>
      ))}
    </h2>
  )
}

const STORES = [[7, 6, 'Amazon'], [8, 4, 'Etsy'], [7, 10, 'Walmart'], [11, 6, 'Best Buy'], [12, 4, 'Apple'], [14, 4, 'Nike'], [13, 4, 'Starbucks'], [14, 3, 'DoorDash'], [13, 3, 'Uber'], [9, 2, 'Airbnb'], [15, 4, 'IKEA'], [11, 9, 'Sephora'], [4, 8, 'The Home Depot'], [9, 6, 'AT&T']]

export default function Merch() {
  return (
    <section className="merch">
      <ShineHeading text="Stores, airlines, gift cards and carriers your agent can buy from today" />
      <div className="mgrid">
        {STORES.map(([x, y, n]) => <div className="mc" key={n}><i className="ml" style={{ '--x': x, '--y': y }} /><span>{n}</span></div>)}
        <a className="mc more" href="https://perflo.ai/commerce"><b>+10 more</b><span>See the full catalog &rarr;</span></a>
      </div>
    </section>
  )
}
