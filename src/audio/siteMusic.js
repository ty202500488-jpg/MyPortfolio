/**
 * Site-wide persistent music controller with beat-drop synchronization.
 *
 * For `timeless.mp3`:
 * - Starts at 0:20.8 with a warm volume fade-in + low-pass filter sweep.
 * - Hits 0:24.0 (beat drop) as the Hero section reveals.
 * - Smoothly eases playbackRate to 0.92x (preserving pitch) after the intro
 *   for a laid-back, slowed-down portfolio groove.
 */

const CUSTOM_TRACK_URL = '/audio/timeless.mp3'
const LOADER_START_SEC = 20.8
const BEAT_DROP_SEC = 24.0
const TARGET_VOLUME = 0.6
const POST_INTRO_RATE = 0.92

// Dark minor chord progression (Fm9 -> Dbmaj7 -> Bbm7 -> C7sus4)
const CHORDS = [
  [174.61, 207.65, 261.63, 311.13, 392.0],
  [138.59, 174.61, 207.65, 261.63],
  [116.54, 138.59, 174.61, 207.65],
  [130.81, 174.61, 196.0, 233.08],
]
const BASS_ROOTS = [43.65, 34.65, 58.27, 48.99]

let muted = false
let started = false
let starting = false
let loaderFinished = false
let customTrackChecked = false
let customTrackAvailable = false
let audioEl = null
let audioCtx = null
let masterGain = null
let introFilter = null
let schedulerTimer = null
let volumeFadeRaf = null
let rateEaseRaf = null
let unlockBound = false
const listeners = new Set()

function notify() {
  listeners.forEach((fn) => fn(muted))
}

async function checkCustomTrack() {
  if (customTrackChecked) return customTrackAvailable
  customTrackChecked = true
  try {
    const res = await fetch(CUSTOM_TRACK_URL, { method: 'HEAD' })
    const type = res.headers.get('content-type') || ''
    customTrackAvailable = res.ok && type.startsWith('audio/')
  } catch {
    customTrackAvailable = false
  }
  return customTrackAvailable
}

function setInitialSeek(el, targetSec) {
  const applySeek = () => {
    try {
      if (Math.abs(el.currentTime - targetSec) > 0.25) {
        el.currentTime = targetSec
      }
    } catch {
      // Ignore if media is not seekable yet
    }
  }

  if (el.readyState >= 1) {
    applySeek()
  } else {
    el.addEventListener('loadedmetadata', applySeek, { once: true })
  }
}

function rampAudioElVolume(target, durationMs = 1100) {
  if (!audioEl) return
  if (volumeFadeRaf) {
    window.cancelAnimationFrame(volumeFadeRaf)
    volumeFadeRaf = null
  }

  const startVol = audioEl.volume
  const startTime = performance.now()

  const tick = (now) => {
    if (!audioEl) return
    const t = Math.min(1, (now - startTime) / durationMs)
    const eased = 1 - (1 - t) * (1 - t)
    audioEl.volume = muted ? 0 : startVol + (target - startVol) * eased
    if (t < 1 && !muted) {
      volumeFadeRaf = window.requestAnimationFrame(tick)
    } else {
      volumeFadeRaf = null
    }
  }

  volumeFadeRaf = window.requestAnimationFrame(tick)
}

function easePlaybackRate(targetRate, durationMs = 1200) {
  if (!audioEl) return
  if (rateEaseRaf) {
    window.cancelAnimationFrame(rateEaseRaf)
    rateEaseRaf = null
  }

  if ('preservesPitch' in audioEl) {
    audioEl.preservesPitch = true
  }

  const startRate = audioEl.playbackRate
  const startTime = performance.now()

  const tick = (now) => {
    if (!audioEl) return
    const t = Math.min(1, (now - startTime) / durationMs)
    const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
    audioEl.playbackRate = startRate + (targetRate - startRate) * eased
    if (t < 1) {
      rateEaseRaf = window.requestAnimationFrame(tick)
    } else {
      rateEaseRaf = null
    }
  }

  rateEaseRaf = window.requestAnimationFrame(tick)
}

function attachWarmIntroFilter(el) {
  if (audioCtx) return
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return

  try {
    audioCtx = new AudioContextClass()
    const source = audioCtx.createMediaElementSource(el)
    introFilter = audioCtx.createBiquadFilter()
    introFilter.type = 'lowpass'

    const now = audioCtx.currentTime
    introFilter.frequency.setValueAtTime(650, now)
    introFilter.frequency.exponentialRampToValueAtTime(18000, now + 2.2)
    introFilter.Q.setValueAtTime(0.8, now)

    source.connect(introFilter)
    introFilter.connect(audioCtx.destination)
  } catch {
    audioCtx = null
    introFilter = null
  }
}

function triggerPadChord(ctx, dest, freqs, startTime, duration) {
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(340, startTime)
  filter.frequency.exponentialRampToValueAtTime(1450, startTime + duration * 0.45)
  filter.frequency.exponentialRampToValueAtTime(420, startTime + duration)
  filter.Q.setValueAtTime(1.8, startTime)

  const chordGain = ctx.createGain()
  chordGain.gain.setValueAtTime(0.0001, startTime)
  chordGain.gain.linearRampToValueAtTime(0.11, startTime + 0.28)
  chordGain.gain.setValueAtTime(0.1, startTime + duration - 0.35)
  chordGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

  filter.connect(chordGain)
  chordGain.connect(dest)

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle'
    osc.frequency.setValueAtTime(freq, startTime)
    osc.detune.setValueAtTime(idx % 2 === 0 ? -7 : 7, startTime)
    osc.connect(filter)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.05)
  })
}

function triggerSub808(ctx, dest, freq, startTime, duration) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq * 1.35, startTime)
  osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.06)

  gain.gain.setValueAtTime(0.0001, startTime)
  gain.gain.linearRampToValueAtTime(0.32, startTime + 0.025)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

  osc.connect(gain)
  gain.connect(dest)
  osc.start(startTime)
  osc.stop(startTime + duration + 0.04)
}

function triggerSoftHat(ctx, dest, noiseBuffer, startTime, accent = false) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer

  const hp = ctx.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.setValueAtTime(6500, startTime)

  const gain = ctx.createGain()
  const peak = accent ? 0.055 : 0.028
  gain.gain.setValueAtTime(0.0001, startTime)
  gain.gain.linearRampToValueAtTime(peak, startTime + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055)

  src.connect(hp)
  hp.connect(gain)
  gain.connect(dest)
  src.start(startTime)
  src.stop(startTime + 0.06)
}

function startSynthLoop(skipIntro = false) {
  if (audioCtx) {
    if (audioCtx.state === 'suspended' && !muted) {
      audioCtx.resume().catch(() => {})
    }
    return audioCtx.state === 'running'
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return false

  audioCtx = new AudioContextClass()
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }

  const now = audioCtx.currentTime
  masterGain = audioCtx.createGain()
  masterGain.gain.setValueAtTime(0.0001, now)
  masterGain.gain.exponentialRampToValueAtTime(muted ? 0.0001 : 0.52, now + 0.9)
  masterGain.connect(audioCtx.destination)

  const bufferSize = Math.floor(audioCtx.sampleRate * 0.08)
  const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = Math.random() * 2 - 1
  }

  const introDuration = skipIntro ? 0.05 : 3.2
  if (!skipIntro) {
    triggerPadChord(audioCtx, masterGain, CHORDS[0], now + 0.04, introDuration)
  }

  const stepSec = 0.272
  const barSteps = 8
  let nextStepTime = now + introDuration
  let stepIndex = 0

  const schedule = () => {
    if (!audioCtx || audioCtx.state === 'closed') return
    while (nextStepTime < audioCtx.currentTime + 0.25) {
      const bar = Math.floor(stepIndex / barSteps) % CHORDS.length
      const stepInBar = stepIndex % barSteps

      if (stepInBar === 0) {
        triggerPadChord(
          audioCtx,
          masterGain,
          CHORDS[bar],
          nextStepTime,
          barSteps * stepSec,
        )
      }

      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
        const subLen = stepInBar === 0 ? 0.65 : 0.42
        triggerSub808(
          audioCtx,
          masterGain,
          BASS_ROOTS[bar],
          nextStepTime,
          subLen,
        )
      }

      triggerSoftHat(
        audioCtx,
        masterGain,
        noiseBuffer,
        nextStepTime,
        stepInBar % 2 === 0,
      )

      nextStepTime += stepSec
      stepIndex += 1
    }
  }

  schedule()
  schedulerTimer = window.setInterval(schedule, 80)
  return audioCtx.state === 'running'
}

function unbindAutoplayUnlock() {
  if (!unlockBound) return
  unlockBound = false
  window.removeEventListener('pointerdown', handleUnlockGesture)
  window.removeEventListener('keydown', handleUnlockGesture)
  window.removeEventListener('touchstart', handleUnlockGesture)
}

function handleUnlockGesture() {
  unbindAutoplayUnlock()
  if (!muted) {
    startSiteMusic()
  }
}

function bindAutoplayUnlock() {
  if (unlockBound) return
  unlockBound = true
  window.addEventListener('pointerdown', handleUnlockGesture, { once: true })
  window.addEventListener('keydown', handleUnlockGesture, { once: true })
  window.addEventListener('touchstart', handleUnlockGesture, { once: true })
}

export async function startSiteMusic() {
  if (starting) return started

  // Resume existing AudioContext if it was suspended on reload
  if (audioCtx && audioCtx.state === 'suspended' && !muted) {
    try {
      await audioCtx.resume()
    } catch {
      // Will retry on gesture
    }
  }

  // If audioEl already exists (e.g. autoplay was blocked on reload), reuse it cleanly
  if (audioEl) {
    if (!started && !muted) {
      const targetSec = loaderFinished ? BEAT_DROP_SEC : LOADER_START_SEC
      setInitialSeek(audioEl, targetSec)
      audioEl.playbackRate = loaderFinished ? POST_INTRO_RATE : 1.0
      try {
        await audioEl.play()
        started = true
        unbindAutoplayUnlock()
        rampAudioElVolume(TARGET_VOLUME, loaderFinished ? 650 : 1200)
        return true
      } catch {
        bindAutoplayUnlock()
        return false
      }
    }
    return started
  }

  if (started) return true

  starting = true
  try {
    const customAvailable = await checkCustomTrack()
    if (customAvailable && !audioEl) {
      audioEl = new Audio(CUSTOM_TRACK_URL)
      audioEl.preload = 'auto'
      audioEl.loop = true
      audioEl.muted = muted
      audioEl.volume = 0
      audioEl.playbackRate = loaderFinished ? POST_INTRO_RATE : 1.0
      if ('preservesPitch' in audioEl) {
        audioEl.preservesPitch = true
      }

      const targetSec = loaderFinished ? BEAT_DROP_SEC : LOADER_START_SEC
      setInitialSeek(audioEl, targetSec)
      attachWarmIntroFilter(audioEl)

      if (audioCtx && audioCtx.state === 'suspended' && !muted) {
        try {
          await audioCtx.resume()
        } catch {
          // Will resume on gesture
        }
      }

      try {
        await audioEl.play()
        started = true
        unbindAutoplayUnlock()
        if (!muted) {
          rampAudioElVolume(TARGET_VOLUME, loaderFinished ? 650 : 1200)
        }
        return true
      } catch {
        bindAutoplayUnlock()
        return false
      }
    }

    const running = startSynthLoop(loaderFinished)
    if (running) {
      started = true
      unbindAutoplayUnlock()
    } else {
      bindAutoplayUnlock()
    }
    return running
  } finally {
    starting = false
  }
}

export function markLoaderComplete() {
  loaderFinished = true
  if (audioEl && started) {
    easePlaybackRate(POST_INTRO_RATE, 1400)
  }
}

export function jumpToBeatDrop() {
  loaderFinished = true
  if (audioEl) {
    if (audioEl.currentTime < BEAT_DROP_SEC) {
      setInitialSeek(audioEl, BEAT_DROP_SEC)
    }
    if (started) {
      easePlaybackRate(POST_INTRO_RATE, 1200)
    }
  }
}

export function setSiteMusicMuted(nextMuted) {
  muted = Boolean(nextMuted)

  if (audioCtx && audioCtx.state === 'suspended' && !muted) {
    audioCtx.resume().catch(() => {})
  }

  if (audioEl) {
    audioEl.muted = muted
    if (muted) {
      audioEl.volume = 0
    } else {
      if (audioEl.paused) {
        const targetSec = loaderFinished ? BEAT_DROP_SEC : LOADER_START_SEC
        if (!started) {
          setInitialSeek(audioEl, targetSec)
        }
        audioEl
          .play()
          .then(() => {
            started = true
            unbindAutoplayUnlock()
            rampAudioElVolume(TARGET_VOLUME, 350)
          })
          .catch(() => {})
      } else {
        rampAudioElVolume(TARGET_VOLUME, 350)
      }
    }
  }

  if (audioCtx && masterGain) {
    const now = audioCtx.currentTime
    masterGain.gain.cancelScheduledValues(now)
    masterGain.gain.setValueAtTime(
      Math.max(masterGain.gain.value, 0.0001),
      now,
    )
    masterGain.gain.exponentialRampToValueAtTime(
      muted ? 0.0001 : 0.52,
      now + 0.14,
    )
  }

  if (!muted && !started) {
    startSiteMusic()
  }

  notify()
}

export function toggleSiteMusicMute() {
  setSiteMusicMuted(!muted)
  return muted
}

export function getSiteMusicMuted() {
  return muted
}

export function subscribeSiteMusic(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function stopSiteMusic() {
  unbindAutoplayUnlock()
  if (volumeFadeRaf) {
    window.cancelAnimationFrame(volumeFadeRaf)
    volumeFadeRaf = null
  }
  if (rateEaseRaf) {
    window.cancelAnimationFrame(rateEaseRaf)
    rateEaseRaf = null
  }
  if (schedulerTimer) {
    window.clearInterval(schedulerTimer)
    schedulerTimer = null
  }
  if (audioEl) {
    audioEl.pause()
    audioEl.src = ''
    audioEl = null
  }
  if (audioCtx) {
    audioCtx.close().catch(() => {})
    audioCtx = null
  }
  introFilter = null
  masterGain = null
  started = false
}
