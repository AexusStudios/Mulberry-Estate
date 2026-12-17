import { useEffect, useState } from 'react'
import { ArrowRight, X } from 'lucide-react'
import './Centralpark.css'

const parkImages = Array.from({ length: 40 }, (_, index) => {
  const number = index + 1
  return {
    src: `/Images/optimized/${number}.0000.png`,
    alt: `Mulberry Central Park view ${number}`,
  }
})

const parkSteps = [
  {
    step: '01',
    eyebrow: 'LANDSCAPE',
    title: 'The Green Heart',
    text: 'Open lawns, shaded walks and natural views create a calm central landscape for the whole community.',
  },
  {
    step: '02',
    eyebrow: 'ARRIVAL',
    title: 'A Thoughtful Welcome',
    text: 'Every approach is designed to reveal the park gradually, creating a clear sense of arrival and orientation.',
  },
  {
    step: '03',
    eyebrow: 'COMMUNITY',
    title: 'Space to Connect',
    text: 'Generous gathering places bring families together for walks, conversations and memorable outdoor moments.',
  },
  {
    step: '04',
    eyebrow: 'RECREATION',
    title: 'Life Outdoors',
    text: 'Activity areas, quiet corners and flexible open spaces make the park useful throughout the day.',
  },
  {
    step: '05',
    eyebrow: 'WATER & NATURE',
    title: 'A Natural Balance',
    text: 'Landscaped edges and considered planting create a calm setting that feels immersive and easy to explore.',
  },
  {
    step: '06',
    eyebrow: 'MOVEMENT',
    title: 'Paths with Purpose',
    text: 'Clear walking routes connect each part of the park while preserving peaceful spaces along the way.',
  },
  {
    step: '07',
    eyebrow: 'EXPERIENCE',
    title: 'Views at Every Turn',
    text: 'Framed viewpoints, planted edges and long sight lines give the landscape depth and a strong sense of place.',
  },
  {
    step: '08',
    eyebrow: 'DESTINATION',
    title: 'Designed for the Future',
    text: 'Mulberry Central Park brings nature, recreation and community into one complete and enduring destination.',
  },
]

export default function Centralpark() {
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    if (!showAll) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setShowAll(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [showAll])

  return (
    <section className="central-park-page" id="central-park">
      <header className="central-park-intro">
        <p className="eyebrow">MULBERRY STATE</p>
        <h1>Mulberry Central Park is a considered landscape for everyday life.</h1>
        <div className="central-park-intro-copy">
          <p>
            From arrival and movement to recreation and quiet reflection,
            every part of the park is designed to feel connected.
          </p>
          <p>
            The design brings generous green space, family experiences and
            memorable views into one complete community destination.
          </p>
        </div>
      </header>

      <div className="central-park-process">
        <div className="central-park-stack">
          {parkSteps.map((step, index) => (
            <article
              key={step.step}
              className="central-park-process-step"
              style={{ '--index': index }}
            >
              <p className="central-park-step-number">STEP {step.step}</p>

              <div className="central-park-step-body">
                <h2>{step.title}</h2>
                <p className="central-park-step-eyebrow">{step.eyebrow}</p>
                <p className="central-park-step-text">{step.text}</p>
                {index === parkSteps.length - 1 && (
                  <button
                    type="button"
                    className="central-park-view-all"
                    onClick={() => setShowAll(true)}
                  >
                    View all <ArrowRight size={16} />
                  </button>
                )}
              </div>

              <img
                className="central-park-step-image"
                src={parkImages[index + 8].src}
                alt={parkImages[index + 8].alt}
                loading="lazy"
                decoding="async"
              />
            </article>
          ))}
        </div>
      </div>

      {showAll && (
        <div
          className="central-park-modal"
          role="dialog"
          aria-modal="true"
          aria-label="All Mulberry Central Park images"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowAll(false)
          }}
        >
          <div className="central-park-modal-inner">
            <div className="central-park-modal-header">
              <h2>Mulberry Central Park Gallery</h2>
              <button
                type="button"
                className="central-park-modal-close"
                onClick={() => setShowAll(false)}
                aria-label="Close gallery"
              >
                <X size={20} />
              </button>
            </div>
            <div className="central-park-gallery">
              {parkImages.map((image) => (
                <button type="button" key={image.src}>
                  <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
