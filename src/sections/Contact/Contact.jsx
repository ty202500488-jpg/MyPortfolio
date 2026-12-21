import { useState } from 'react'
import { personalInfo } from '../../data/personalInfo.js'

const INITIAL_FORM_STATE = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE)
  const [submitted, setSubmitted] = useState(false)
  const {
    email,
    githubUrl,
    facebookUrl,
    instagramUrl,
    tiktokUrl,
    linkedinUrl,
  } = personalInfo.contact

  const socials = [
    {
      name: 'Email',
      href: email ? `mailto:${email}` : '',
      external: false,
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

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (submitted) {
      setSubmitted(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setFormData(INITIAL_FORM_STATE)
  }

  return (
    <section
      id="contact"
      className="contact-section gt-page-section"
      aria-labelledby="contact-heading"
    >
      <div className="gt-bg-grid" aria-hidden="true" />
      <div className="gt-bg-glow" aria-hidden="true" />

      <div className="gt-page-grid">
        <div className="gt-modal-left">
          <div className="gt-eyebrow">
            <span className="gt-eyebrow-rule" aria-hidden="true" />
            <span>Contact</span>
            <span className="sparkle" aria-hidden="true">
              &#10022;
            </span>
          </div>

          <h2 id="contact-heading" className="gt-display-title gt-display-title--page">
            <span className="gt-line-top">LET&apos;S</span>
            <span className="gt-line-mid">GET IN</span>
            <span className="gt-line-bot">TOUCH</span>
          </h2>

          <div className="gt-design-rule" aria-hidden="true">
            <span className="gt-rule-accent" />
            <span className="gt-rule-dot" />
            <span className="gt-rule-hairline" />
            <span className="gt-rule-square" />
          </div>
        </div>

        <div className="gt-modal-right gt-form-frame">
          <span className="gt-corner gt-corner--tl" aria-hidden="true" />
          <span className="gt-corner gt-corner--tr" aria-hidden="true" />
          <span className="gt-corner gt-corner--bl" aria-hidden="true" />
          <span className="gt-corner gt-corner--br" aria-hidden="true" />

          <form className="gt-form" onSubmit={handleSubmit}>
            <div className="gt-field gt-field--full">
              <label htmlFor="contact-name">
                <span>Full Name</span>
                <span className="gt-req" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="gt-field">
              <label htmlFor="contact-email">
                <span>Email</span>
                <span className="gt-req" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="gt-field">
              <label htmlFor="contact-subject">
                <span>Subject</span>
                <span className="gt-req" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div className="gt-field gt-field--full">
              <label htmlFor="contact-message">
                <span>Message</span>
                <span className="gt-req" aria-hidden="true">
                  *
                </span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows="3"
                value={formData.message}
                onChange={handleChange}
                required
              />
            </div>

            <div className="gt-form-footer">
              {submitted ? (
                <p role="status" className="contact-status">
                  Message recorded locally. External email delivery is not
                  connected yet.
                </p>
              ) : (
                <span />
              )}

              <button
                type="submit"
                className="gt-submit-btn"
                aria-label="Send message"
              >
                <span>Send Message</span>
                <span className="gt-submit-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </button>
            </div>
          </form>

          <div className="gt-socials-footer">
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

export default Contact
