import './Features.css'

const features = [
  {
    title: 'Boundary Wall',
    description: 'A defined boundary for a more private sense of place.',
    image: '/Images/optimized/28.0000.png',
    theme: 'light',
    align: 'top',
  },
  {
    title: 'Main National Highway',
    description: 'A key connection for the journeys that matter.',
    image: '/Images/optimized/3.0000.png',
    theme: 'dark',
    align: 'top',
  },
  {
    title: 'Clear Land Title',
    description: 'Ask our team about title documents and ownership details.',
    image: '/Images/optimized/29.0000.png',
    theme: 'dark',
    align: 'bottom',
  },
  {
    title: 'All Approvals Included',
    description: 'Explore the project approvals with our team.',
    image: '/Images/optimized/30.0000.png',
    theme: 'light',
    align: 'top',
  },
  {
    title: '37% Area Amenities',
    description: 'Room in the plan for shared amenities and recreation.',
    image: '/Images/optimized/31.0000.png',
    theme: 'dark',
    align: 'top',
    fullWidth: true,
  },
]

export default function Features() {
  return (
    <section className="features-page" id="features">
      <header className="features-intro">
        <p className="eyebrow">FEATURES</p>
        <h2>Feel more at ease from the moment you arrive.</h2>
        <p className="intro-subtext">
          Thoughtful planning, convenient connections and room to enjoy the
          outdoors come together to make Mulberry State feel like a place of
          your own.
        </p>
      </header>

      <div className="apple-bento-grid">
        {features.map(({ title, description, image, theme, align, fullWidth }) => (
          <article
            key={title}
            className={`apple-card apple-card--${theme} apple-card--${align}${
              fullWidth ? ' apple-card--full' : ''
            }`}
          >
            <div className="apple-card__content">
              <h3 className="apple-card__title">{title}</h3>
              <p className="apple-card__desc">{description}</p>
              <div className="apple-card__actions">
                <a href="#masterplan" className="btn-apple btn-apple--primary">
                  Learn more
                </a>
                <a href="#contact" className="btn-apple btn-apple--outline">
                  Inquire
                </a>
              </div>
            </div>

            <div className="apple-card__media">
              <img src={image} alt={title} loading="lazy" decoding="async" />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
