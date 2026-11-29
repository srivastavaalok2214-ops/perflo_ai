// The story's two moving parts: the thread (grey ahead, a stretch of blue liquid where you are, black behind) and the
// "How Perflo fixes it" dial (60 slits that fill as you scroll, then fly up and away).
// Same look as the original page; what changed is the cost per frame:
//  - one small shared liquid render (512px) feeds both, and only when one of them shows the liquid,
//  - the thread canvas only clears and redraws the box around the moving stretch, not the whole screen,
//  - the dial's grey slits (with their blur) are drawn once per resize and reused, and the dial is only redrawn
//    when something in it changed,
//  - nothing runs while the story is off screen.
import { createLiquid } from './liquid'
import { onTick, reducedMotion, watchVisible } from './ticker'

const NS = 'http://www.w3.org/2000/svg'
const BAND = 240                 // length of the thread's liquid stretch, px
const NT = 60                    // dial slits, 12 per step
const STEPS = ['Ask', 'Search', 'Compare', 'Choose', 'Pay'], SEG = (2 * Math.PI) / 5

function smooth(pts) {            // Catmull-Rom through the points (the phone layout's wiggle)
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)},${c2[0].toFixed(1)} ${c2[1].toFixed(1)},${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

export function initStory(root) {
  const still = reducedMotion()
  const sec = root.querySelector('#sec'), th = root.querySelector('#th'), out = root.querySelector('#lqc'), ctx = out.getContext('2d')
  const fxw = root.querySelector('#fxw'), ring = root.querySelector('#ring'), rctx = ring.getContext('2d')
  const lbls = root.querySelector('#lbls'), views = [...root.querySelectorAll('.v')]
  const fxHead = root.querySelector('.fx-head'), ctrEl = root.querySelector('.ctr'), dialEl = root.querySelector('#dial')
  lbls.innerHTML = STEPS.map((t, i) => `<span><i>0${i + 1}</i>${t}</span>`).join('')
  const lblEls = [...lbls.children]

  // the shared liquid, small and offscreen
  const glc = document.createElement('canvas'); glc.width = glc.height = 512
  const L = createLiquid(glc, { z: 9, core: 0, grain: 0, preserve: true })
  L && L.resize(512, 512)
  const t0 = performance.now()
  let liquidAt = -1
  const renderLiquid = (now) => { if (L && liquidAt !== now) { L.draw(((now - t0) / 1000) * 2 + 12); liquidAt = now } }

  // ---------------- the thread ----------------
  const rel = (el) => { const S = sec.getBoundingClientRect(), r = el.getBoundingClientRect(); return { l: r.left - S.left, t: r.top - S.top, r: r.right - S.left, b: r.bottom - S.top, w: r.width, h: r.height } }
  function build() {
    const head = rel(root.querySelector('#head'))
    const nodeEls = [...root.querySelectorAll('[data-node]')]
    const nodes = nodeEls.map(rel)
    const mid = (n) => n.l + n.w / 2
    let R = 28
    const bend = (cx, midY, tx) => { const dir = Math.sign(tx - cx); if (!dir) return ''; return ` V${midY - R} Q${cx} ${midY} ${cx + dir * R} ${midY} H${tx - dir * R} Q${tx} ${midY} ${tx} ${midY + R}` }
    if (innerWidth <= 820) {
      // phones: the same zigzag as the web. Captions alternate sides (CSS), so each step has a free side: the thread
      // bends across in the gap, runs down the free side past the caption, behind the card, and out the bottom.
      R = 20
      const caps = nodeEls.map((el) => rel(el.closest('.step').querySelector('.cap')))
      const side = (n, i) => i % 2 === 0 ? n.r - n.w * 0.16 : n.l + n.w * 0.16
      let cx = (head.l + head.r) / 2, d = `M${cx} ${head.b + 24}`
      nodes.forEach((n, i) => {
        const tx = side(n, i)
        const midY = ((i === 0 ? head.b + 24 : nodes[i - 1].b) + caps[i].t) / 2
        d += bend(cx, midY, tx) + ` V${n.t}`
        if (i < nodes.length - 1) d += ` V${n.b}`
        cx = tx
      })
      return [d]
    }
    // straight runs with rounded bends through the gaps; it runs on behind each card, ends at the top of the pay card
    let cx = (head.l + head.r) / 2, d = `M${cx} ${head.b + 30}`
    nodes.forEach((n, i) => {
      const tx = mid(n), midY = i === 0 ? n.t - 46 : (nodes[i - 1].b + n.t) / 2
      d += bend(cx, midY, tx) + ` V${n.t}`
      if (i < nodes.length - 1) d += ` V${n.b}`
      cx = tx
    })
    return [d]
  }

  let T = [], W = 0, H = 0, local = false
  function setup() {
    th.innerHTML = ''
    T = build().map((d) => {
      const ahead = document.createElementNS(NS, 'path'); ahead.setAttribute('class', 'ahead'); ahead.setAttribute('d', d)
      const behind = document.createElementNS(NS, 'path'); behind.setAttribute('class', 'behind'); behind.setAttribute('d', d)
      th.append(ahead, behind)
      const len = ahead.getTotalLength(), STEP = 4, ys = [], xs = [], yr = []
      for (let l = 0; l <= len; l += STEP) { const q = ahead.getPointAtLength(l); xs.push(q.x); yr.push(q.y); ys.push(q.y) }
      // flat runs get spread over 120px of scroll, so the front glides across a bend instead of jumping
      for (let i = 0; i < ys.length;) {
        let j = i; while (j + 1 < ys.length && Math.abs(ys[j + 1] - ys[i]) < 0.5) j++
        if (j - i > 8) for (let k = i; k <= j; k++) ys[k] = ys[i] - 60 + (120 * (k - i)) / (j - i)
        i = j + 1
      }
      for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1])
      return { p2: new Path2D(d), behind, len, ys, xs, yr, STEP, f: 0, target: 0, dash: '' }
    })
    // phones scroll natively (touch, on the compositor): a screen-fixed canvas redrawn in rAF lags a frame behind the
    // page there, so the liquid shudders off the line. On phones the canvas lives inside the section and scrolls with it.
    local = innerWidth <= 820
    if (local) {
      W = sec.offsetWidth; H = sec.offsetHeight
      Object.assign(out.style, { position: 'absolute', left: '0px', top: '0px' })
    } else {
      W = innerWidth; H = innerHeight
      Object.assign(out.style, { position: '', left: '', top: '' })
    }
    out.width = W; out.height = H; out.style.width = W + 'px'; out.style.height = H + 'px'
    prevBox = null
    progress()
  }

  function progress() {
    const line = innerHeight * 0.62 - sec.getBoundingClientRect().top        // the front: 62% down the screen
    T.forEach((s) => {
      let lo = 0, hi = s.ys.length - 1, k = -1
      while (lo <= hi) { const m = (lo + hi) >> 1; if (s.ys[m] <= line) { k = m; lo = m + 1 } else hi = m - 1 }
      const front = k < 0 ? 0 : k === s.ys.length - 1 ? s.len + BAND : k * s.STEP
      s.target = still ? (front > 0 ? s.len + BAND : 0) : front
      if (still) s.f = s.target
    })
  }

  let prevBox = null
  function drawThread(now, K, SRscreen) {
    const SR = local ? { left: 0, top: 0 } : SRscreen
    let box = null
    T.forEach((s) => {
      s.f += (s.target - s.f) * K; if (Math.abs(s.target - s.f) < 0.3) s.f = s.target
      const dash = `${Math.max(0, s.f - BAND).toFixed(1)} ${s.len + 10}`
      if (dash !== s.dash) { s.behind.style.strokeDasharray = dash; s.dash = dash }
      const a = Math.max(0, s.f - BAND), b = Math.min(s.len, s.f)
      if (b <= a) return
      // the box around the moving stretch, in screen space
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
      for (let i = Math.floor(a / s.STEP), n = Math.min(s.xs.length - 1, Math.ceil(b / s.STEP)); i <= n; i++) {
        const x = s.xs[i], y = s.yr[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
      }
      const bx = { x: Math.floor(SR.left + x0 - 6), y: Math.floor(SR.top + y0 - 6), w: Math.ceil(x1 - x0 + 12), h: Math.ceil(y1 - y0 + 12) }
      box = box ? { x: Math.min(box.x, bx.x), y: Math.min(box.y, bx.y), w: Math.max(box.x + box.w, bx.x + bx.w) - Math.min(box.x, bx.x), h: Math.max(box.y + box.h, bx.y + bx.h) - Math.min(box.y, bx.y) } : bx
    })
    if (prevBox) ctx.clearRect(prevBox.x, prevBox.y, prevBox.w, prevBox.h)
    const sy = local ? SRscreen.top : 0                               // box position on screen, for culling + liquid sampling
    if (!box || box.y + sy > innerHeight || box.y + sy + box.h < 0) { prevBox = null; return }
    renderLiquid(now)
    ctx.save()
    ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip()
    ctx.setTransform(1, 0, 0, 1, SR.left, SR.top)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3
    T.forEach((s) => {
      const a = Math.max(0, s.f - BAND), b = Math.min(s.len, s.f)
      if (b <= a) return
      ctx.setLineDash([b - a, s.len * 3]); ctx.lineDashOffset = -a
      ctx.stroke(s.p2)
    })
    ctx.setLineDash([])
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    // fill the stroke with the liquid: same mapping as before (the 512px render stretched over the screen)
    ctx.globalCompositeOperation = 'source-in'
    const VW = innerWidth, VH = innerHeight
    ctx.drawImage(glc, (box.x / VW) * 512, ((box.y + sy) / VH) * 512, (box.w / VW) * 512, (box.h / VH) * 512, box.x, box.y, box.w, box.h)
    ctx.restore()
    prevBox = box
  }

  // ---------------- the dial ----------------
  let dp = 0, dpT = 0, ex = 0, exT = 0, RS = 0, EXT = 0, PR = 1
  const tmp = document.createElement('canvas'), tctx = tmp.getContext('2d')
  // the grey slits ahead get a progressive blur: crisp just ahead of the front, softer the further round they are.
  // Four pre-blurred copies of the ring are made once per resize; each slit is cut from the copy its distance asks for.
  const BLURS = [0.4, 1.4, 2.8, 4.6], ALPHAS = [1, .85, .7, .55]
  const greys = BLURS.map(() => document.createElement('canvas')), gctxs = greys.map((c) => c.getContext('2d'))
  const radius = () => RS / 2 - (innerWidth <= 560 ? 56 : 36)    // phones: a little smaller ring, so the step labels fit around it
  function drawTick(c, i, rad) {
    const a = (2 * Math.PI * (i + 0.5)) / NT, major = i % 12 === 0, h = major ? 22 : 8   // 5 long slits mark the steps
    c.lineWidth = major ? 3.5 : 2
    const ca = Math.cos(a - Math.PI / 2), sa = Math.sin(a - Math.PI / 2)
    c.beginPath(); c.moveTo(RS / 2 + ca * (rad - h), RS / 2 + sa * (rad - h)); c.lineTo(RS / 2 + ca * (rad + h), RS / 2 + sa * (rad + h)); c.stroke()
  }
  function arcs(c, from, to, rad) {
    for (let i = 0; i < NT; i++) { const a = (2 * Math.PI * (i + 0.5)) / NT; if (a >= from && a < to) drawTick(c, i, rad) }
  }
  function sizeRing() {
    RS = dialEl.clientWidth; PR = devicePixelRatio > 1 ? 2 : 1
    EXT = innerHeight                                            // room above the dial so slits can fly up off it
    ring.style.top = -EXT + 'px'; ring.style.height = RS + EXT + 'px'
    ring.width = RS * PR; ring.height = (RS + EXT) * PR
    tmp.width = RS * PR; tmp.height = RS * PR
    greys.forEach((c) => { c.width = RS * PR; c.height = RS * PR })
    rctx.setTransform(PR, 0, 0, PR, 0, EXT * PR)
    tctx.setTransform(PR, 0, 0, PR, 0, 0)
    // the grey slits ahead, soft, drawn once and reused every frame
    gctxs.forEach((g, k) => { g.setTransform(PR, 0, 0, PR, 0, 0); g.clearRect(0, 0, RS, RS); g.globalAlpha = ALPHAS[k]
      g.filter = `blur(${BLURS[k]}px)`; g.lineCap = 'round'; g.strokeStyle = '#d4d4db'; arcs(g, 0, 2 * Math.PI, radius()); g.filter = 'none'; g.globalAlpha = 1 })
    const rad = radius()
    lblEls.forEach((el, i) => { const a = -Math.PI / 2 + SEG * (i + 0.5), rr = rad + (innerWidth <= 560 ? 34 : 44); el.style.left = RS / 2 + Math.cos(a) * rr + 'px'; el.style.top = RS / 2 + Math.sin(a) * rr + 'px' })
    drawn = null
  }
  function dialProgress() {
    const r = fxw.getBoundingClientRect(), span = r.height - innerHeight
    const raw = Math.min(1, Math.max(0, -r.top / span))
    dpT = Math.min(1, raw / 0.66)                                 // the dial fills, then the tick holds
    exT = 0                                                      // the slits no longer fly away: the full dial holds
    if (still) { dp = dpT; ex = exT }
  }
  function drawAhead(A) {                                          // grey slits from the front onward, blur growing with distance
    const half = Math.PI / NT, c = RS / 2
    for (let i = 0; i < NT; i++) {
      const a = (2 * Math.PI * (i + 0.5)) / NT
      if (a < A && dp > 0) continue
      const d = dp >= 0.999 ? 1 : ((a - A + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)
      const k = Math.min(BLURS.length - 1, Math.floor(d * BLURS.length * 1.15))
      const ang = a - Math.PI / 2
      rctx.save(); rctx.beginPath(); rctx.moveTo(c, c); rctx.arc(c, c, RS, ang - half, ang + half); rctx.closePath(); rctx.clip()
      rctx.drawImage(greys[k], 0, 0, RS, RS); rctx.restore()
    }
  }
  let drawn = null, lastStep = -2, lastFade = -1, lastHead = -1, exitDrawn = false
  function drawDial(now, K) {
    dp += (dpT - dp) * K; if (Math.abs(dpT - dp) < 0.0005) dp = dpT
    ex += (exT - ex) * K; if (Math.abs(exT - ex) < 0.0005) ex = exT
    const fade = Math.max(0, 1 - ex * 2.2), headO = Math.max(0, 1 - Math.max(0, ex - 0.45) * 2.4)
    if (fade !== lastFade) { ctrEl.style.opacity = lbls.style.opacity = fade; lastFade = fade }
    if (headO !== lastHead) { fxHead.style.opacity = headO; lastHead = headO }
    const rad = radius()
    if (ex > 0) {                                                  // the slits leave one by one, up the screen
      rctx.clearRect(0, -EXT, RS, RS + EXT); rctx.lineCap = 'round'; rctx.strokeStyle = '#0b0b0c'
      for (let i = 0; i < NT; i++) {
        const delay = (i / NT) * 0.62, t = Math.min(1, Math.max(0, (ex - delay) / 0.38)), e = t * t * (3 - 2 * t)
        if (e >= 1) continue
        rctx.globalAlpha = 1 - e * e
        rctx.save(); rctx.translate(0, -e * (RS * 0.5 + innerHeight * 0.6)); drawTick(rctx, i, rad); rctx.restore()
      }
      rctx.globalAlpha = 1; exitDrawn = true; drawn = null
      return
    }
    if (exitDrawn) { rctx.clearRect(0, -EXT, RS, RS + EXT); exitDrawn = false }
    const A = dp * 2 * Math.PI, BANDA = 0.6, band = dp > 0 && dp < 0.999
    // nothing moved and no liquid on screen: keep the last frame
    if (!band && drawn === dp) return
    rctx.clearRect(0, 0, RS, RS)
    drawAhead(A)
    rctx.lineCap = 'round'; rctx.strokeStyle = '#0b0b0c'; arcs(rctx, 0, dp >= 0.999 ? 2 * Math.PI : A - BANDA, rad)
    if (band) {
      renderLiquid(now)
      tctx.globalCompositeOperation = 'source-over'; tctx.clearRect(0, 0, RS, RS)
      tctx.lineCap = 'round'; tctx.strokeStyle = '#000'; arcs(tctx, Math.max(0, A - BANDA), A, rad)
      tctx.globalCompositeOperation = 'source-in'; tctx.drawImage(glc, 0, 0, RS, RS)
      rctx.save(); rctx.setTransform(1, 0, 0, 1, 0, EXT * PR); rctx.drawImage(tmp, 0, 0); rctx.restore()
    }
    drawn = dp
    const step = dp >= 0.995 ? 5 : Math.min(4, Math.floor(dp * 5 + 0.02))
    if (step !== lastStep) {
      views.forEach((v, i) => v.classList.toggle('on', i === step))
      lblEls.forEach((el, i) => el.classList.toggle('on', i <= Math.min(step, 4) && dp > 0))
      lastStep = step
    }
  }

  // ---------------- the loop ----------------
  let secOn = false, dialOn = false, lastT = performance.now()
  const offA = watchVisible(sec, (v) => { secOn = v; if (!v && prevBox) { ctx.clearRect(prevBox.x, prevBox.y, prevBox.w, prevBox.h); prevBox = null } }, '200px')
  const offB = watchVisible(fxw, (v) => { dialOn = v }, '200px')
  const offTick = onTick((now) => {
    const K = 1 - Math.exp(-Math.min(0.1, (now - lastT) / 1000) * 8); lastT = now      // same easing at any frame rate
    if (secOn) drawThread(now, K, sec.getBoundingClientRect())
    if (dialOn) drawDial(now, K)
  })
  const onScroll = () => { progress(); dialProgress() }
  const onResize = () => { setup(); sizeRing(); dialProgress() }
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onResize)
  setup(); sizeRing(); dialProgress()
  document.fonts && document.fonts.ready.then(() => { setup(); sizeRing() })

  return () => {
    offTick(); offA(); offB()
    removeEventListener('scroll', onScroll); removeEventListener('resize', onResize)
    L && L.dispose()
  }
}
