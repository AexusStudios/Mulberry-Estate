export default function PlaceholderPage({ id, title, eyebrow, description }) {
  return (
    <section className="placeholder-page page-section" id={id}>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
      <a className="button primary" href="#contact">Plan a private consultation</a>
    </section>
  )
}
