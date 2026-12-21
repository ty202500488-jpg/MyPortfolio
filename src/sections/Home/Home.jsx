import heroPortrait from '../../assets/images/hero-portrait.png'
import { personalInfo } from '../../data/personalInfo.js'
import { projects } from '../../data/projects.js'
import { skills } from '../../data/skills.js'

function Home() {
  const { fullName, professionalTitle, shortIntroduction, contact } =
    personalInfo

  const rawNameParts = fullName ? fullName.trim().split(/\s+/) : ['YOUR', 'NAME']
  const nameParts =
    rawNameParts.length > 2
      ? [rawNameParts.slice(0, -1).join(' '), rawNameParts[rawNameParts.length - 1]]
      : rawNameParts

  const stats = [
    {
      value: '2+',
      labelTop: 'Years',
      labelBottom: 'Coding',
    },
    {
      value: `${projects.length || 0}+`,
      labelTop: 'Projects',
      labelBottom: 'Built',
    },
    {
      value: `${skills.length || 0}+`,
      labelTop: 'Technical',
      labelBottom: 'Skills',
    },
  ]

  return (
    <section id="home" className="hero-section" aria-labelledby="home-heading">
      <div className="hero-backdrop-word" aria-hidden="true">
        PORTFOLIO
      </div>

      <div className="hero-grid">
        <div className="hero-intro">
          <p className="hero-greeting">Hello, I&apos;m</p>
          <h1 id="home-heading" className="hero-name">
            {nameParts.map((part, index) => (
              <span key={`${part}-${index}`}>{part}</span>
            ))}
          </h1>

          <p className="hero-role">
            {professionalTitle || 'Front-End Developer & Digital Creator'}
          </p>

          <p className="hero-bio">
            {shortIntroduction ||
              'Building clean, user-focused web experiences that combine modern frontend engineering with thoughtful design.'}
          </p>

          <div className="hero-meta-row">
            <span className="hero-location-badge">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              {contact.location || 'Available Worldwide'}
            </span>
          </div>
        </div>

        <div className="hero-portrait-wrap">
          <img
            src={heroPortrait}
            alt={fullName ? `${fullName} portrait` : 'Developer studio portrait'}
            className="hero-portrait"
          />
        </div>

        <div className="hero-aside">
          <div className="hero-tagline-card">
            <span className="hero-sparkle-orb" aria-hidden="true">
              &#10022;
            </span>
            <p className="hero-tagline-text">
              Transforming ideas into functional, user-friendly applications.
            </p>
          </div>

          <div className="hero-stats">
            {stats.map((stat) => (
              <div key={stat.labelTop} className="hero-stat-row">
                <span className="hero-stat-value">{stat.value}</span>
                <span className="hero-stat-label">
                  {stat.labelTop}
                  <br />
                  {stat.labelBottom}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Home
