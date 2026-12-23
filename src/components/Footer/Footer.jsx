import { useRef } from 'react'
import { gsap, useGSAP } from '../../animations/gsapConfig.js'
import { personalInfo } from '../../data/personalInfo.js'

const CURRENT_YEAR = new Date().getFullYear()

function Footer({ onOpenContact }) {
  const footerRef = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out', duration: 0.65 },
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 86%',
            once: true,
          },
        })

        tl.from('.footer-cta-col', { y: 22, opacity: 0 })
          .from('.footer-col', { y: 20, opacity: 0, stagger: 0.08 }, '<0.1')
          .from('.footer-bar', { y: 14, opacity: 0, duration: 0.5 }, '<0.16')
          .from('.footer-wordmark', { y: 28, opacity: 0, duration: 0.85 }, '<0.1')
      })
    },
    { scope: footerRef },
  )
  const {
    email,
    phone,
    githubUrl,
    linkedinUrl,
    facebookUrl,
    instagramUrl,
    tiktokUrl,
    location,
  } = personalInfo.contact

  const socials = [
    {
      name: 'GitHub',
      href: githubUrl,
      external: true,
      icon: (
        <svg
          width="15"
          height="15"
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
      name: 'LinkedIn',
      href: linkedinUrl,
      external: true,
      icon: (
        <svg
          width="15"
          height="15"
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
    {
      name: 'Facebook',
      href: facebookUrl,
      external: true,
      icon: (
        <svg
          width="15"
          height="15"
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
          width="15"
          height="15"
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
          width="15"
          height="15"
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
  ].filter((social) => social.href)

  const { resumeUrl } = personalInfo

  function handleBackToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer ref={footerRef} className="site-footer">
      <div className="footer-main">
        <div className="footer-cta-col">
          <p className="footer-headline">
            Building ideas into meaningful digital experiences.
          </p>

          <div className="footer-cta-actions">
            <button
              type="button"
              className="footer-cta-btn"
              onClick={onOpenContact}
            >
              <span>Get in Touch</span>
              <span aria-hidden="true">&#8599;</span>
            </button>

            {resumeUrl ? (
              <a
                href={resumeUrl}
                download
                className="footer-cta-btn footer-cta-btn--outline"
              >
                <span>Download CV</span>
                <span aria-hidden="true">&darr;</span>
              </a>
            ) : (
              <button
                type="button"
                className="footer-cta-btn footer-cta-btn--outline"
                disabled
                title="Add resumeUrl in src/data/personalInfo.js"
              >
                <span>Download CV</span>
                <span aria-hidden="true">&darr;</span>
              </button>
            )}
          </div>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">CONNECT</h3>
          <ul className="footer-nav-list">
            {githubUrl && (
              <li>
                <a href={githubUrl} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </li>
            )}
            {linkedinUrl && (
              <li>
                <a href={linkedinUrl} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </li>
            )}
            {facebookUrl && (
              <li>
                <a href={facebookUrl} target="_blank" rel="noreferrer">
                  Facebook
                </a>
              </li>
            )}
            {email && (
              <li>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Email
                </a>
              </li>
            )}
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">RESOURCES</h3>
          <ul className="footer-nav-list">
            <li>
              {resumeUrl ? (
                <a href={resumeUrl} download>
                  Download CV
                </a>
              ) : (
                <span
                  className="footer-nav-disabled"
                  title="Add resumeUrl in src/data/personalInfo.js"
                >
                  Download CV
                </span>
              )}
            </li>
            <li>
              <a href="#projects">View Projects</a>
            </li>
            <li>
              <a href="#skills">Tech Stack</a>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">QUICK CONTACT</h3>
          <ul className="footer-contact-list">
            {email && (
              <li>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="footer-contact-link"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-10 6L2 7" />
                  </svg>
                  <span>{email}</span>
                </a>
              </li>
            )}

            {phone && (
              <li>
                <a href={`tel:${phone}`} className="footer-contact-link">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span>{phone}</span>
                </a>
              </li>
            )}

            {location && (
              <li className="footer-contact-link footer-contact-link--static">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{location}</span>
              </li>
            )}
          </ul>

          <div className="footer-socials" aria-label="Social links">
            {socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target={social.external ? '_blank' : undefined}
                rel={social.external ? 'noreferrer' : undefined}
                className="footer-social-btn"
                aria-label={social.name}
                title={social.name}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="footer-bar">
        <p className="footer-copy">
          &copy; {CURRENT_YEAR}{' '}
          {personalInfo.fullName || 'Personal Portfolio'}. All Rights Reserved.
        </p>

        <button
          type="button"
          className="footer-top-btn"
          onClick={handleBackToTop}
        >
          <span>Back to top</span>
          <span aria-hidden="true">&uarr;</span>
        </button>
      </div>

      <div className="footer-tagline" aria-hidden="true">
        <span className="footer-tagline-line footer-tagline-line--left" />
        <p className="footer-tagline-text">
          <span className="footer-tagline-accent">Beyond</span> expectations.{' '}
          <span className="footer-tagline-accent">Beyond</span> limitations.
        </p>
        <span className="footer-tagline-line footer-tagline-line--right" />
      </div>

      <div className="footer-wordmark" aria-hidden="true">
        BEYOND
      </div>
    </footer>
  )
}

export default Footer
