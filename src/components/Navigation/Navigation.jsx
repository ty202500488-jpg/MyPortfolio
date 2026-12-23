import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  getSiteMusicMuted,
  subscribeSiteMusic,
  toggleSiteMusicMute,
} from '../../audio/siteMusic.js'
import { NAVIGATION_ITEMS } from '../../data/navigation.js'

function SunIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

function Navigation({ theme = 'dark', onThemeChange, onOpenContact }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isMuted, setIsMuted] = useState(() => getSiteMusicMuted())
  const themeBtnRef = useRef(null)

  useEffect(() => subscribeSiteMusic(setIsMuted), [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (
      !document.startViewTransition ||
      prefersReducedMotion ||
      !themeBtnRef.current
    ) {
      onThemeChange?.(nextTheme)
      return
    }

    const rect = themeBtnRef.current.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )

    const transition = document.startViewTransition(() => {
      document.documentElement.setAttribute('data-theme', nextTheme)
      flushSync(() => {
        onThemeChange?.(nextTheme)
      })
    })

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 620,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
  }

  const handleLinkClick = () => {
    setMenuOpen(false)
  }

  const handleContactClick = () => {
    setMenuOpen(false)
    onOpenContact?.()
  }

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Primary navigation">
        <button
          type="button"
          className={`nav-burger-btn ${menuOpen ? 'is-open' : ''}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>

        <ul className="nav-links">
          {NAVIGATION_ITEMS.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.label}</a>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button
            type="button"
            className={`nav-sound-btn ${isMuted ? 'is-muted' : ''}`}
            onClick={toggleSiteMusicMute}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
          >
            <span className="loader-sound-bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>{isMuted ? 'MUTED' : 'SOUND'}</span>
          </button>

          <button
            ref={themeBtnRef}
            type="button"
            className="nav-theme-btn"
            onClick={handleToggleTheme}
            aria-pressed={theme === 'light'}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
          >
            {theme === 'light' ? <SunIcon /> : <MoonIcon />}
            <span>{theme === 'light' ? 'LIGHT' : 'DARK'}</span>
          </button>

          <button
            type="button"
            className="nav-cta-btn"
            onClick={handleContactClick}
          >
            Get in Touch{' '}
            <span className="nav-cta-arrow" aria-hidden="true">
              &rarr;
            </span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-nav-drawer"
        className={`nav-mobile-drawer ${menuOpen ? 'is-open' : ''}`}
        hidden={!menuOpen}
      >
        <ul className="nav-mobile-links">
          {NAVIGATION_ITEMS.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} onClick={handleLinkClick}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}

export default Navigation
