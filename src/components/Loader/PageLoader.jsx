import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../../animations/gsapConfig.js'
import {
  getLoaderAudioTime,
  getSiteMusicMuted,
  jumpToBeatDrop,
  markLoaderComplete,
  markLoaderStart,
  startSiteMusic,
  subscribeSiteMusic,
  toggleSiteMusicMute,
} from '../../audio/siteMusic.js'

const PARTICLES = [
  { id: 1, x: 8, y: 18, size: 2, delay: 0.1, driftY: -22, driftX: 8 },
  { id: 2, x: 14, y: 74, size: 2.5, delay: 0.4, driftY: -28, driftX: -6 },
  { id: 3, x: 21, y: 38, size: 1.5, delay: 0.2, driftY: -18, driftX: 5 },
  { id: 4, x: 27, y: 82, size: 2, delay: 0.7, driftY: -25, driftX: -9 },
  { id: 5, x: 33, y: 22, size: 3, delay: 0.3, driftY: -30, driftX: 7 },
  { id: 6, x: 39, y: 66, size: 1.5, delay: 0.8, driftY: -20, driftX: -4 },
  { id: 7, x: 45, y: 15, size: 2, delay: 0.5, driftY: -24, driftX: 6 },
  { id: 8, x: 52, y: 79, size: 2.5, delay: 0.15, driftY: -26, driftX: -8 },
  { id: 9, x: 58, y: 28, size: 1.5, delay: 0.6, driftY: -19, driftX: 9 },
  { id: 10, x: 64, y: 71, size: 2, delay: 0.35, driftY: -29, driftX: -5 },
  { id: 11, x: 71, y: 19, size: 2.5, delay: 0.25, driftY: -22, driftX: 7 },
  { id: 12, x: 77, y: 63, size: 1.5, delay: 0.75, driftY: -24, driftX: -7 },
  { id: 13, x: 83, y: 34, size: 3, delay: 0.45, driftY: -32, driftX: 6 },
  { id: 14, x: 89, y: 78, size: 2, delay: 0.2, driftY: -21, driftX: -6 },
  { id: 15, x: 93, y: 24, size: 1.5, delay: 0.65, driftY: -27, driftX: 4 },
  { id: 16, x: 18, y: 55, size: 2, delay: 0.55, driftY: -23, driftX: 8 },
  { id: 17, x: 48, y: 88, size: 2, delay: 0.3, driftY: -26, driftX: -5 },
  { id: 18, x: 68, y: 45, size: 1.5, delay: 0.85, driftY: -18, driftX: 6 },
  { id: 19, x: 86, y: 52, size: 2.5, delay: 0.1, driftY: -28, driftX: -8 },
  { id: 20, x: 11, y: 41, size: 1.5, delay: 0.5, driftY: -20, driftX: 5 },
]

function renderChars(text, className) {
  return text.split('').map((char, index) => (
    <span
      key={`${className}-${index}`}
      className={className}
      aria-hidden="true"
    >
      {char === ' ' ? '\u00A0' : char}
    </span>
  ))
}

function PageLoader({ onRevealStart, onComplete }) {
  const loaderRef = useRef(null)
  const skipBtnRef = useRef(null)
  const [done, setDone] = useState(false)
  const [isMuted, setIsMuted] = useState(() => getSiteMusicMuted())

  useEffect(() => {
    const unsubscribe = subscribeSiteMusic(setIsMuted)
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (!prefersReducedMotion) {
      markLoaderStart()
      startSiteMusic()
    }
    return unsubscribe
  }, [])

  const handleToggleMute = () => {
    toggleSiteMusicMute()
  }

  useGSAP(
    (_context, contextSafe) => {
      const mm = gsap.matchMedia()
      let skipped = false
      let tl = null
      let syncTicker = null
      let revealTriggered = false

      mm.add('(prefers-reduced-motion: reduce)', () => {
        onRevealStart?.()
        setDone(true)
        onComplete?.()
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        markLoaderStart()
        const root = loaderRef.current
        const beyondChars = gsap.utils.toArray('.loader-beyond-char', root)
        const expectationsChars = gsap.utils.toArray(
          '.loader-expectations-char',
          root,
        )
        const limitationsChars = gsap.utils.toArray(
          '.loader-limitations-char',
          root,
        )
        const particles = gsap.utils.toArray('.loader-particle', root)

        gsap.set(beyondChars, {
          opacity: 0,
          filter: 'blur(10px)',
          scale: 0.94,
          y: 10,
        })
        gsap.set(expectationsChars, {
          opacity: 0,
          filter: 'blur(10px)',
          y: 6,
        })
        gsap.set(limitationsChars, {
          opacity: 0,
          filter: 'blur(14px)',
          y: 16,
          scale: 1.1,
          color: '#ff2e38',
        })
        gsap.set('.loader-ambient-glow', { opacity: 0, scale: 0.85 })
        gsap.set('.loader-beyond-shine', {
          opacity: 0,
          backgroundPosition: '140% 0%',
        })
        gsap.set(particles, { opacity: 0 })

        tl = gsap.timeline({
          onComplete: () => {
            setDone(true)
            onComplete?.()
          },
        })

        // Subtle top controls entrance
        tl.from(['.loader-sound-btn', '.loader-skip-btn'], {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.out',
        })

        // Phase 1 (0:18.8 -> 0:20.0): BEYOND reveals with warm ambient glow & particles
        tl.to(
          '.loader-ambient-glow',
          {
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: 'power2.out',
          },
          0.1,
        )
          .to(
            beyondChars,
            {
              opacity: 1,
              filter: 'blur(0px)',
              scale: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.055,
              ease: 'power3.out',
            },
            0.05,
          )
          .to(
            particles,
            {
              opacity: (i) => (i % 3 === 0 ? 0.75 : 0.45),
              y: (i) => PARTICLES[i]?.driftY ?? -22,
              x: (i) => PARTICLES[i]?.driftX ?? 6,
              duration: 4.2,
              stagger: 0.035,
              ease: 'sine.out',
            },
            0.2,
          )

        // Phase 2 (0:19.8 -> 0:21.2): EXPECTATIONS. -> snaps to LIMITATIONS. on the vocal swell
        tl.to(
          expectationsChars,
          {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            duration: 0.5,
            stagger: 0.025,
            ease: 'power2.out',
          },
          1.0,
        )
          .to(
            expectationsChars,
            {
              opacity: 0,
              filter: 'blur(12px)',
              y: -14,
              scale: 0.9,
              duration: 0.34,
              stagger: 0.015,
              ease: 'power3.in',
            },
            2.1,
          )
          .to(
            limitationsChars,
            {
              opacity: 1,
              filter: 'blur(0px)',
              y: 0,
              scale: 1,
              duration: 0.42,
              stagger: { each: 0.02, from: 'center' },
              ease: 'back.out(1.4)',
            },
            2.38,
          )
          .to(
            limitationsChars,
            {
              color: '#f2f2f2',
              duration: 0.55,
              stagger: { each: 0.015, from: 'center' },
              ease: 'power2.out',
            },
            2.75,
          )
          .to(
            '.loader-beyond-shine',
            {
              opacity: 0.75,
              duration: 0.45,
              ease: 'power1.out',
            },
            0.95,
          )
          .to(
            '.loader-beyond-shine',
            {
              backgroundPosition: '-40% 0%',
              duration: 3.4,
              ease: 'sine.inOut',
            },
            0.95,
          )
          .to(
            '.loader-beyond-shine',
            {
              opacity: 0,
              duration: 0.4,
              ease: 'power1.in',
            },
            4.4,
          )

        // Phase 3 (0:24.0): Exact beat drop -> blur/fade out to reveal Hero
        tl.call(
          () => {
            if (!skipped) {
              revealTriggered = true
              markLoaderComplete()
              onRevealStart?.()
            }
          },
          null,
          5.2,
        )
          .to(
            '.loader-final-stage',
            {
              scale: 1.04,
              filter: 'blur(12px)',
              opacity: 0,
              duration: 0.65,
              ease: 'power2.inOut',
            },
            5.2,
          )
          .to(
            root,
            {
              opacity: 0,
              duration: 0.6,
              ease: 'power2.inOut',
            },
            5.38,
          )

        syncTicker = () => {
          if (skipped || revealTriggered || !tl) return
          const audioTime = getLoaderAudioTime()
          if (audioTime == null) {
            if (tl.paused()) tl.play()
            return
          }
          if (audioTime >= 5.2) {
            revealTriggered = true
            tl.play(5.2)
            return
          }
          if (!tl.paused()) tl.pause()
          tl.time(audioTime, false)
        }
        gsap.ticker.add(syncTicker)
      })

      const skipBtn = skipBtnRef.current
      const onSkip = contextSafe(() => {
        if (skipped) return
        skipped = true
        tl?.kill()
        jumpToBeatDrop()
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
        if (syncTicker) {
          gsap.ticker.remove(syncTicker)
        }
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
      <div className="loader-ambient-glow" aria-hidden="true" />

      <div className="loader-particles" aria-hidden="true">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            className="loader-particle"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
          />
        ))}
      </div>

      <div className="loader-top">
        <button
          type="button"
          className={`loader-sound-btn ${isMuted ? 'is-muted' : ''}`}
          onClick={handleToggleMute}
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Unmute loading music' : 'Mute loading music'}
        >
          <span className="loader-sound-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {isMuted ? 'MUTED' : 'SOUND'}
        </button>

        <button
          ref={skipBtnRef}
          type="button"
          className="loader-skip-btn"
          aria-label="Skip loading animation"
        >
          SKIP <span aria-hidden="true">&#8599;</span>
        </button>
      </div>

      <div className="loader-stage" aria-hidden="true">
        <div className="loader-final-stage">
          <div className="loader-final-lockup">
            <span className="loader-beyond-display">
              {renderChars('BEYOND', 'loader-beyond-char')}
            </span>
            <span className="loader-beyond-shine" aria-hidden="true">
              BEYOND
            </span>
          </div>

          <div className="loader-eyebrow">
            <p className="loader-eyebrow-text">
              <span className="loader-eyebrow-swap">
                <span className="loader-eyebrow-layer">
                  {renderChars('EXPECTATIONS.', 'loader-expectations-char')}
                </span>
                <span className="loader-eyebrow-layer">
                  {renderChars('LIMITATIONS.', 'loader-limitations-char')}
                </span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PageLoader
