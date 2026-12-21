function Section({ id, title, children }) {
  const headingId = `${id}-heading`

  return (
    <section id={id} aria-labelledby={headingId}>
      {title && <h2 id={headingId}>{title}</h2>}
      {children}
    </section>
  )
}

export default Section
