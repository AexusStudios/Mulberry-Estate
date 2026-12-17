import Hero from './Hero'
import About from './About'
import Features from './Features'
import Amenities from './Amenities'
import Masterplan from './Masterplan'
import Gallery from './Gallery'
import Contact from './Contact'
import Centralpark from './Centralpark'
import Development from './Development'

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Features />
      <Masterplan />
      <Amenities />
      <Gallery />
      <Development/>
      <Centralpark/>
      <Contact />
    </main>
  )
}
