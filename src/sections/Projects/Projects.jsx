import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../../animations/gsapConfig.js'
import { projects } from '../../data/projects.js'
import ProjectCard from './ProjectCard.jsx'
import ProjectModal from './ProjectModal.jsx'

function Projects() {
  const sectionRef = useRef(null)
  const [activeProject, setActiveProject] = useState(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const headerTl = gsap.timeline({
          defaults: { ease: 'power3.out', duration: 0.65 },
          scrollTrigger: {
            trigger: '.projects-header',
            start: 'top 82%',
            once: true,
          },
        })

        headerTl
          .from('.projects-header .projects-eyebrow', { y: 16, opacity: 0 })
          .from('.projects-header .projects-heading', { y: 28, opacity: 0 }, '<0.08')
          .from(
            '.projects-header .projects-accent-bar',
            { scaleX: 0, transformOrigin: 'left center', duration: 0.55 },
            '<0.12',
          )

        gsap.from('.project-card', {
          y: 36,
          scale: 0.98,
          opacity: 0,
          duration: 0.9,
          stagger: 0.14,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.projects-grid',
            start: 'top 84%',
            once: true,
          },
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="projects-section"
      aria-labelledby="projects-heading"
    >
      <div className="projects-header">
        <p className="projects-eyebrow">Featured Projects</p>
        <h2 id="projects-heading" className="projects-heading">
          THINGS I&apos;VE{' '}
          <span className="projects-heading-accent">BUILT</span>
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
