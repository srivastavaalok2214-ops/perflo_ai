import { useState, useEffect } from 'react'
import Liquid from './Liquid'

const LOGO = 'https://perflo.ai/site-assets/7420c99a035ee0f6a8e8cb251f06705f.svg'
// a dark button with a thin rim of the moving blue liquid around it
export function LiquidButton({ children, href = '#', className = '' }) {
  return (
    <a className={`btn btn-dark lqb ${className}`} href={href}>
      <Liquid z={0.4} speed={4} scale={2} maxPx={600} className="lqb-fx" />
      <span className="lqb-in">{children}</span>
    </a>
  )
}

const Chev = () => <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 4.5l3 3 3-3" /></svg>

const NAV = [['Products', true], ['Solutions', true], ['Use cases', true], ['Case studies'], ['Developers'], ['Docs'], ['Company']]

export function Nav() {
  // phones and tablets: the links fold into a menu under the bar
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const w0 = innerWidth
    const close = () => setOpen(false)
    const onResize = () => innerWidth !== w0 && close()        // a phone's address bar changes only the height: keep it open
    const key = (e) => e.key === 'Escape' && close()
    addEventListener('resize', onResize); addEventListener('keydown', key)
    return () => { removeEventListener('resize', onResize); removeEventListener('keydown', key) }
  }, [open])
  return (
    <header className={`topbar${open ? ' open' : ''}`}>
      <nav className="nav">
        <a className="logo" href="#" aria-label="Perflo"><img src={LOGO} alt="perflo" /></a>
        <div className="links">
          {NAV.map(([t, sub]) => <a href="#" key={t}>{t} {sub && <Chev />}</a>)}
        </div>
        <LiquidButton>Start building</LiquidButton>
        <button className="mbtn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3.5 7h13M3.5 13h13" />}
          </svg>
        </button>
      </nav>
      <div className="mnav" aria-hidden={!open}>
        {NAV.map(([t, sub]) => <a href="#" key={t} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>{t} {sub && <Chev />}</a>)}
      </div>
    </header>
  )
}

export function Hero() {
  return (
    <section className="sec-hero-B">
      <div className="hero">
        <a className="ann" href="#"><b><Liquid z={1.2} speed={8} scale={2} className="fx" />21</b>US retailers, flights, gift cards and top-ups through our APIs</a>
        <h1>Agentic <em>payments and banking</em> infrastructure</h1>
        <p className="sub">Give every agent a way to buy, book and pay. One API reaches real stores, travel and bank rails, inside the rules your users set.</p>
        <div className="ctas"><LiquidButton>Start building <span className="arr">→</span></LiquidButton><a className="btn btn-light" href="#">Book a call</a></div>
      </div>
    </section>
  )
}

// Perflo's own demo data
const ROWS = [
  ['Gift card, $50', 'Gifting agent', '$50.00', 'ok', 'Autopaid', [12, 6]],
  ['Page scrape', 'Research agent, MPP in USDC', '$0.01', 'p', 'MPP', [0, 8]],
  ['Etsy, handmade mug', 'Gifting agent, retail order', '$28.00', 'ok', 'Autopaid', [8, 4]],
  ['Unknown store', 'Not on the allowlist', '$300.00', 'bad', 'Blocked', [4, 15]],
  ['Walmart, paper towels', 'Home agent, retail order', '$18.42', 'ok', 'Autopaid', [7, 10]],
  ['Exa web search', 'Research agent, x402 in USDC', '$0.02', 'p', 'x402', [14, 7]],
  ['Dinner for two', 'Assistant, Scoped card', '$42.50', 'ok', 'Autopaid', [14, 3]],
  ['Harbor Hotel, three nights', 'Trip agent, over its limit', '$640.00', 'wait', 'Needs you', [12, 12]],
  ['Flight to Chicago', 'Trip agent, Scoped card at Delta', '$148.00', 'ok', 'Autopaid', [13, 10]],
]

function Dashboard() {
  return (
    <div className="dash">
      <aside className="side">
        <div className="who">User's AI agent</div>
        <div className="menu">
          <a className="on" href="#">Overview</a><a href="#">Agents</a><a href="#">Cards</a><a href="#">Bank accounts</a><a href="#">Payouts</a><a href="#">Rules</a><a href="#">Capabilities</a>
        </div>
      </aside>
      <div className="main">
        <div className="stats">
          <div className="stat"><span>Balance</span><b>$48,210.50</b></div>
          <div className="stat"><span>Payments today</span><b>1,626</b></div>
          <div className="stat"><span>Paid data calls</span><b>3,412</b></div>
        </div>
        <div className="tbl-h"><h3>Agent payments</h3><span className="s live"><i />Live</span></div>
        <div className="rows">
          {ROWS.map(([t, d, a, c, s, m]) => (
            <div className="row" key={t}>
              <div className="who2"><i className="mi" style={{ backgroundPosition: `${-m[0] * 30}px ${-m[1] * 30}px` }} /><div><div className="t">{t}</div><div className="d">{d}</div></div></div>
              <div className="a">{a}</div>
              <div className="st"><span className={`chip ${c}`}>{s}</span></div>
            </div>
          ))}
        </div>
      </div>
      <aside className="aside">
        <div className="card">
          <div className="top"><img src={LOGO} alt="perflo" /><span>Scoped card</span></div>
          <div className="m"><i />Delta only</div>
          <div className="n">&bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 4821</div>
          <div className="c"><span className="k">Trip agent</span><b><small>Cap</small>$150.00</b></div>
        </div>
        <div className="pan">
          <h4>Trip agent</h4>
          <div className="kv"><span>Per order</span><span>$250</span></div>
          <div className="kv"><span>This month</span><span>$1,200</span></div>
          <div className="kv"><span>Autopay</span><span>On</span></div>
          <div className="meter"><i /></div>
        </div>
        <div className="pan">
          <h4>Accounts</h4>
          <div className="kv"><span>USD</span><span>$31,400</span></div>
          <div className="kv"><span>EUR</span><span>&euro;9,120</span></div>
          <div className="kv"><span>GBP</span><span>&pound;4,380</span></div>
          <div className="kv"><span>USDC</span><span>$3,310</span></div>
        </div>
      </aside>
    </div>
  )
}

export function Frame() {
  return (
    <div className="sec-frame-B">
      <section className="frame">
        <Liquid speed={2.2} scale={0.5} maxPx={900} className="fx" />
        <div className="stage"><Dashboard /></div>
      </section>
    </div>
  )
}

// backers: names and sprite slots exactly as perflo.ai uses them
const BACKERS = [['MultiBank', 9], ['Transak', 0], ['Coinbase', 1], ['Circle', 2], ['Weekend Fund', 11], ['Village Global', 13], ['OpenFX', 16], ['Sardine', 14], ['Reap', 15], ['Microsoft', 3], ['Intuit', 4], ['Flipkart', 5], ['Paytm', 6], ['Gelato', 7], ['Mansa', 8]]
const Logos = () => <div className="logos">{BACKERS.map(([n, x]) => <span className="lg" key={n}><i style={{ backgroundPosition: `${-x * 24}px 0` }} />{n}</span>)}</div>

export function Strip() {
  return (
    <section className="strip">
      <div className="strip-in">
        <p>Built and backed by people from</p>
        <div className="marq" aria-label={'Built and backed by people from ' + BACKERS.map((b) => b[0]).join(', ')}>
          <div className="track" aria-hidden="true"><Logos /><Logos /></div>
        </div>
      </div>
    </section>
  )
}
