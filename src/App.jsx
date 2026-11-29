import { Nav, Hero, Frame, Strip } from './components/Top'
import Merch from './components/Merch'
import Story from './components/Story'
import ProductsTabs from './components/ProductsTabs'
import ArcReveal from './components/ArcReveal'
import BottomBlur from './components/BottomBlur'

export default function App() {
  return (
    <>
      <Nav />
      <Hero />
      <Frame />
      <Strip />
      <Merch />
      <Story />
      <ArcReveal />
      <ProductsTabs />
      <div style={{ height: 120 }} />
      <BottomBlur />
    </>
  )
}
