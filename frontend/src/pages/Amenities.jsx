import { ArrowRight } from 'lucide-react'

const amenities = [
  {
    number: '01',
    category: 'COMMUNITY',
    title: 'Masjid',
    description: 'A dedicated place for prayer and reflection.',
    images: [{ src: '/Images/optimized/5.0000.png', alt: 'Masjid at Mulberry State' }],
  },
  {
    number: '02',
    category: 'CONVENIENCE',
    title: 'Car Parking Area',
    description: 'A planned parking area within the community.',
    images: [{ src: '/Images/optimized/25.0000.png', alt: 'Car parking area at Mulberry State' }],
  },
  {
    number: '03',
    category: 'DINING',
    title: 'Food Street',
    description: 'A welcoming destination for food and gathering.',
    images: [{ src: '/Images/optimized/32.0000.png', alt: 'Food street at Mulberry State' }],
  },
  {
    number: '04',
    category: 'SPORTS & RECREATION',
    title: 'Cricket Ground',
    description: 'Open space to enjoy cricket and outdoor activity.',
    images: [{ src: '/Images/optimized/36.0000.png', alt: 'Cricket ground at Mulberry State' }],
  },
  {
    number: '05',
    category: 'WILDLIFE',
    title: 'Wildlife',
    description: 'A nature-focused wildlife experience.',
    images: [{ src: '/Images/optimized/23.0000.png', alt: 'Wildlife amenity at Mulberry State' }],
  },
  {
    number: '06',
    category: 'OUTDOOR EXPERIENCE',
    title: 'Horse Riding',
    description: 'Explore the horse-riding experience at Mulberry State.',
    images: [
      { src: '/Images/optimized/30.0000.png', alt: 'Horse riding at Mulberry State' },
      { src: '/Images/optimized/31.0000.png', alt: 'Another view of horse riding at Mulberry State' },
    ],
  },
  {
    number: '07',
    category: 'SPORTS & RECREATION',
    title: 'Sports Club',
    description: 'A place for recreation and an active lifestyle.',
    images: [{ src: '/Images/optimized/27.0000.png', alt: 'Sports club at Mulberry State' }],
  },
  {
    number: '08',
    category: 'SAFETY & SECURITY',
    title: 'Security',
    description: 'A secure and well-monitored environment for peace of mind.',
    images: [{ src: '/Images/Security.png', alt: 'Security at Mulberry State' }],
  },
]

export default function Amenities() {
  return (
    <section className="amenities page-section" id="amenities">
      <div className="section-heading centered">
        <p className="eyebrow">LIFE AT MULBERRY STATE</p>
        <h2>More than a place.<br />A way of living.</h2>
      </div>
      <div className="amenity-grid">
        {amenities.map(({ number, category, title, description, images }) => (
          <article className="amenity-card" key={number}>
            <div className={`amenity-art${images.length > 1 ? ' amenity-art-gallery' : ''}`}>
              {images.map((image) => (
                <img key={image.src} src={image.src} alt={image.alt} loading="lazy" decoding="async" />
              ))}
              <span>{number}</span>
            </div>
            <p className="amenity-category">{category}</p>
            <h3>{title}</h3>
            <p>{description}</p>
            <a className="arrow-link" href="#contact">Learn more <ArrowRight size={17} /></a>
          </article>
        ))}
      </div>
    </section>
  )
}
