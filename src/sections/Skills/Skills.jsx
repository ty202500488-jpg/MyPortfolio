import { skills } from '../../data/skills.js'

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

function Skills() {
  const logoSkills = skills.filter((skill) => Boolean(TECH_LOGOS[skill.id]))
  const practiceSkills = skills.filter((skill) => !TECH_LOGOS[skill.id])

  return (
    <section
      id="skills"
      className="skills-showcase-section"
      aria-labelledby="skills-heading"
    >
      <div className="skills-header">
        <p className="projects-eyebrow">Skills &amp; Technologies</p>
        <h2 id="skills-heading" className="projects-heading">
          My Tech Stack
        </h2>
        <span className="projects-accent-bar" aria-hidden="true" />
      </div>

      <ul className="skills-logo-grid" aria-label="Languages and tools">
        {logoSkills.map((skill) => {
          const logo = TECH_LOGOS[skill.id]

          return (
            <li key={skill.id} className="skill-logo-card">
              <div className="skill-logo-wrap">
                <img
                  src={logo.src}
                  alt={`${skill.name} logo`}
                  className={`skill-logo-img${logo.invert ? ' skill-logo-img--invert' : ''}`}
                  loading="lazy"
                />
              </div>
              <span className="skill-logo-name">{skill.name}</span>
              <span className="skill-logo-cat">{skill.category}</span>
            </li>
          )
        })}
      </ul>

      {practiceSkills.length > 0 && (
        <div className="skills-practices">
          <h3 className="skills-practices-title">Core Capabilities</h3>
          <ul className="skills-practices-grid">
            {practiceSkills.map((skill) => (
              <li key={skill.id || skill.name} className="skill-practice-tag">
                <span className="skill-practice-dot" aria-hidden="true" />
                {skill.name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default Skills
