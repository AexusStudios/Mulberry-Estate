import { ArrowRight, ChevronRight } from 'lucide-react'
import { useEffect, useRef } from 'react'

export default function Hero() {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    const connection = navigator.connection
    if (
      !video ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      connection?.saveData ||
      connection?.effectiveType === '2g'
    ) {
      return undefined
    }

    const loadVideo = () => {
      video.src = '/Vedios/Hero.mp4'
      video.load()
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(loadVideo, { timeout: 4000 })
      return () => window.cancelIdleCallback(idleId)
    }

    const timeoutId = window.setTimeout(loadVideo, 2500)
    return () => window.clearTimeout(timeoutId)
  }, [])

  return (
    <section className="hero" id="home">
      <video
        ref={videoRef}
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        poster="/Images/optimized/1.0000.png"
        aria-label="Mulberry State project video"
      />
      <div className="hero-overlay" />
      <div className="hero-content">
        <p className="eyebrow light">A NEW WAY OF LIVING</p>
        <h1>Discover Your Own<br />Piece of Paradise.</h1>
        <p className="hero-subtitle">Experience a lifestyle surrounded by nature, open spaces and exceptional recreational experiences.</p>
        <div className="hero-actions">
          <a className="button light-button" href="#masterplan">Explore properties <ArrowRight size={17} /></a>
          <a className="text-button" href="#about">Discover Mulberry State <ChevronRight size={16} /></a>
        </div>
      </div>
    </section>
  )
}
