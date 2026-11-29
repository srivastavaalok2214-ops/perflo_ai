import { useRef, useState } from 'react'
import { useScene, Cursor, typeInto } from './scene'
import './scenes.css'

const Ml = ({ x, y }) => <i className="sc-ml" style={{ '--x': x, '--y': y }} />
const ASK = 'Reorder my skincare, same as last time'
const QUERY = 'Daily skincare set, same as last order'

// 01 Ask: the cursor clicks the box, the line types itself, Send goes, the message lands above
export function AskScene() {
  const card = useRef(null), box = useRef(null), send = useRef(null)
  const [text, setText] = useState(''), [focus, setFocus] = useState(false), [sent, setSent] = useState(false)
  const cur = useScene(card, {
    reset: () => { setText(''); setFocus(false); setSent(false) },
    play: (a) => {
      if (a.still) { setSent(true); return }
      a.enter()
      a.at(500, () => a.moveTo(box.current, 0.18, 0.55))
      a.at(1150, () => { a.click(); setFocus(true) })
      const done = typeInto(a, setText, ASK, 1300)
      a.at(done + 300, () => a.moveTo(send.current, 0.5, 0.55))
      a.at(done + 950, () => { a.click(); setSent(true); setText(''); setFocus(false) })
      a.at(done + 1700, () => a.hide())
    },
  })
  return (
    <div className="sc-card scn ask-scn" data-node="" ref={card}>
      <div className="sc-k"><span>Ask</span><span>Your agent</span></div>
      <div className="ask-feed"><div className={`ask-bubble${sent ? ' on' : ''}`}>{ASK}</div></div>
      <div className={`ask${focus ? ' focus' : ''}`} ref={box}>
        <span>{text || (!focus && <em className="ph">Ask your agent</em>)}{focus && <i className="caret" />}</span>
        <div className={`send${text.length === ASK.length ? ' ready' : ''}`} ref={send}>Send</div>
      </div>
      <Cursor cur={cur} />
    </div>
  )
}

// 02 Search: the query types itself, the stores come back one by one, the count goes up
const FOUND = [
  { id: 'sephora', name: 'Sephora', price: '$52.00', x: 11, y: 9 },
  { id: 'amazon', name: 'Amazon', price: '$48.00', x: 7, y: 6 },
  { id: 'walmart', name: 'Walmart', price: '$49.50', x: 7, y: 10 },
]
export function SearchScene() {
  const card = useRef(null), field = useRef(null)
  const [q, setQ] = useState(''), [focus, setFocus] = useState(false), [loading, setLoading] = useState(false), [shown, setShown] = useState(0)
  const cur = useScene(card, {
    reset: () => { setQ(''); setFocus(false); setLoading(false); setShown(0) },
    play: (a) => {
      if (a.still) { setQ(QUERY); setShown(3); return }
      a.enter()
      a.at(500, () => a.moveTo(field.current, 0.15, 0.55))
      a.at(1150, () => { a.click(); setFocus(true) })
      const done = typeInto(a, setQ, QUERY, 1300, 32)
      a.at(done + 200, () => { setFocus(false); setLoading(true); a.hide() })
      FOUND.forEach((_, i) => a.at(done + 900 + i * 550, () => setShown(i + 1)))
      a.at(done + 900 + 3 * 550, () => setLoading(false))
    },
  })
  return (
    <div className="sc-card scn" data-node="" ref={card}>
      <div className="sc-k"><span>Search</span><span className="srch-n">{shown} found</span></div>
      <div className={`q${focus ? ' focus' : ''}`} ref={field}>{q || <em className="ph">Search the stores you use</em>}{focus && <i className="caret" />}</div>
      <div className="srch-rows">
        {FOUND.map((s, i) => (
          <div key={s.id} className={`sc-row srch-row${i < shown ? ' in' : ''}${loading && i >= shown ? ' wait' : ''}`}>
            <Ml x={s.x} y={s.y} /><div className="sc-t"><b>Daily skincare set</b><small>{s.name}</small></div><span className="sc-p">{s.price}</span>
          </div>
        ))}
      </div>
      <Cursor cur={cur} />
    </div>
  )
}

// 04 Choose: Add to cart, the total counts up, the cursor goes to Place order and presses it
export function ChooseScene() {
  const card = useRef(null), add = useRef(null), place = useRef(null)
  const [added, setAdded] = useState(false), [total, setTotal] = useState(0), [placing, setPlacing] = useState(false)
  const cur = useScene(card, {
    reset: () => { setAdded(false); setTotal(0); setPlacing(false) },
    play: (a) => {
      if (a.still) { setAdded(true); setTotal(48); return }
      a.enter()
      a.at(500, () => a.moveTo(add.current, 0.5, 0.55))
      a.at(1200, () => { a.click(); setAdded(true) })
      for (let k = 1; k <= 16; k++) a.at(1250 + k * 40, () => setTotal(Math.round((48 * k) / 16 * 100) / 100))
      a.at(2300, () => a.moveTo(place.current, 0.5, 0.55))
      a.at(3000, () => { a.click(); setPlacing(true) })
      a.at(3700, () => a.hide())
    },
  })
  return (
    <div className="sc-card scn" data-node="" ref={card}>
      <div className="sc-k"><span>Choose</span><span>Amazon</span></div>
      <div className="sc-row"><Ml x={7} y={6} /><div className="sc-t"><b>Daily skincare set</b><small>{added ? 'Added to cart' : 'Amazon, lowest price'}</small></div>
        <span className={`chs-add${added ? ' done' : ''}`} ref={add}>{added ? 'x1' : 'Add to cart'}</span></div>
      <div className="cart"><span>Total</span><b>${total.toFixed(2)}</b></div>
      <div className={`sc-btn${placing ? ' busy' : ''}`} ref={place}>{placing ? <>Placing order<span className="dots"><i /><i /><i /></span></> : 'Place order'}</div>
      <Cursor cur={cur} />
    </div>
  )
}

// 05 Pay, the pain: the order goes to the store, the store asks "are you human", the agent can't, it hands it back
const TODOS = ['Open the store yourself', 'Sign in', 'Check the cart again', 'Enter your card details']
export function PayScene() {
  const card = useRef(null), box = useRef(null)
  const [stage, setStage] = useState(3), [todos, setTodos] = useState(4), [secs, setSecs] = useState(0)
  // stage: 0 placing, 1 the check appears, 2 blocked, 3 handed back
  const cur = useScene(card, {
    reset: () => { setStage(0); setTodos(0); setSecs(0) },
    play: (a) => {
      if (a.still) { setStage(3); setTodos(4); return }
      setStage(0); setTodos(0); setSecs(0)
      a.at(900, () => setStage(1))
      a.enter()
      a.at(1300, () => a.moveTo(box.current, 0.09, 0.5))
      a.at(2000, () => { a.click(); setStage(2) })
      a.at(2600, () => a.hide())
      a.at(3000, () => setStage(3))
      TODOS.forEach((_, i) => a.at(3500 + i * 420, () => setTodos(i + 1)))
      for (let k = 1; k <= 30; k++) a.at(3000 + k * 1000, () => setSecs(k))
    },
  }, { threshold: 0.5 })
  const t = 36 * 60 + 18 + secs
  return (
    <div className="sc-card scn pay-scn" data-node="" data-end="" ref={card}>
      <div className="sc-k"><span>Pay</span><span className={`pay-wait${stage === 3 ? ' on' : ''}`}>Waiting on you <span className="red">{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</span></span></div>
      <div className="pay-slot">
        <p className={`msg${stage === 3 ? ' on' : ''}`}><b>Found it, and your cart is ready.</b> But the store flagged me as a bot, so I can't place the order.</p>
        <div className={`pay-bar${stage < 3 ? ' on' : ''}`}><span>{stage === 0 ? 'Placing the order at Amazon' : stage === 1 ? 'Amazon wants a check first' : 'Blocked: flagged as a bot'}</span><i className={stage === 2 ? 'bad' : ''} /></div>
      </div>
      <div className={`wallx${stage >= 1 ? ' on' : ''}${stage === 2 ? ' shake' : ''}`} ref={box}><i className={stage >= 2 ? 'x' : ''} />Verify you are human</div>
      {TODOS.map((tx, i) => <div key={tx} className={`todo${i < todos ? ' on' : ''}`}><i />{tx}</div>)}
      <p className={`ask2${todos === 4 ? ' on' : ''}`}>Could you finish it?</p>
      <Cursor cur={cur} />
    </div>
  )
}
