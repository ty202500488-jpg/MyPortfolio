import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../../animations/gsapConfig.js'
import { personalInfo } from '../../data/personalInfo.js'

const INITIAL_FORM_STATE = {
  name: '',
  email: '',
  message: '',
}

function Contact({ isModalOpen, onOpenModal, onCloseModal }) {
  const sectionRef = useRef(null)
  const [formData, setFormData] = useState(INITIAL_FORM_STATE)
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('')
  const [fallbackMailto, setFallbackMailto] = useState('')

  const { email } = personalInfo.contact

  useEffect(() => {
    if (!isModalOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCloseModal()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isModalOpen, onCloseModal])

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (status !== 'idle') {
      setStatus('idle')
      setErrorMessage('')
    }
  }

  function buildMailtoUrl(data) {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${data.name}`)
    const body = encodeURIComponent(
      `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`,
    )
    return `mailto:${email}?subject=${subject}&body=${body}`
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!email || status === 'sending') return

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      message: formData.message.trim(),
    }

    if (!payload.name || !payload.email || !payload.message) {
      setStatus('error')
      setErrorMessage('Please fill in your name, email, and message.')
      return
    }

    setStatus('sending')
    setErrorMessage('')
    setFallbackMailto(buildMailtoUrl(payload))

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          _replyto: payload.email,
          message: payload.message,
          _subject: `Portfolio Inquiry from ${payload.name}`,
          _template: 'table',
          _captcha: 'false',
        }),
      })

      const result = await response.json().catch(() => null)
      const isRejected =
        !response.ok ||
        result?.success === false ||
        result?.success === 'false'

      if (isRejected) {
        throw new Error(result?.message || 'Could not send message.')
      }

      setStatus('success')
      setFormData(INITIAL_FORM_STATE)
    } catch (err) {
      setStatus('error')
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : 'Could not send automatically.',
      )
    }
  }

  function openModal() {
    setStatus('idle')
    setErrorMessage('')
    setFallbackMailto('')
    onOpenModal()
  }

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out', duration: 0.95 },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        })

        tl.from('.contact-poster-bg-word', {
          opacity: 0,
          scale: 0.96,
          duration: 1.25,
        })
          .from('.contact-poster-top', { y: -14, opacity: 0 }, '<0.12')
          .from('.contact-poster-kicker', { y: 16, opacity: 0 }, '<0.14')
          .from(
            '.contact-poster-title',
            { y: 36, opacity: 0, duration: 1.05 },
            '<0.14',
          )
          .from(
            '.contact-poster-script',
            { y: 18, opacity: 0, duration: 0.85 },
            '<0.2',
          )
          .from('.contact-poster-cta', { y: 18, opacity: 0, duration: 0.85 }, '<0.18')
          .from('.contact-poster-bio', { y: 18, opacity: 0, duration: 0.9 }, '<0.18')
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="contact-section contact-poster-section"
      aria-labelledby="contact-heading"
    >
      <div className="contact-poster-bg-word" aria-hidden="true">
        CONTACT
      </div>
      <div className="contact-poster-vignette" aria-hidden="true" />

      <div className="contact-poster-inner">
        <div className="contact-poster-top">
          <span>GET IN TOUCH</span>
          <span>ZAKI PENAREDONDO</span>
        </div>

        <div className="contact-poster-center">
          <p className="contact-poster-kicker">
            LET&apos;S BUILD SOMETHING GREAT
          </p>

          <div className="contact-poster-wordmark">
            <h2 id="contact-heading" className="contact-poster-title">
              TOGETHER
            </h2>
            <span className="contact-poster-script">Let&apos;s talk</span>
          </div>

          <button
            type="button"
            className="contact-poster-cta"
            onClick={openModal}
          >
            <span>SEND ME A MESSAGE</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>

        <div className="contact-poster-bottom">
          <p className="contact-poster-bio">
            Have a project worth bringing to life? I&apos;m eager to connect
            with teams and organizations looking for a passionate developer.
            I&apos;m ready to apply my skills, tackle new challenges, and
            contribute to building impactful digital solutions while growing as
            a professional.
          </p>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="contact-msg-backdrop"
          role="presentation"
          onClick={onCloseModal}
        >
          <div
            className="contact-msg-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-msg-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="contact-msg-bar">
              <span id="contact-msg-title" className="contact-msg-bar-title">
                Send Me a Message
              </span>
              <div className="contact-msg-bar-actions">
                <button
                  type="button"
                  className="contact-msg-bar-btn"
                  onClick={onCloseModal}
                  aria-label="Minimize message window"
                >
                  &minus;
                </button>
                <button
                  type="button"
                  className="contact-msg-bar-btn"
                  onClick={onCloseModal}
                  aria-label="Close message window"
                >
                  &times;
                </button>
              </div>
            </div>

            <form className="contact-msg-form" onSubmit={handleSubmit}>
              <div className="contact-msg-field">
                <label htmlFor="contact-name">FULL NAME</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-msg-field">
                <label htmlFor="contact-email">EMAIL ADDRESS</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-msg-field">
                <label htmlFor="contact-message">MESSAGE</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="4"
                  placeholder="Tell me about your project..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              {status === 'success' && (
                <p
                  role="status"
                  className="contact-msg-status contact-msg-status--success"
                >
                  Message sent successfully! Thank you for reaching out.
                </p>
              )}

              {status === 'error' && (
                <p
                  role="alert"
                  className="contact-msg-status contact-msg-status--error"
                >
                  {errorMessage || 'Could not send automatically.'}{' '}
                  {fallbackMailto && (
                    <a href={fallbackMailto} className="contact-msg-fallback">
                      Open in your email app &rarr;
                    </a>
                  )}
                </p>
              )}

              <div className="contact-msg-footer">
                <button
                  type="submit"
                  className="contact-msg-submit"
                  disabled={status === 'sending'}
                >
                  <span>
                    {status === 'sending' ? 'SENDING...' : 'SEND MESSAGE'}
                  </span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default Contact
