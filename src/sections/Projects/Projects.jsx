import { useState } from 'react'
import { projects } from '../../data/projects.js'
import ProjectCard from './ProjectCard.jsx'
import ProjectModal from './ProjectModal.jsx'

function Projects() {
  const [activeProject, setActiveProject] = useState(null)

  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-heading"
    >
      <div className="projects-header">
        <p className="projects-eyebrow">Featured Projects</p>
        <h2 id="projects-heading" className="projects-heading">
          Projects I&apos;ve Built
        </h2>
        <span className="projects-accent-bar" aria-hidden="true" />
      </div>

      <div className="projects-grid">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id || project.name}
            project={project}
            index={index}
            onSelect={(selected, idx) =>
              setActiveProject({ project: selected, index: idx })
            }
          />
        ))}
      </div>

      {activeProject && (
        <ProjectModal
          project={activeProject.project}
          index={activeProject.index}
          onClose={() => setActiveProject(null)}
        />
      )}
    </section>
  )
}

export default Projects
