import { useEffect, useRef, useState } from 'react'
import './products.css'
import './productsTabs.css'

// Products, in the agent-builder layout: a heading row, then a white card with the five products as pills on the
// left (the open one shows its line), a promo under them that follows the open product, and on the right a soft
// blue band with a glass bar that types out a real order for that product. Autoplay opens them in turn until the
// visitor clicks. All words are Perflo's own; the typed bar lines are built from Perflo's demo orders.
const LOGO = 'https://perflo.ai/site-assets/7420c99a035ee0f6a8e8cb251f06705f.svg'
const ROWS = [
  { label: 'Agentic commerce', text: 'Buy from real stores, airlines and carriers', prompt: 'Flight to Chicago, Delta, $148.00...', fact: '21 US retailers, 57 airlines, 2,498 gift cards and 184 carriers.', cta: 'Explore Agentic commerce', c: ['#1f3fd0', '#5a8cf0', '#9ec2ff', '#c9d4ff'] },
  { label: 'Scoped card', text: 'One card per user, topped up for each order', prompt: 'Trip agent card topped up to $148.00...', fact: 'Topped up to the exact order amount, then it closes.', cta: 'Explore Scoped card', c: ['#2a35c9', '#6b78f0', '#b3bcff', '#dde1ff'] },
  { label: 'Card vault', building: true, text: "Your user's own card, behind a passkey", prompt: 'Approve $34.20 at Corner Books with Face ID...', fact: 'Your user approves with Face ID. They keep their points.', cta: 'Explore Card vault', c: ['#0d6fc4', '#3fa8ec', '#97d6ff', '#cfeeff'] },
  { label: 'Pay per use', text: 'Pay for one API call at a time', prompt: 'One API call, paid as it runs...', fact: 'Pay for one API call at a time', cta: 'Explore Pay per use', c: ['#3b2fd0', '#7d6cf3', '#c3b1ff', '#e2d9ff'] },
  { label: 'Agentic banking and wallet', text: 'Real accounts and stablecoin wallets with rules no one can bypass', prompt: 'Open an account with a spending rule...', fact: 'Real accounts and stablecoin wallets with rules no one can bypass', cta: 'Explore Agentic banking and wallet', c: ['#16259e', '#4660e6', '#8fa6ff', '#d3dbff'] },
]
const SPRITE = 'https://perflo.ai/site-assets/82e3f0497b25a6496ed4a16ef545a66b.webp'
const Ml = ({ x, y, s = 36 }) => <i className="pt-ml" style={{ width: s, height: s, backgroundImage: `url(${SPRITE})`, backgroundSize: `${s * 16}px auto`, backgroundPosition: `${-x * s}px ${-y * s}px` }} />
const STORES = [['Amazon', 7, 6], ['Walmart', 7, 10], ['Delta', 8, 6], ['Best Buy', 11, 6], ['Etsy', 8, 4], ['Target', 5, 4], ["Lowe's", 14, 5], ['AT&T', 9, 6], ['Chewy', 1, 7], ['The Home Depot', 4, 8]]
const LEDGER = [
  ['CP', 'Customer paid in', 'ACH, matched to invoice 1042', '+$4,200.00', 'Received', 'g'],
  ['SP', 'Supplier in Sao Paulo', 'Pix', 'R$9,200', 'Autopaid', 'g'],
  ['DP', 'Data provider', 'Allowlisted address, gasless', '5 USDC', 'Autopaid', 'g'],
  ['UA', 'Unknown address', 'Over the per-transfer limit', '640 USDC', 'Blocked', 'x'],
]
const PAY = [
  ['Gift card, $50', 'Gifting agent', '$50.00', 'ok', 'Autopaid', [12, 6], 0],
  ['Page scrape', 'Research agent, MPP in USDC', '$0.01', 'p', 'MPP', [0, 8], 3],
  ['Etsy, handmade mug', 'Gifting agent, retail order', '$28.00', 'ok', 'Autopaid', [8, 4], 0],
  ['Unknown store', 'Not on the allowlist', '$300.00', 'bad', 'Blocked', [4, 15], 4],
  ['Walmart, paper towels', 'Home agent, retail order', '$18.42', 'ok', 'Autopaid', [7, 10], 0],
  ['Exa web search', 'Research agent, x402 in USDC', '$0.02', 'p', 'x402', [14, 7], 3],
  ['Dinner for two', 'Assistant, Scoped card', '$42.50', 'ok', 'Autopaid', [14, 3], 1],
  ['Harbor Hotel, three nights', 'Trip agent, over its limit', '$640.00', 'wait', 'Needs you', [12, 12], 2],
  ['Flight to Chicago', 'Trip agent, Scoped card at Delta', '$148.00', 'ok', 'Autopaid', [13, 10], 1],
]
// a skeleton of the dashboard: shapes only; the open product's rows are tinted blue
const WIDTHS = [[62, 38], [48, 56], [70, 44], [52, 34], [66, 50], [44, 58], [58, 40], [72, 46], [54, 52]]
function Dash({ on }) {
  return (
    <div className="pt-dash pt-skel">
      <aside className="pt-dside">
        <i className="sk sk-logo" />
        {ROWS.map((r, i) => <i key={r.label} className={'sk sk-nav' + (i === on ? ' on' : '')} style={{ width: [78, 62, 58, 66, 84][i] + '%' }} />)}
      </aside>
      <div className="pt-dmain">
        <div className="pt-dhead"><i className="sk" style={{ width: 96, height: 12 }} /><i className="sk" style={{ width: 44, height: 10 }} /></div>
        {PAY.map((row, k) => (
          <div key={k} className={'pt-drow' + (row[6] === on ? ' hit' : '')}>
            <i className="sk sk-av" />
            <div className="t"><i className="sk" style={{ width: WIDTHS[k][0] + '%', height: 10 }} /><i className="sk" style={{ width: WIDTHS[k][1] + '%', height: 8, marginTop: 7 }} /></div>
            <div className="a"><i className="sk" style={{ width: 52, height: 10 }} /><i className="sk" style={{ width: 36, height: 8, marginTop: 7, marginLeft: 'auto' }} /></div>
          </div>
        ))}
      </div>
    </div>
  )
}

const VIEWS = [
  <div className="pt-card pt-commerce" key="c">
    <div className="pt-stats">{[['21', 'US retailers'], ['57', 'airlines'], ['2,498', 'gift cards'], ['184', 'carriers']].map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>
    <div className="pt-logos">{STORES.map(([n, x, y]) => <div key={n}><Ml x={x} y={y} /><span>{n}</span></div>)}</div>
  </div>,
  <div className="pt-cards" key="s">
    {/* the user's other agent cards in the stack, then the trip agent's card out front */}
    <div className="pt-cc pt-cc-b2"><img src={LOGO} alt="" /><span>Gifting agent</span></div>
    <div className="pt-cc pt-cc-b1"><img src={LOGO} alt="" /><span>Home agent</span></div>
    <div className="pt-cc pt-cc-front">
      <div className="pt-cc-top"><img src={LOGO} alt="perflo" /><svg className="pt-nfc" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8.5 8.5a5 5 0 0 1 0 7M12 6a8.5 8.5 0 0 1 0 12M15.5 3.5a12 12 0 0 1 0 17" /></svg></div>
      <div className="pt-chip"><i /><i /><i /><i /></div>
      <div className="pt-cc-num">•••• •••• •••• 4821</div>
      <div className="pt-cc-foot"><span>TRIP AGENT</span><span><small>VALID THRU</small>12/28</span></div>
    </div>
    <div className="pt-topup"><div><small>Topped up for this order</small><b>$148.00</b></div><i><em /></i></div>
  </div>,
  <div className="pt-phone" key="v">
    <div className="pt-phone-screen">
      <div className="pt-notch" />
      <div className="pt-sheet">
        <div className="pt-grab" />
        <div className="pt-sheet-k">Approve payment</div>
        <div className="pt-merch"><span className="pt-av">CB</span><div><b>Corner Books</b><small>card ••1186</small></div><span className="pt-minicard" /></div>
        <div className="pt-amt">$34.20</div>
        <svg className="pt-faceid" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15V9a5 5 0 0 1 5-5h6M33 4h6a5 5 0 0 1 5 5v6M44 33v6a5 5 0 0 1-5 5h-6M15 44H9a5 5 0 0 1-5-5v-6M16 17v4M32 17v4M24 17v10h-3M17 33c4 3 10 3 14 0" /></svg>
        <div className="pt-approve">Approve with Face ID</div>
      </div>
    </div>
  </div>,
  <div className="pt-term" key="p">
    <div className="pt-term-bar"><i /><i /><i /><span>agent.search()</span></div>
    <div className="pt-term-body">
      <div className="pt-line"><span className="pt-dot" /><span className="pt-m">GET</span>/search</div>
      <div className="pt-line warn"><span className="pt-dot" /><span className="pt-m">402</span>Payment required</div>
      <div className="pt-line pay"><span className="pt-dot" /><span className="pt-m">PAY</span>$0.02 in USDC</div>
      <div className="pt-line ok"><span className="pt-dot" /><span className="pt-m">200</span>Paid</div>
    </div>
    <div className="pt-receipt"><span>for one call</span><b>$0.02</b></div>
  </div>,
  <div className="pt-ledger" key="b">
    <div className="pt-lh"><b>Treasury agent</b><span><i />Inside your rules</span></div>
    {LEDGER.map(([av, t, s, a, st, c]) => (
      <div className={'pt-lr' + (c === 'x' ? ' blocked' : '')} key={t}><span className="pt-av">{av}</span><div><b>{t}</b><small>{s}</small></div><div className="r"><b>{a}</b><small className={c}>{st}</small></div></div>
    ))}
    <div className="pt-rails">USD · EUR · GBP · AED · BRL · USDC</div>
  </div>,
]
const INTERVAL = 5200, CPS = 30

export default function ProductsTabs() {
  const [active, setActive] = useState(0)
  const [typed, setTyped] = useState('')
  const [value, setValue] = useState('')
  const [sent, setSent] = useState(false)
  const auto = useRef(true)
  // phones: the open product's view opens right under its row, so nobody has to scroll past the list to see it
  const MQ = '(max-width: 860px)'
  const [mob, setMob] = useState(() => typeof window !== 'undefined' && window.matchMedia(MQ).matches)
  useEffect(() => { const m = window.matchMedia(MQ), f = () => setMob(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  const inputRef = useRef(null)
  const r = ROWS[Math.max(0, active)]

  // autoplay: next product every INTERVAL until the visitor clicks
  useEffect(() => {
    if (mob) return                                   // no autoplay on phones: rows opening by themselves would move the page
    const t = setInterval(() => { if (auto.current) setActive((a) => (a + 1) % ROWS.length) }, INTERVAL)
    return () => clearInterval(t)
  }, [mob])
  // the bar types the open product's line
  useEffect(() => {
    if (active < 0 || document.activeElement === inputRef.current) return
    let n = 0
    setTyped('')
    const t = setInterval(() => { n++; setTyped(ROWS[active].prompt.slice(0, n)); if (n >= ROWS[active].prompt.length) clearInterval(t) }, 1000 / CPS)
    return () => clearInterval(t)
  }, [active])

  const pick = (i) => { auto.current = false; setActive((a) => (a === i ? -1 : i)) }
  const submit = (e) => {
    e.preventDefault()
    if (!value.trim()) return
    setValue(''); setSent(true); setTimeout(() => setSent(false), 2200)
  }
  const vars = { '--c1': r.c[0], '--c2': r.c[1], '--c3': r.c[2], '--c4': r.c[3] }
  const panel = (
    <div className="as-right">
      <div className="as-band"><span className="d1" /><span className="d2" /><span className="d3" /><span className="d4" /><span className="d5" /></div>
      <div className="pt-view pt-view-dash"><Dash on={active} /></div>
    </div>
  )

  return (
    <section className="ptx" id="products">
      <div className="hd">
        <div><small>Products</small><h2>One integration,<br />five products</h2></div>
        <p>Start with the one you need. Each page shows how it works and the code to ship it.</p>
      </div>
      <div className="as" style={vars} aria-label="Products">
        <div className="as-left">
          <div className="as-list">
            {ROWS.map((row, i) => (
              <div key={row.label} className={'as-item' + (i === active ? ' on' : '')}>
                <button className="as-row" aria-expanded={i === active} onClick={() => pick(i)}>
                  <span className="num">0{i + 1}</span>{row.label}
                  {row.building && <span className="tag">Building</span>}
                  <span className="k">+</span>
                </button>
                <div className="as-text"><div><p>{row.text}</p><a className="as-more" href="#products">{row.cta} <span aria-hidden="true">→</span></a>{mob && i === active && panel}</div></div>
              </div>
            ))}
          </div>
        </div>
        {!mob && panel}
      </div>
    </section>
  )
}
