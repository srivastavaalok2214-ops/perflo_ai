import { useEffect, useRef, useState } from 'react'
import Liquid from './Liquid'
import './products.css'

// Products: the left column stays on screen (heading, the five names with a progress rail, the current product's
// number and its button); the right column scrolls through one block per product, each a line and a picture of it
// on the blue liquid. The name of the block in the middle of the screen lights up on the left.
// All words are Perflo's own.
const Logo = ({ x, y, s = 34 }) => <i className="pr-ml" style={{ '--x': x, '--y': y, '--s': s + 'px' }} />

const ITEMS = [
  {
    name: 'Agentic commerce', line: 'Buy from real stores, airlines and carriers',
    factLine: '21 US retailers, 57 airlines, 2,498 gift cards and 184 carriers.', cta: 'Explore Agentic commerce',
    view: (
      <div className="pv pv-commerce">
        {/* three real orders from Perflo's own demo, fanned like receipts */}
        <div className="pv-orders">
          <div className="pv-order o1"><Logo x={12} y={6} s={30} /><div><b>Gift card, $50</b><small>Gifting agent</small></div><span>$50.00</span></div>
          <div className="pv-order o2"><Logo x={13} y={10} s={30} /><div><b>Flight to Chicago</b><small>Trip agent</small></div><span>$148.00</span></div>
          <div className="pv-order o3"><Logo x={7} y={10} s={30} /><div><b>Walmart, paper towels</b><small>Home agent, retail order</small></div><span>$18.42</span></div>
        </div>
        <div className="pv-stats">
          <div><b>21</b><span>US retailers</span></div><div><b>57</b><span>airlines</span></div>
          <div><b>2,498</b><span>gift cards</span></div><div><b>184</b><span>carriers</span></div>
        </div>
      </div>
    ),
  },
  {
    name: 'Scoped card', line: 'One card per user, topped up for each order',
    factLine: 'Topped up to the exact order amount, then it closes.', cta: 'Explore Scoped card',
    view: (
      <div className="pv pv-scoped">
        {/* the user's other agent cards sit behind; the trip agent's card is out front, topped up to the order */}
        <div className="pv-vc back b2"><span>Gifting agent</span><span>•••• 7712</span></div>
        <div className="pv-vc back b1"><span>Home agent</span><span>•••• 3390</span></div>
        <div className="pv-vc front">
          <div className="pv-vc-top"><img src="https://perflo.ai/site-assets/7420c99a035ee0f6a8e8cb251f06705f.svg" alt="perflo" /><span>Trip agent</span></div>
          <div className="pv-vc-num">•••• •••• •••• 4821</div>
          <div className="pv-vc-amt"><small>Topped up for this order</small><b>$148.00</b></div>
        </div>
        <div className="pv-topup"><span>Order</span><i><em /></i><span>$148.00</span></div>
      </div>
    ),
  },
  {
    name: 'Card vault', building: true, line: "Your user's own card, behind a passkey",
    factLine: 'Your user approves with Face ID. They keep their points.', cta: 'Explore Card vault',
    view: (
      <div className="pv pv-vault">
        <div className="pv-sheet">
          <div className="pv-grab" />
          <div className="pv-k">Approve payment</div>
          <div className="pv-amt">$34.20</div>
          <div className="pv-m">Corner Books, card ••1186</div>
          <div className="pv-scan"><i /><i /><i /><i /><span>Face ID</span></div>
          <div className="pv-btn">Approve with Face ID</div>
        </div>
      </div>
    ),
  },
  {
    name: 'Pay per use', line: 'Pay for one API call at a time',
    factLine: 'Answer a 402 with a fraction of a cent in USDC.', cta: 'Explore Pay per use',
    view: (
      <div className="pv pv-402">
        {/* the call, the 402, the payment, the answer */}
        <div className="pv-log">
          <div><span className="m">GET</span> /search</div>
          <div><span className="c warn">402</span> Payment required</div>
          <div><span className="m">PAY</span> $0.02 in USDC</div>
          <div><span className="c ok">200</span> Paid</div>
        </div>
        <div className="pv-big"><b>$0.02</b><span>for one call</span></div>
      </div>
    ),
  },
  {
    name: 'Agentic banking and wallet', line: 'Real accounts and stablecoin wallets with rules no one can bypass',
    factLine: "USDC and USDT wallets plus local accounts. Pay out to 80+ countries. Agents can't edit the policy.", cta: 'Explore banking',
    view: (
      <div className="pv pv-bank">
        <div className="pv-bh"><b>Treasury agent</b><span><i />Inside your rules</span></div>
        <div className="pv-br"><div><b>Customer paid in</b><small>ACH, matched to invoice 1042</small></div><div className="r"><b>+$4,200.00</b><small className="g">Received</small></div></div>
        <div className="pv-br"><div><b>Supplier in Sao Paulo</b><small>Pix</small></div><div className="r"><b>R$9,200</b><small className="g">Autopaid</small></div></div>
        <div className="pv-br"><div><b>Data provider</b><small>Allowlisted address, gasless</small></div><div className="r"><b>5 USDC</b><small className="g">Autopaid</small></div></div>
        <div className="pv-br"><div><b>Unknown address</b><small>Over the per-transfer limit</small></div><div className="r"><b>640 USDC</b><small className="x">Blocked</small></div></div>
        <div className="pv-rails">USD · EUR · GBP · AED · BRL · USDC</div>
      </div>
    ),
  },
]

export default function Products() {
  const [active, setActive] = useState(0)
  const blocks = useRef([])

  useEffect(() => {
    // the block crossing the middle of the screen is the current one
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setActive(+e.target.dataset.i) })
    }, { rootMargin: '-45% 0px -45% 0px' })
    blocks.current.forEach((b) => b && io.observe(b))
    return () => io.disconnect()
  }, [])

  const go = (i) => {
    const el = blocks.current[i]; if (!el) return
    const y = el.getBoundingClientRect().top + scrollY - 120
    if (window.lenis) window.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: 'smooth' })
  }

  return (
    <section className="pr" id="products">
      <header className="pr-head">
        <div className="pr-lb">Products</div>
        <h2>One integration, five products</h2>
        <p className="pr-sub">Start with the one you need. Each page shows how it works and the code to ship it.</p>
      </header>

      <div className="pr-body">
        <nav className="pr-nav" aria-label="Products">
          <ol>
            {ITEMS.map((x, i) => (
              <li key={x.name}>
                <button type="button" className={i === active ? 'on' : ''} onClick={() => go(i)} aria-current={i === active}>
                  {x.name}{x.building && <em className="pr-st">Building</em>}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="pr-right">
          {ITEMS.map((x, i) => (
            <article className="pr-block" key={x.name} data-i={i} ref={(el) => { blocks.current[i] = el }}>
              <div className="pr-top">
                <p className="pr-line"><b>{x.name}.</b> {x.line}. {x.factLine}</p>
                <a className="btn btn-dark pr-cta" href="#">{x.cta} <span className="arr">→</span></a>
              </div>
              <div className="pr-panel"><Liquid speed={1.6} scale={0.45} maxPx={700} className="pr-fx" /><div className="pr-stage">{x.view}</div></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
