export default function Masterplan() {
  const coordinates = '24.7406149,67.7368042'
  const mapQuery = encodeURIComponent(coordinates)

  return (
    <section className="masterplan-section page-section" id="masterplan">
      <div className="section-heading centered">
        <p className="eyebrow">FIND US</p>
        <h2>Discover Mulberry State</h2>
        <p>Main National Highway, Karachi, Pakistan</p>
      </div>
      <div className="masterplan-map-frame">
        <iframe
          title="Google Map showing Mulberry State near Main National Highway, Karachi"
          src={`https://www.google.com/maps?hl=en&q=${mapQuery}&t=k&z=16&output=embed`}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
        <a
          className="masterplan-map-link"
          href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
          target="_blank"
          rel="noreferrer"
        >
          Open in Google Maps
        </a>
      </div>
    </section>
  )
}
