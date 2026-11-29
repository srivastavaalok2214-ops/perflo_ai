import { createRoot } from 'react-dom/client'
import Lenis from 'lenis'
import App from './App'
import { onTick, reducedMotion } from './engine/ticker'
import './styles.css'

createRoot(document.getElementById('root')).render(<App />)

// butter-smooth scrolling: wheel/trackpad input is eased; native scroll stays, so sticky + scroll listeners keep working.
// It runs on the page's one animation loop instead of its own.
if (!reducedMotion()) {
  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, autoRaf: false })
  window.lenis = lenis
  onTick((t) => lenis.raf(t))
}
