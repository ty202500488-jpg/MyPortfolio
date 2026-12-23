import { useEffect, useRef } from 'react'
import { gsap, useGSAP } from '../../animations/gsapConfig.js'
import heroPortrait from '../../assets/images/hero-portrait.png'
import heroPortraitLight from '../../assets/images/hero-portrait-light.png'
import { personalInfo } from '../../data/personalInfo.js'
import { projects } from '../../data/projects.js'
import { skills } from '../../data/skills.js'

function Home({ ready = true, theme = 'dark' }) {
  const sectionRef = useRef(null)

  useEffect(() => {
    const img = new Image()
    img.src = heroPortraitLight
  }, [])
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

  useGSAP(
    () => {
      if (!ready) {
        return
      }

      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out', duration: 0.75 },
        })

        tl.from('.hero-backdrop-word', {
          opacity: 0,
          scale: 0.94,
          duration: 1.0,
          ease: 'power2.out',
          clearProps: 'transform',
        })
          .from(
            '.hero-greeting',
            {
              y: 20,
              opacity: 0,
              duration: 0.55,
            },
            '<0.15',
          )
          .from(
            '.hero-name span',
            {
              y: 48,
              opacity: 0,
              stagger: 0.1,
              duration: 0.75,
              ease: 'power4.out',
              clearProps: 'transform',
            },
            '<0.08',
          )
          .from(
            ['.hero-role', '.hero-bio', '.hero-meta-row'],
            {
              y: 24,
              opacity: 0,
              stagger: 0.1,
              duration: 0.65,
            },
            '<0.2',
          )
          .from(
            '.hero-portrait',
            {
              y: 44,
              scale: 1.05,
              opacity: 0,
              duration: 0.95,
              ease: 'power3.out',
            },
            0.15,
          )
          .from(
            '.hero-tagline-card',
            {
              x: 28,
              opacity: 0,
              duration: 0.65,
            },
            0.35,
          )
          .from(
            '.hero-stat-row',
            {
              x: 24,
              opacity: 0,
              stagger: 0.1,
              duration: 0.6,
            },
            '<0.12',
          )

        // Count up hero stat values
        gsap.utils.toArray('.hero-stat-value', sectionRef.current).forEach((el) => {
          const text = el.textContent || ''
          const match = text.match(/^(\d+)(.*)$/)
          if (!match) return
          const target = Number(match[1])
          const suffix = match[2] || ''
          const obj = { val: 0 }
          gsap.to(obj, {
            val: target,
            duration: 1.2,
            delay: 0.45,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = `${Math.round(obj.val)}${suffix}`
            },
          })
        })

        // Scroll-linked parallax for hero backdrop and portrait (desktop only so mobile layout never gets stale inline transforms)
        mm.add('(min-width: 981px) and (prefers-reduced-motion: no-preference)', () => {
          gsap.to('.hero-backdrop-word', {
            yPercent: 22,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          })

          gsap.to('.hero-portrait-wrap', {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          })
        })
      })
    },
    { scope: sectionRef, dependencies: [ready] },
  )

  return (
    <section
      ref={sectionRef}
      id="home"
      className="hero-section"
      aria-labelledby="home-heading"
    >
      <div className="hero-backdrop-word" aria-hidden="true">
        PORTFOLIO
      </div>

      <div className="hero-grid">
        <div className="hero-intro">
          <p className="hero-greeting">Hello, I&apos;m</p>
          <h1 id="home-heading" className="hero-name">
            {rawNameParts.length > 2 ? (
              <>
                <span>
                  {rawNameParts[0]}
                  <em className="hero-name-middle">
                    {' '}
                    {rawNameParts.slice(1, -1).join(' ')}
                  </em>
                </span>
                <span>{rawNameParts[rawNameParts.length - 1]}</span>
              </>
            ) : (
              nameParts.map((part, index) => (
                <span key={`${part}-${index}`}>{part}</span>
              ))
            )}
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
            src={theme === 'light' ? heroPortraitLight : heroPortrait}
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
