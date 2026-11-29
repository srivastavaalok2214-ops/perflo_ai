// One requestAnimationFrame loop for the whole page. Everything that animates subscribes here, so the browser runs a
// single frame callback instead of one per canvas, and the loop stops by itself when nothing is subscribed.
const subs = new Set()
let raf = 0

function loop(now) {
  subs.forEach((f) => f(now))
  raf = subs.size ? requestAnimationFrame(loop) : 0
}

export function onTick(fn) {
  subs.add(fn)
  if (!raf) raf = requestAnimationFrame(loop)
  return () => { subs.delete(fn) }
}

export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// true while the element is on (or within `margin` of) the screen
export function watchVisible(el, cb, margin = '120px') {
  const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin })
  io.observe(el)
  return () => io.disconnect()
}
