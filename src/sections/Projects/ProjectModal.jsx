import { useEffect } from 'react'
import { personalInfo } from '../../data/personalInfo.js'

function ProjectModal({ project, index, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  if (!project) return null

  const {
    name,
    shortDescription,
    fullDescription,
    category,
    technologies = [],
    features = [],
    personalContribution,
    screenshots = [],
    githubUrl,
    liveUrl,
    status,
  } = project

  const formattedIndex = String(index + 1).padStart(2, '0')
  const primaryScreenshot = screenshots[0]
  const resolvedGithubUrl = githubUrl || personalInfo.contact.githubUrl

  return (
    <div
      className="project-modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="project-modal-header">
          <div className="project-modal-heading">
            <span className="project-modal-index">{formattedIndex}</span>
            <div>
              <h3 id="project-modal-title" className="project-modal-title">
                {name}
              </h3>
              <p className="project-modal-meta">
                {[category, status].filter(Boolean).join(' • ')}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="project-modal-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            &times;
          </button>
        </div>

        <div className="project-modal-body">
          {primaryScreenshot && (
            <div className="project-modal-media">
              <img
                src={primaryScreenshot.src}
                alt={primaryScreenshot.alt || name}
              />
            </div>
          )}

          {(shortDescription || fullDescription) && (
            <div className="project-modal-block">
              <h4>Overview</h4>
              {shortDescription && <p>{shortDescription}</p>}
              {fullDescription && <p>{fullDescription}</p>}
            </div>
          )}

          {features.length > 0 && (
            <div className="project-modal-block">
              <h4>Key Features</h4>
              <ul className="project-modal-features">
                {features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          )}

          {personalContribution && (
            <div className="project-modal-block">
              <h4>Contribution</h4>
              <p>{personalContribution}</p>
            </div>
          )}

          {technologies.length > 0 && (
            <div className="project-modal-block">
              <h4>Technologies</h4>
              <ul className="project-tech-list">
                {technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="project-modal-footer">
          {resolvedGithubUrl && (
            <a
              href={resolvedGithubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-editorial btn-editorial--accent"
            >
              View on GitHub <span aria-hidden="true">&rarr;</span>
            </a>
          )}
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-editorial"
            >
              Live Demo <span aria-hidden="true">&rarr;</span>
            </a>
          )}
          <button type="button" className="btn-editorial" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProjectModal
