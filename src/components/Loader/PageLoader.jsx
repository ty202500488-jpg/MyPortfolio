import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../../animations/gsapConfig.js'
import { personalInfo } from '../../data/personalInfo.js'

const LOADER_WORDS = ['Design', 'Create', 'Inspire']

function PageLoader({ onRevealStart, onComplete }) {
  const loaderRef = useRef(null)
  const barRef = useRef(null)
  const countRef = useRef(null)
  const skipBtnRef = useRef(null)
  const [done, setDone] = useState(false)

  useGSAP(
    (_context, contextSafe) => {
      const mm = gsap.matchMedia()
      let skipped = false
      let tl = null

      mm.add('(prefers-reduced-motion: reduce)', () => {
        onRevealStart?.()
        setDone(true)
        onComplete?.()
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const counter = { value: 0 }
        const words = gsap.utils.toArray('.loader-word', loaderRef.current)

        gsap.set(words, { opacity: 0, y: 8 })
        if (words[0]) {
          gsap.set(words[0], { opacity: 1, y: 0 })
        }

        tl = gsap.timeline({
          onComplete: () => {
            setDone(true)
            onComplete?.()
          },
        })

        tl.from(['.loader-top', '.loader-bottom'], {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
        })
          .to(
            counter,
            {
              value: 100,
              duration: 2.35,
              ease: 'power1.inOut',
              onUpdate: () => {
                if (countRef.current) {
                  countRef.current.textContent = String(
                    Math.floor(counter.value),
                  ).padStart(3, '0')
                }
              },
            },
            0.1,
          )
          .to(
            barRef.current,
            {
              scaleX: 1,
              duration: 2.35,
              ease: 'power1.inOut',
            },
            0.1,
          )

        // Cycle center words: Design -> Create -> Inspire
        if (words[0] && words[1] && words[2]) {
          tl.to(
            words[0],
            { opacity: 0, y: -6, duration: 0.3, ease: 'power2.in' },
            1.15,
          )
            .to(
              words[1],
              { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' },
              1.4,
            )
            .to(
              words[1],
              { opacity: 0, y: -6, duration: 0.28, ease: 'power2.in' },
              1.9,
            )
            .to(
              words[2],
              { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' },
              2.12,
            )
            .to(
              words[2],
              { opacity: 0, y: -6, duration: 0.28, ease: 'power2.in' },
              2.52,
            )
        }

        // Fade out entire preloader overlay to reveal hero underneath
        tl.call(() => {
          if (!skipped) {
            onRevealStart?.()
          }
        }, null, 2.7)
          .to(
            loaderRef.current,
            {
              opacity: 0,
              duration: 0.65,
              ease: 'power2.inOut',
            },
            2.72,
          )
      })

      const skipBtn = skipBtnRef.current
      const onSkip = contextSafe(() => {
        if (skipped) return
        skipped = true
        tl?.kill()
        onRevealStart?.()
        gsap.to(loaderRef.current, {
          opacity: 0,
          duration: 0.4,
          ease: 'power2.out',
          onComplete: () => {
            setDone(true)
            onComplete?.()
          },
        })
      })

      skipBtn?.addEventListener('click', onSkip)
      return () => {
        skipBtn?.removeEventListener('click', onSkip)
      }
    },
    { scope: loaderRef },
  )

  if (done) {
    return null
  }

  return (
    <div
      ref={loaderRef}
      className="page-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      <div className="loader-top">
        <div className="loader-meta">
          <span className="loader-meta-label">PORTFOLIO</span>
          <span className="loader-meta-name">{personalInfo.fullName}</span>
        </div>

        <button
          ref={skipBtnRef}
          type="button"
          className="loader-skip-btn"
          aria-label="Skip loading animation"
        >
          SKIP <span aria-hidden="true">&#8599;</span>
        </button>
      </div>

      <div className="loader-center" aria-hidden="true">
        {LOADER_WORDS.map((word) => (
          <span key={word} className="loader-word">
            {word}
          </span>
        ))}
      </div>

      <div className="loader-bottom">
        <div className="loader-bottom-row">
          <span className="loader-status-text">
            LOADING INTERACTIVE EXPERIENCE
          </span>
          <span ref={countRef} className="loader-count">
            000
          </span>
        </div>

        <div className="loader-track">
          <div ref={barRef} className="loader-bar" />
        </div>
      </div>
    </div>
  )
}

export default PageLoader
