import { CalendarDays, Mountain } from 'lucide-react'

export default function Footer() {
  return (
    <footer>
      <div className="footer-brand">
        <span className="brand-mark"><Mountain size={22} /></span>
        <span>MULBERRY <b>STATE</b></span>
      </div>
      <p>Official contact details and project location to be supplied.</p>
      <a href="#contact">Book a site visit <CalendarDays size={16} /></a>
      <small>© {new Date().getFullYear()} Mulberry State</small>
    </footer>
  )
}
