import { useEffect, useState } from 'react'
import {
  getSiteMusicMuted,
  subscribeSiteMusic,
  toggleSiteMusicMute,
} from '../../audio/siteMusic.js'

function SiteSoundToggle({ visible = true }) {
  const [isMuted, setIsMuted] = useState(() => getSiteMusicMuted())

  useEffect(() => subscribeSiteMusic(setIsMuted), [])

  if (!visible) {
    return null
  }

  return (
    <button
      type="button"
      className={`site-sound-pill ${isMuted ? 'is-muted' : ''}`}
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
  )
}

export default SiteSoundToggle
