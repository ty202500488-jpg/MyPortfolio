import { useEffect, useRef } from 'react'
import { gsap, useGSAP } from '../../animations/gsapConfig.js'
import aboutPortrait from '../../assets/images/about-portrait.jpg'
import aboutPortraitLight from '../../assets/images/about-portrait-light.png'
import { education } from '../../data/education.js'
import { personalInfo } from '../../data/personalInfo.js'

function About({ theme = 'dark' }) {
  const sectionRef = useRef(null)

  useEffect(() => {
    const img = new Image()
    img.src = aboutPortraitLight
  }, [])
  const { personalIntroduction } = personalInfo.about
  const {
    email,
    githubUrl,
    facebookUrl,
    instagramUrl,
    tiktokUrl,
    linkedinUrl,
  } = personalInfo.contact
  const chronologicalEducation = [...education].reverse()

  const socials = [
    {
      name: 'Email',
      href: email
        ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`
        : '',
      external: true,
      icon: (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
      ),
    },
    {
      name: 'GitHub',
      href: githubUrl,
      external: true,
      icon: (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      ),
    },
    {
      name: 'Facebook',
      href: facebookUrl,
      external: true,
      icon: (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      href: instagramUrl,
      external: true,
      icon: (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
    },
    {
      name: 'TikTok',
      href: tiktokUrl,
      external: true,
      icon: (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: linkedinUrl,
      external: true,
      icon: (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      ),
    },
  ]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out', duration: 0.7 },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        })

        tl.from('.about-portrait', {
          scale: 1.06,
          opacity: 0,
          duration: 0.95,
          ease: 'power2.out',
        })
          .from(
            '.about-name-stack',
            {
              y: 36,
              opacity: 0,
              duration: 0.7,
            },
            0.12,
          )
          .from(
            '.about-editorial-bio',
            {
              y: 22,
              opacity: 0,
              duration: 0.65,
            },
            '<0.15',
          )
          .from(
            '.about-edu-row',
            {
              x: -20,
              opacity: 0,
              stagger: 0.09,
              duration: 0.55,
            },
            '<0.15',
          )
          .from(
            '.about-social-btn',
            {
              y: 16,
              opacity: 0,
              stagger: 0.05,
              duration: 0.45,
              clearProps: 'transform',
            },
            '<0.2',
          )

        gsap.fromTo(
          '.about-portrait',
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="about"
      className="about-editorial-section"
      aria-labelledby="about-heading"
    >
      <div className="about-editorial-card">
        <div className="about-visual-col">
          <img
            src={theme === 'light' ? aboutPortraitLight : aboutPortrait}
            alt="Zaki Peñaredondo portrait"
            className="about-portrait"
          />
        </div>

        <div className="about-content-col">
          <h2 id="about-heading" className="about-name-stack about-name-stack--inline">
            <span className="about-name-first">
              ABOUT <em className="about-name-accent">ME</em>
            </span>
          </h2>

          <p className="about-editorial-bio">{personalIntroduction}</p>

          <div className="about-editorial-group">
            <h3>Education</h3>
            <ul className="about-edu-timeline">
              {chronologicalEducation.map((item) => (
                <li key={item.id} className="about-edu-row">
                  <span className="about-edu-years">
                    {item.startYear} – {item.expectedGraduationYear}
                  </span>
                  <div className="about-edu-info">
                    <strong>{item.institution}</strong>
                    <span>
                      {item.degree}
                      {item.yearLevel ? ` · ${item.yearLevel}` : ''}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="about-editorial-group">
            <h3>Connect</h3>
            <div className="about-social-row">
              {socials.map((social) =>
                social.href ? (
                  <a
                    key={social.name}
                    href={social.href}
                    target={social.external ? '_blank' : undefined}
                    rel={social.external ? 'noreferrer' : undefined}
                    className="about-social-btn"
                    aria-label={social.name}
                    title={social.name}
                  >
                    {social.icon}
                  </a>
                ) : (
                  <span
                    key={social.name}
                    className="about-social-btn about-social-btn--pending"
                    aria-label={`${social.name} (link not added yet)`}
                    title={`Add ${social.name} URL in src/data/personalInfo.js`}
                  >
                    {social.icon}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
