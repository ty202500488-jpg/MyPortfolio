import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../animations/gsapConfig.js'
import { projects } from '../../data/projects.js'
import { SKILL_CATEGORIES, skills } from '../../data/skills.js'

const DEVICON_BASE =
  'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons'

const TECH_LOGOS = {
  html5: {
    src: `${DEVICON_BASE}/html5/html5-original.svg`,
    invert: false,
  },
  css3: {
    src: `${DEVICON_BASE}/css3/css3-original.svg`,
    invert: false,
  },
  javascript: {
    src: `${DEVICON_BASE}/javascript/javascript-original.svg`,
    invert: false,
  },
  react: {
    src: `${DEVICON_BASE}/react/react-original.svg`,
    invert: false,
  },
  nodejs: {
    src: `${DEVICON_BASE}/nodejs/nodejs-original.svg`,
    invert: false,
  },
  expressjs: {
    src: `${DEVICON_BASE}/express/express-original.svg`,
    invert: true,
  },
  postgresql: {
    src: `${DEVICON_BASE}/postgresql/postgresql-original.svg`,
    invert: false,
  },
  mysql: {
    src: `${DEVICON_BASE}/mysql/mysql-original.svg`,
    invert: false,
  },
  firebase: {
    src: `${DEVICON_BASE}/firebase/firebase-original.svg`,
    invert: false,
  },
  flutterflow: {
    src: `${DEVICON_BASE}/flutter/flutter-original.svg`,
    invert: false,
  },
  vscode: {
    src: `${DEVICON_BASE}/vscode/vscode-original.svg`,
    invert: false,
  },
  git: {
    src: `${DEVICON_BASE}/git/git-original.svg`,
    invert: false,
  },
  github: {
    src: `${DEVICON_BASE}/github/github-original.svg`,
    invert: true,
  },
  vite: {
    src: `${DEVICON_BASE}/vitejs/vitejs-original.svg`,
    invert: false,
  },
}

const SKILL_DETAILS = {
  html5: {
    summary:
      'Semantic document structure, accessible landmarks, and clean markup foundations for modern web apps.',
    projects: ['wmsu-campus-events', 'pharmacy-inventory'],
  },
  css3: {
    summary:
      'Custom design systems, responsive CSS Grid/Flexbox layouts, and smooth transitions without framework bloat.',
    projects: ['wmsu-campus-events', 'pharmacy-inventory'],
  },
  javascript: {
    summary:
      'ES6+ application logic, asynchronous API handling, state management, and interactive DOM behaviors.',
    projects: ['wmsu-campus-events', 'pharmacy-inventory'],
  },
  react: {
    summary:
      'Component-driven interfaces, hooks-based state flows, and modular single-page web applications.',
    projects: ['wmsu-campus-events', 'pharmacy-inventory'],
  },
  'responsive-web-design': {
    summary:
      'Fluid layouts and adaptive breakpoints tailored for desktop, tablet, and mobile viewports.',
    projects: ['wmsu-campus-events', 'pharmacy-inventory'],
  },
  'ui-ux-implementation': {
    summary:
      'Translating wireframes and visual references into intuitive, high-contrast user interfaces.',
    projects: ['wmsu-campus-events', 'workout-builder', 'pharmacy-inventory'],
  },
  nodejs: {
    summary:
      'Server-side JavaScript runtime powering RESTful endpoints, middleware, and database services.',
    projects: ['wmsu-campus-events', 'pharmacy-inventory'],
  },
  expressjs: {
    summary:
      'Structured route handlers, role-based middleware, and API orchestration for full-stack web systems.',
    projects: ['wmsu-campus-events', 'pharmacy-inventory'],
  },
  'rest-api-integration': {
    summary:
      'Connecting frontend views to structured HTTP endpoints with predictable loading and error states.',
    projects: ['wmsu-campus-events', 'workout-builder', 'pharmacy-inventory'],
  },
  'crud-operations': {
    summary:
      'End-to-end create, read, update, and delete workflows for announcements, events, and inventory records.',
    projects: ['wmsu-campus-events', 'workout-builder', 'pharmacy-inventory'],
  },
  authentication: {
    summary:
      'Role-based access flows and protected dashboards for administrators, staff, and student users.',
    projects: ['wmsu-campus-events', 'workout-builder'],
  },
  postgresql: {
    summary:
      'Relational data modeling, normalized schemas, and SQL queries for structured academic and inventory apps.',
    projects: ['wmsu-campus-events', 'pharmacy-inventory'],
  },
  mysql: {
    summary:
      'Relational database querying, table relationships, and structured data management.',
    projects: [],
  },
  firebase: {
    summary:
      'Managed backend services for real-time mobile data sync, authentication, and cloud persistence.',
    projects: ['workout-builder'],
  },
  'database-design': {
    summary:
      'Designing clean entity relationships, keys, and collections aligned with application workflows.',
    projects: ['wmsu-campus-events', 'workout-builder', 'pharmacy-inventory'],
  },
  flutterflow: {
    summary:
      'Rapid cross-platform mobile UI building integrated with Firebase auth, Firestore, and external APIs.',
    projects: ['workout-builder'],
  },
  'firebase-auth': {
    summary:
      'Email/password user sign-in, session persistence, and personalized mobile profile flows.',
    projects: ['workout-builder'],
  },
  'cloud-firestore': {
    summary:
      'NoSQL document collections for real-time workout logging, exercise lists, and progress tracking.',
    projects: ['workout-builder'],
  },
  'api-integration': {
    summary:
      'Integrating external services including the Gemini API for AI-generated mobile workout plans.',
    projects: ['workout-builder'],
  },
  vscode: {
    summary:
      'Primary code editor configured with linting, formatting, and fast workspace navigation.',
    projects: [],
  },
  git: {
    summary:
      'Version control branching, clean commit history, and collaborative source tracking.',
    projects: [],
  },
  github: {
    summary:
      'Remote repository hosting, project documentation, and portfolio source management.',
    projects: ['wmsu-campus-events', 'workout-builder', 'pharmacy-inventory'],
  },
  vite: {
    summary:
      'Fast local development server and optimized production bundling for React applications.',
    projects: [],
  },
  'firebase-console': {
    summary:
      'Managing Firestore collections, authentication users, and mobile project configuration.',
    projects: ['workout-builder'],
  },
}

const CORE_STACK_IDS = new Set([
  'react',
  'javascript',
  'html5',
  'css3',
  'nodejs',
  'expressjs',
  'postgresql',
  'firebase',
  'flutterflow',
  'git',
  'github',
  'vite',
])

const SHORT_PROJECT_NAMES = {
  'wmsu-campus-events': 'WMSU Events',
  'workout-builder': 'Workout Builder',
  'pharmacy-inventory': 'Pharmaxia',
}

function getSkillMonogram(name) {
  return name
    .split(/[\s/]+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function Skills() {
  const sectionRef = useRef(null)
  const isInitialFilter = useRef(true)
  const [activeCategory, setActiveCategory] = useState('Core Stack')
  const [inspectedSkillId, setInspectedSkillId] = useState(null)

  const logoSkills = useMemo(
    () => skills.filter((skill) => Boolean(TECH_LOGOS[skill.id])),
    [],
  )

  const categoryCounts = useMemo(() => {
    const counts = {
      'Core Stack': skills.filter((skill) => CORE_STACK_IDS.has(skill.id))
        .length,
      All: skills.length,
    }
    for (const cat of SKILL_CATEGORIES) {
      counts[cat] = skills.filter((skill) => skill.category === cat).length
    }
    return counts
  }, [])

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'Core Stack') {
      return skills.filter((skill) => CORE_STACK_IDS.has(skill.id))
    }
    if (activeCategory === 'All') return skills
    return skills.filter((skill) => skill.category === activeCategory)
  }, [activeCategory])

  const inspectedIndex = useMemo(
    () => filteredSkills.findIndex((skill) => skill.id === inspectedSkillId),
    [filteredSkills, inspectedSkillId],
  )

  const inspectedSkill =
    inspectedIndex >= 0 ? filteredSkills[inspectedIndex] : null

  useEffect(() => {
    if (!inspectedSkill) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setInspectedSkillId(null)
      } else if (event.key === 'ArrowRight') {
        const next = filteredSkills[(inspectedIndex + 1) % filteredSkills.length]
        if (next) setInspectedSkillId(next.id)
      } else if (event.key === 'ArrowLeft') {
        const prev =
          filteredSkills[
            (inspectedIndex - 1 + filteredSkills.length) % filteredSkills.length
          ]
        if (prev) setInspectedSkillId(prev.id)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [inspectedSkill, inspectedIndex, filteredSkills])

  function stepInspected(delta) {
    if (!filteredSkills.length || inspectedIndex < 0) return
    const nextIdx =
      (inspectedIndex + delta + filteredSkills.length) % filteredSkills.length
    setInspectedSkillId(filteredSkills[nextIdx].id)
  }

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out', duration: 0.65 },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        })

        tl.from('.stack-marquee', { opacity: 0, y: 14 })
          .from('.stack-eyebrow-rule', { scaleX: 0, transformOrigin: 'left center', duration: 0.5 }, '<0.08')
          .from('.stack-header-left', { opacity: 0, y: 22 }, '<0.06')
          .from('.stack-header-right', { opacity: 0, y: 18 }, '<0.08')
          .from('.stack-filter-pill', { opacity: 0, y: 12, stagger: 0.035, duration: 0.45 }, '<0.1')

        gsap.set('.stack-card', { y: 24, scale: 0.98, opacity: 0 })
        ScrollTrigger.batch('.stack-card', {
          start: 'top 88%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.6,
              stagger: 0.045,
              ease: 'power3.out',
              overwrite: true,
            }),
        })
      })
    },
    { scope: sectionRef },
  )

  useGSAP(
    () => {
      if (isInitialFilter.current) {
        isInitialFilter.current = false
        return
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.fromTo(
        '.stack-card',
        { y: 18, scale: 0.985, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.48,
          stagger: 0.035,
          ease: 'power3.out',
          overwrite: true,
        },
      )
    },
    { scope: sectionRef, dependencies: [activeCategory] },
  )

  const inspectedDetails = inspectedSkill
    ? SKILL_DETAILS[inspectedSkill.id] || { summary: '', projects: [] }
    : null

  const inspectedProjects = inspectedDetails
    ? inspectedDetails.projects
        .map((id) => projects.find((p) => p.id === id))
        .filter(Boolean)
    : []

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="stack-section"
      aria-labelledby="skills-heading"
    >
      <div className="stack-inner">
        <div className="stack-marquee" aria-label="Technologies marquee">
          <div className="stack-marquee-track">
            {[...logoSkills, ...logoSkills].map((skill, idx) => {
              const logo = TECH_LOGOS[skill.id]
              return (
                <div
                  key={`${skill.id}-${idx}`}
                  className="stack-marquee-item"
                >
                  <img
                    src={logo.src}
                    alt={skill.name}
                    className={
                      logo.invert
                        ? 'stack-marquee-icon stack-marquee-icon--invert'
                        : 'stack-marquee-icon'
                    }
                    loading="lazy"
                  />
                  <span className="stack-marquee-label">{skill.name}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="stack-header">
          <div className="stack-header-left">
            <p className="stack-eyebrow">
              <span className="stack-eyebrow-rule" aria-hidden="true" />
              <span>SKILLS &amp; TECHNOLOGIES</span>
            </p>
            <h2 id="skills-heading" className="stack-heading">
              TOOLS &amp;{' '}
              <span className="stack-heading-italic">TECHNOLOGIES</span> I
              BUILD WITH
            </h2>
          </div>

          <p className="stack-header-right">
            Explore the tools, technologies, and frameworks I use to build
            responsive applications, create intuitive user experiences, and
            develop practical digital solutions.
          </p>
        </div>

        <div className="stack-filter-dropdown">
          <select
            className="stack-filter-select"
            aria-label="Filter technologies by category"
            value={activeCategory}
            onChange={(event) => setActiveCategory(event.target.value)}
          >
            {['Core Stack', ...SKILL_CATEGORIES, 'All'].map((cat) => {
              const label = cat === 'All' ? 'All Tools' : cat
              const count = String(categoryCounts[cat] || 0).padStart(2, '0')
              return (
                <option key={cat} value={cat}>
                  {label} ({count})
                </option>
              )
            })}
          </select>
          <span className="stack-filter-chevron" aria-hidden="true">
            &#9662;
          </span>
        </div>

        <div
          className="stack-filters"
          role="tablist"
          aria-label="Filter technologies by category"
        >
          {['Core Stack', ...SKILL_CATEGORIES, 'All'].map((cat) => {
            const isActive = activeCategory === cat
            const label = cat === 'All' ? 'All Tools' : cat
            const count = String(categoryCounts[cat] || 0).padStart(2, '0')
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={
                  isActive ? 'stack-filter-pill is-active' : 'stack-filter-pill'
                }
                onClick={() => setActiveCategory(cat)}
              >
                <span>{label}</span>
                <span className="stack-filter-count">{count}</span>
              </button>
            )
          })}
        </div>

        <div className="stack-grid">
          {filteredSkills.map((skill) => {
            const logo = TECH_LOGOS[skill.id]
            const details = SKILL_DETAILS[skill.id] || {
              summary: '',
              projects: [],
            }
            const projCount = details.projects.length
            const projNames = details.projects
              .map((id) => SHORT_PROJECT_NAMES[id])
              .filter(Boolean)
              .join(' · ')

            return (
              <button
                key={skill.id}
                type="button"
                className="stack-card"
                onClick={() => setInspectedSkillId(skill.id)}
              >
                <div className="stack-card-top">
                  <span className="stack-card-badge">
                    {logo ? (
                      <img
                        src={logo.src}
                        alt=""
                        className={
                          logo.invert
                            ? 'stack-card-icon stack-card-icon--invert'
                            : 'stack-card-icon'
                        }
                        loading="lazy"
                      />
                    ) : (
                      <span className="stack-card-mono">
                        {getSkillMonogram(skill.name)}
                      </span>
                    )}
                  </span>

                  <span className="stack-card-inspect">
                    Inspect <span aria-hidden="true">&#8599;</span>
                  </span>
                </div>

                <div className="stack-card-header">
                  <span className="stack-card-cat">{skill.category}</span>
                  <h3 className="stack-card-name">{skill.name}</h3>
                </div>

                <p className="stack-card-summary">{details.summary}</p>

                <div className="stack-card-footer">
                  <span className="stack-card-projects">
                    {projNames || 'Core workflow tool'}
                  </span>
                  <span className="stack-card-count">
                    {projCount > 0
                      ? `${projCount} ${projCount === 1 ? 'project' : 'projects'}`
                      : 'Core stack'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {inspectedSkill && (
        <div
          className="stack-modal-backdrop"
          role="presentation"
          onClick={() => setInspectedSkillId(null)}
        >
          <div
            className="stack-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="stack-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="stack-modal-bar">
              <div className="stack-modal-identity">
                <span className="stack-card-badge">
                  {TECH_LOGOS[inspectedSkill.id] ? (
                    <img
                      src={TECH_LOGOS[inspectedSkill.id].src}
                      alt=""
                      className={
                        TECH_LOGOS[inspectedSkill.id].invert
                          ? 'stack-card-icon stack-card-icon--invert'
                          : 'stack-card-icon'
                      }
                    />
                  ) : (
                    <span className="stack-card-mono">
                      {getSkillMonogram(inspectedSkill.name)}
                    </span>
                  )}
                </span>
                <div className="stack-modal-tags">
                  <span className="stack-modal-tag">
                    {inspectedSkill.category}
                  </span>
                </div>
              </div>

              <div className="stack-modal-controls">
                <button
                  type="button"
                  className="stack-modal-ctrl-btn"
                  onClick={() => stepInspected(-1)}
                  aria-label="Previous technology"
                >
                  &lsaquo;
                </button>
                <button
                  type="button"
                  className="stack-modal-ctrl-btn"
                  onClick={() => stepInspected(1)}
                  aria-label="Next technology"
                >
                  &rsaquo;
                </button>
                <button
                  type="button"
                  className="stack-modal-ctrl-btn"
                  onClick={() => setInspectedSkillId(null)}
                  aria-label="Close technology details"
                >
                  &times;
                </button>
              </div>
            </div>

            <div className="stack-modal-body">
              <h3 id="stack-modal-title" className="stack-modal-title">
                {inspectedSkill.name}
              </h3>
              <p className="stack-modal-desc">{inspectedDetails.summary}</p>

              <div className="stack-modal-verified">
                <p className="stack-modal-verified-label">
                  VERIFIED PROJECTS USING {inspectedSkill.name.toUpperCase()} (
                  {inspectedProjects.length})
                </p>

                {inspectedProjects.length > 0 ? (
                  <div className="stack-modal-project-list">
                    {inspectedProjects.map((project, idx) => {
                      const thumb = project.screenshots?.[0]
                      return (
                        <a
                          key={project.id}
                          href="#projects"
                          className="stack-modal-project"
                          onClick={() => setInspectedSkillId(null)}
                        >
                          {thumb && (
                            <img
                              src={thumb.src}
                              alt={thumb.alt || project.name}
                              className="stack-modal-project-thumb"
                            />
                          )}
                          <div className="stack-modal-project-info">
                            <span className="stack-modal-project-meta">
                              {String(idx + 1).padStart(2, '0')} &middot;{' '}
                              {project.status} &middot; {project.category}
                            </span>
                            <span className="stack-modal-project-name">
                              {project.name}
                            </span>
                          </div>
                          <span
                            className="stack-modal-project-arrow"
                            aria-hidden="true"
                          >
                            &#8599;
                          </span>
                        </a>
                      )
                    })}
                  </div>
                ) : (
                  <p className="stack-modal-empty">
                    Applied across academic and independent development
                    workflows.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default Skills
