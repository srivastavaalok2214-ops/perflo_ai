import { useEffect, useRef } from 'react'
import { initStory } from '../engine/story'
import CompareScene from './CompareScene'
import { AskScene, SearchScene, ChooseScene, PayScene } from './Scenes'

const Ml = ({ x, y }) => <i className="sc-ml" style={{ '--x': x, '--y': y }} />

export default function Story() {
  const ref = useRef(null)
  useEffect(() => initStory(ref.current), [])
  return (
    <div className="story" ref={ref}>
      <section className="sec" id="sec">
        <svg className="th" id="th" aria-hidden="true" />
        <canvas className="lqc" id="lqc" />

        <div className="sc-head" id="head">
          <h2>Agents reach the checkout, then hand it back to you</h2>
          <p>When an agent says it's done, it should be done. Follow one order from ask to pay.</p>
        </div>

        <div className="steps" id="s1">
          <div className="step">
            <AskScene />
            <div className="cap"><div className="sc-n">01</div><h3>You ask once</h3><p>One line, the way you'd ask a person.</p></div>
          </div>

          <div className="step r">
            <SearchScene />
            <div className="cap"><div className="sc-n">02</div><h3>It searches</h3><p>Same set as last time, across the stores you use.</p></div>
          </div>

          <div className="step">
            <CompareScene />
            <div className="cap"><div className="sc-n">03</div><h3>It compares</h3><p>Prices side by side, the lowest one picked.</p></div>
          </div>

          <div className="step r">
            <ChooseScene />
            <div className="cap"><div className="sc-n">04</div><h3>It chooses</h3><p>Into the cart, ready to pay.</p></div>
          </div>

          <div className="step">
            <PayScene />
            <div className="cap sc-bad"><div className="sc-n">05</div><h3>Then it hands it back</h3><p>The store blocks the agent at checkout. Four steps land on you.</p></div>
          </div>
        </div>
      </section>

      {/* How Perflo fixes it: pinned to the screen; scrolling fills the dial one step at a time, a tick lands in the middle */}
      <section className="fx-wrap" id="fxw">
        <div className="fx-pin">
          <div className="fx-head">
            <div className="sc-n">How Perflo fixes it</div>
            <p>Perflo places the order directly with the store, so there is no checkout page to block it. Works at 21 US retailers.</p>
          </div>
          <div className="dial" id="dial">
            <canvas id="ring" />
            <div className="lbls" id="lbls" />
            <div className="ctr">
              <div className="v" data-v="0"><div className="sc-k">Ask</div><div className="ask"><span>Reorder my skincare, same as last time</span></div></div>
              <div className="v" data-v="1"><div className="sc-k">Search</div>
                <div className="mini"><Ml x={11} y={9} />Sephora<b>$52.00</b></div>
                <div className="mini"><Ml x={7} y={6} />Amazon<b>$48.00</b></div>
                <div className="mini"><Ml x={7} y={10} />Walmart<b>$49.50</b></div></div>
              <div className="v" data-v="2"><div className="sc-k">Compare</div>
                <div className="mini best"><Ml x={7} y={6} />Amazon, lowest<b>$48.00</b></div>
                <div className="mini dim"><Ml x={7} y={10} />Walmart<b>$49.50</b></div></div>
              <div className="v" data-v="3"><div className="sc-k">Choose</div>
                <div className="mini"><Ml x={7} y={6} />Daily skincare set<b>x1</b></div>
                <div className="big">$48.00</div></div>
              <div className="v" data-v="4"><div className="sc-k">Pay, with Perflo</div>
                <div className="mini">Ordered directly from the store<b>Done</b></div>
                <div className="mini">No checkout page needed<b>Done</b></div></div>
              <div className="v end" data-v="5">
                <svg className="tick" viewBox="0 0 52 52" aria-hidden="true"><path d="M14 27 L23 36 L39 18" /></svg>
                <div className="big">$48.00</div><div className="sc-sub">Autopaid. No taps. Done.</div></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
