import { Menu, Mountain, X } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
      <a className="brand" href="#home" aria-label="Go to home">
        <span className="brand-mark"><Mountain size={22} /></span>
        <span>MULBERRY <b>STATE</b></span>
      </a>
      <nav className={menuOpen ? 'open' : ''}>
        <a href="#about" onClick={() => setMenuOpen(false)}>About Us</a>
        <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
        <a href="#masterplan" onClick={() => setMenuOpen(false)}>MasterPlan</a>
        <a href="#amenities" onClick={() => setMenuOpen(false)}>Amenities</a>
        <a href="#development" onClick={() => setMenuOpen(false)}>Development</a>
        <a href="#gallery" onClick={() => setMenuOpen(false)}>Gallery</a>
        <a href="#central-park" onClick={() => setMenuOpen(false)}>Mulberry Central Park</a>
        <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>

      </nav>
      <a className="nav-cta" href="#contact">Get a Quote</a>
      <button className="menu-button" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle menu">
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
  )
}
