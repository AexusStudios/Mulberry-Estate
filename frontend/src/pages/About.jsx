import { ArrowDown, Minus, Plus, RotateCcw } from 'lucide-react'
import { useState } from 'react'

const siteFeatures = [
  { title: 'From houses', position: 'houses-left' },
  { title: 'Amenities', position: 'amenities' },
  { title: 'From houses', position: 'houses-right' },
  { title: 'Mosque', position: 'mosque' },
  { title: 'Commercial Area', position: 'commercial' },
  { title: 'Entrance', position: 'entrance' },
  { title: 'Main National Highway', position: 'highway' },
]

export default function About() {
  const [zoom, setZoom] = useState(1)

  function changeZoom(amount) {
    setZoom((current) => Math.min(3, Math.max(1, Number((current + amount).toFixed(2)))))
  }

  return (
    <section className="about-page" id="about">
      <section className="about-intro">
        <div className="about-title">
          <p className="eyebrow">ABOUT MULBERRY STATE</p>
          <h1>A place to grow<br />closer to nature.</h1>
        </div>
        <div className="about-description">
          <p>
            Mulberry State brings together farmhouse plots, open green spaces
            and recreational experiences in one thoughtfully planned destination.
          </p>
          <p>
            The project layout includes parks, an internal road network and a
            main entrance on the National Highway, alongside three confirmed
            amenities: a sports club, horse riding and a zoo.
          </p>
          <a className="about-discover" href="#site-overview">
            Explore the site overview <ArrowDown size={16} />
          </a>
        </div>
      </section>

      <section className="site-overview" id="site-overview">
        <div className="site-image-wrap">
          <div
            className="site-map-content"
            style={{ '--map-zoom': zoom, width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
          >
            <img
              className="site-image"
              src="/Images/optimized/12.0000.png"
              alt="Aerial overview of Mulberry State showing houses, amenities, mosque, commercial area, entrance and National Highway"
              loading="lazy"
              decoding="async"
            />
            {siteFeatures.map((feature) => (
              <div
                className={`site-marker site-marker-${feature.position}`}
                key={feature.position}
              >
                <span className="site-marker-label">{feature.title}</span>
                <span className="site-marker-line" aria-hidden="true" />
                <span className="site-marker-dot" aria-hidden="true" />
              </div>
            ))}
            <span className="image-caption">MULBERRY STATE · SITE OVERVIEW</span>
          </div>
          <div className="map-zoom-controls" aria-label="Image zoom controls">
            <button type="button" onClick={() => changeZoom(-0.25)} disabled={zoom <= 1} aria-label="Zoom out">
              <Minus size={17} />
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => changeZoom(0.25)} disabled={zoom >= 3} aria-label="Zoom in">
              <Plus size={17} />
            </button>
            <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1} aria-label="Reset zoom">
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
        <p className="site-note">
          Project overview image supplied by Mulberry State. Plot boundaries and
          feature locations should be verified against the approved site plan.
        </p>
      </section>
    </section>
  )
}
