function ProjectCard({ project, index, onSelect }) {
  const {
    name,
    shortDescription,
    category,
    technologies = [],
    screenshots = [],
    status,
  } = project

  const formattedIndex = String(index + 1).padStart(2, '0')
  const primaryScreenshot = screenshots[0]
  const previewTechs = technologies.slice(0, 3)

  return (
    <article className="project-card">
      <span
        className="project-card-corner project-card-corner--tl"
        aria-hidden="true"
      />
      <span
        className="project-card-corner project-card-corner--tr"
        aria-hidden="true"
      />
      <span
        className="project-card-corner project-card-corner--bl"
        aria-hidden="true"
      />
      <span
        className="project-card-corner project-card-corner--br"
        aria-hidden="true"
      />
      <button
        type="button"
        className="project-card-trigger"
        onClick={() => onSelect(project, index)}
        aria-label={`View details for ${name}`}
      >
        <div className="project-thumb">
          <span className="project-thumb-badge" aria-hidden="true">
            {formattedIndex}
          </span>
          {primaryScreenshot ? (
            <img
              src={primaryScreenshot.src}
              alt={primaryScreenshot.alt || name}
            />
          ) : (
            <div className="project-thumb-placeholder">
              <span className="project-thumb-code">{formattedIndex}</span>
              <span className="project-thumb-caption">
                {status || 'Project Preview'}
              </span>
            </div>
          )}
        </div>

        <div className="project-card-content">
          {category && <span className="project-category">{category}</span>}
          <h3 className="project-title">{name}</h3>
          {shortDescription && (
            <p className="project-desc">{shortDescription}</p>
          )}
          <div className="project-card-bottom">
            {previewTechs.length > 0 && (
              <ul className="project-card-tech" aria-label="Technologies">
                {previewTechs.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            )}
            <span className="project-view-link">
              View Project{' '}
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            </span>
          </div>
        </div>
      </button>
    </article>
  )
}

export default ProjectCard
