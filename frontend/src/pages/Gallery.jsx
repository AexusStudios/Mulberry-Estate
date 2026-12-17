import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import AnimatedButtonLabel from '../components/AnimatedButtonLabel'
import './Gallery.css'

const projectImages = Array.from({ length: 40 }, (_, index) => {
  const number = index + 1
  return {
    src: `/Images/optimized/${number}.0000.png`,
    title: `Project view ${String(number).padStart(2, '0')}`,
    alt: `Mulberry State project image ${number}`,
  }
})

const galleryImages = [
  ...projectImages,
  {
    src: '/Images/optimized/masterplan.png',
    title: 'The Masterplan',
    alt: 'Mulberry State masterplan',
  },
]

const BIG_SPEED = 60 // bade cards ki speed (pixels per second, zyada = tez)
const BIG_DIRECTION = 1 // 1 = left ki taraf, -1 = left se right
const HOLD_AFTER_CLICK = 3000 // arrow/click ke baad kitna rukay (ms)
const SECONDS_PER_TILE = 3 // chhoti cards ki speed (zyada = dheemi)
const FADE_MS = 250

const COUNT = galleryImages.length
const loopImages = [...galleryImages, ...galleryImages, ...galleryImages]
const stripImages = [...galleryImages, ...galleryImages]

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Gallery() {
  const [activeImage, setActiveImage] = useState(0)
  const [fading, setFading] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const trackRef = useRef(null)
  const featuredRef = useRef(null)
  const modalRef = useRef(null)
  const closeButton = useRef(null)
  const lightboxCloseButton = useRef(null)
  const lightboxOpener = useRef(null)
  const offset = useRef(0) // track kitna khiska hai (px)
  const step = useRef(0) // ek slide + gap ki width
  const remaining = useRef(0) // arrow wali smooth movement baqi
  const holdUntil = useRef(0)
  const activeRef = useRef(0)
  const showAllRef = useRef(false)
  const fadeTimer = useRef(null)
  const touchStartX = useRef(null)

  function closeGallery() {
    setShowAll(false)
    setLightboxIndex(null)
  }

  useEffect(() => {
    showAllRef.current = showAll
  }, [showAll])

  // Lagataar chalne wala loop
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const measure = () => {
      const first = track.children[0]
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0
      const newStep = first.offsetWidth + gap
      if (step.current) offset.current *= newStep / step.current
      else offset.current = COUNT * newStep
      step.current = newStep
    }
    measure()
    window.addEventListener('resize', measure)

    const reduced = prefersReducedMotion()
    let last = performance.now()
    let raf

    const tick = (now) => {
      const dt = Math.min(now - last, 50) / 1000
      last = now
      const s = step.current

      if (s) {
        if (Math.abs(remaining.current) > 0.5) {
          const move = remaining.current * (1 - Math.exp(-dt * 9))
          offset.current += move
          remaining.current -= move
        } else {
          offset.current += remaining.current
          remaining.current = 0
          if (!reduced && !showAllRef.current && now > holdUntil.current) {
            offset.current += BIG_SPEED * BIG_DIRECTION * dt
          }
        }

        // Beech wali copy me rakho taa ke loop kabhi khatam na ho
        const loop = COUNT * s
        if (offset.current >= 2 * loop) offset.current -= loop
        else if (offset.current < loop) offset.current += loop

        track.style.transform = `translate3d(${-offset.current}px, 0, 0)`

        const current = Math.round(offset.current / s) % COUNT
        if (current !== activeRef.current) {
          activeRef.current = current
          setActiveImage(current)
        }
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => () => clearTimeout(fadeTimer.current), [])

  // Arrows: agli/pichli image par smoothly
  const go = useCallback((dir) => {
    const s = step.current
    if (!s) return
    const pos = (offset.current + remaining.current) / s
    const next = dir > 0 ? Math.floor(pos + 0.01) + 1 : Math.ceil(pos - 0.01) - 1
    remaining.current = next * s - offset.current
    holdUntil.current = performance.now() + HOLD_AFTER_CLICK
  }, [])

  // Chhoti card click: wohi image bade card me
  function showImage(imageIndex) {
    setShowAll(false)
    featuredRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    holdUntil.current = performance.now() + FADE_MS + HOLD_AFTER_CLICK
    setFading(true)
    clearTimeout(fadeTimer.current)
    fadeTimer.current = setTimeout(() => {
      remaining.current = 0
      offset.current = (COUNT + imageIndex) * step.current
      setFading(false)
    }, FADE_MS)
  }

  // View all overlay
  useEffect(() => {
    if (!showAll) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modalRef.current?.scrollTo(0, 0)
    closeButton.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [showAll])

  useEffect(() => {
    if (!showAll) return
    const onKey = (event) => {
      if (event.key === 'Escape') {
        if (lightboxIndex !== null) setLightboxIndex(null)
        else closeGallery()
      } else if (lightboxIndex !== null && event.key === 'ArrowLeft') {
        setLightboxIndex((current) => (current - 1 + COUNT) % COUNT)
      } else if (lightboxIndex !== null && event.key === 'ArrowRight') {
        setLightboxIndex((current) => (current + 1) % COUNT)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showAll, lightboxIndex])

  useEffect(() => {
    if (lightboxIndex !== null) {
      lightboxCloseButton.current?.focus({ preventScroll: true })
    } else {
      lightboxOpener.current?.focus({ preventScroll: true })
      lightboxOpener.current = null
    }
  }, [lightboxIndex])

  function navigateLightbox(direction) {
    setLightboxIndex((current) => (current + direction + COUNT) % COUNT)
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
    touchStartX.current = null
  }

  return (
    <section className="project-gallery page-section" id="gallery">
      <header className="project-gallery-heading">
        <div>
          <p className="eyebrow">PROJECT GALLERY</p>
          <h2>Explore Mulberry State.</h2>
          <p>Discover the place, the plan and the possibilities.</p>
        </div>
        <div className="project-gallery-actions">
          <div className="project-gallery-controls" aria-label="Featured gallery controls">
            <button type="button" onClick={() => go(-1)} aria-label="Previous image">
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image">
              <ChevronRight size={20} />
            </button>
          </div>
          <a className="arrow-link" href="#contact">Arrange a private viewing</a>
        </div>
      </header>

      {/* Bada slider (lagataar loop) */}
      <div
        ref={featuredRef}
        className={`project-gallery-featured${fading ? ' is-fading' : ''}`}
        aria-roledescription="carousel"
        aria-label="Featured project images"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="project-gallery-track" ref={trackRef}>
          {loopImages.map((image, i) => {
            const isOriginal = i >= COUNT && i < COUNT * 2
            return (
              <figure
                className="project-gallery-feature"
                key={`${i}-${image.src}`}
                aria-hidden={!isOriginal}
              >
                <img
                  src={image.src}
                  alt={isOriginal ? image.alt : ''}
                  loading={i >= COUNT - 1 && i <= COUNT + 2 ? 'eager' : 'lazy'}
                  decoding="async"
                />
                <figcaption>{image.title}</figcaption>
              </figure>
            )
          })}
        </div>
      </div>

      {/* Chhoti cards + View all */}
      <div className="project-gallery-strip">
        <div className="project-gallery-marquee" aria-label="Choose an image">
          <div
            className="project-gallery-marquee-track"
            style={{ '--marquee-duration': `${COUNT * SECONDS_PER_TILE}s` }}
          >
            {stripImages.map((image, i) => {
              const imageIndex = i % COUNT
              const isClone = i >= COUNT
              return (
                <button
                  type="button"
                  className={`project-gallery-tile uiverse-text-button${imageIndex === activeImage ? ' is-active' : ''}`}
                  key={`${i}-${image.src}`}
                  onClick={() => showImage(imageIndex)}
                  aria-hidden={isClone}
                  tabIndex={isClone ? -1 : 0}
                  aria-label={`Show ${image.title}`}
                >
                  <img src={image.src} alt="" loading="lazy" decoding="async" />
                  <span className="tile-caption">
                    <AnimatedButtonLabel>{image.title}</AnimatedButtonLabel>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          className="project-gallery-view-all uiverse-text-button"
          onClick={() => setShowAll(true)}
        >
          <AnimatedButtonLabel>View all</AnimatedButtonLabel>
          <span>({COUNT})</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Poori gallery */}
      {showAll && (
        <div
          ref={modalRef}
          className="gallery-modal"
          role={lightboxIndex === null ? 'dialog' : undefined}
          aria-modal={lightboxIndex === null ? 'true' : undefined}
          aria-label={lightboxIndex === null ? 'All project images' : undefined}
          onClick={(e) => e.target === e.currentTarget && closeGallery()}
        >
          <div className="gallery-modal-bar">
            <h3>All images <span>({COUNT})</span></h3>
            <button
              type="button"
              ref={closeButton}
              className="gallery-modal-close"
              onClick={closeGallery}
              aria-label="Close gallery"
            >
              <X size={22} />
            </button>
          </div>

          <div className="gallery-collection">
            {galleryImages.map((image, index) => (
              <button
                type="button"
                key={image.src}
                className={`gallery-photo${index % 12 === 0 ? ' is-featured' : ''}${index % 12 === 4 ? ' is-tall' : ''}${index % 12 === 7 || index % 12 === 10 ? ' is-wide' : ''}`}
                style={{ '--gallery-index': Math.min(index, 18) }}
                onClick={(event) => {
                  lightboxOpener.current = event.currentTarget
                  setLightboxIndex(index)
                }}
                aria-label={`View ${image.title}`}
              >
                <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                <span>{image.title}</span>
              </button>
            ))}
          </div>

          {lightboxIndex !== null && (
            <div
              className="gallery-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label={galleryImages[lightboxIndex].title}
              onClick={(event) => event.target === event.currentTarget && setLightboxIndex(null)}
            >
              <button
                type="button"
                ref={lightboxCloseButton}
                className="gallery-lightbox-close"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close image"
              >
                <X size={24} />
              </button>
              <button
                type="button"
                className="gallery-lightbox-previous"
                onClick={() => navigateLightbox(-1)}
                aria-label="Previous image"
              >
                <ChevronLeft size={28} />
              </button>
              <figure>
                <img
                  src={galleryImages[lightboxIndex].src}
                  alt={galleryImages[lightboxIndex].alt}
                />
                <figcaption>{galleryImages[lightboxIndex].title}</figcaption>
              </figure>
              <button
                type="button"
                className="gallery-lightbox-next"
                onClick={() => navigateLightbox(1)}
                aria-label="Next image"
              >
                <ChevronRight size={28} />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}