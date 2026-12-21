function ProjectCard({ project, index, onSelect }) {
  const { name, shortDescription, screenshots = [], status } = project

  const formattedIndex = String(index + 1).padStart(2, '0')
  const primaryScreenshot = screenshots[0]

  return (
    <article className="project-card">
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
          <h3 className="project-title">{name}</h3>
          {shortDescription && (
            <p className="project-desc">{shortDescription}</p>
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
      </button>
    </article>
  )
}

export default ProjectCard
