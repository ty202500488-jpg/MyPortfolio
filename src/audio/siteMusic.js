/**
 * Site-wide persistent music controller with beat-drop synchronization
 * and mobile (iOS Safari / Android Chrome) compatibility.
 */

const CUSTOM_TRACK_URL = '/audio/timeless.mp3'
const LOADER_START_SEC = 18.8
const BEAT_DROP_SEC = 24.0
const REVEAL_LEAD_SEC = 0.35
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
let loaderFinished = false
let loaderStartPerfMs = null
let useSynthFallback = false
let audioEl = null
let audioCtx = null
let masterGain = null
let elGainNode = null
let introFilter = null
let schedulerTimer = null
let volumeFadeRaf = null
let rateEaseRaf = null
let unlockBound = false
let visibilityBound = false
const listeners = new Set()

function notify() {
  listeners.forEach((fn) => fn(muted))
}

function getSyncedTargetSec() {
  if (loaderFinished) return BEAT_DROP_SEC
  if (loaderStartPerfMs == null) return LOADER_START_SEC
  const elapsedSec = Math.max(0, (performance.now() - loaderStartPerfMs) / 1000)
  return Math.min(BEAT_DROP_SEC, LOADER_START_SEC + elapsedSec)
}

function seekElement(el, targetOrFn) {
  const applySeek = () => {
    try {
      const targetSec = typeof targetOrFn === 'function' ? targetOrFn() : targetOrFn
      if (Math.abs(el.currentTime - targetSec) > 0.12) {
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

function rampElementGain(target, durationMs = 180) {
  if (audioCtx && elGainNode) {
    const applyRamp = () => {
      if (!audioCtx || !elGainNode) return
      const now = audioCtx.currentTime
      elGainNode.gain.cancelScheduledValues(now)
      if (muted || target <= 0) {
        elGainNode.gain.setValueAtTime(Math.max(elGainNode.gain.value, 0.0001), now)
        elGainNode.gain.linearRampToValueAtTime(0.0001, now + durationMs / 1000)
      } else {
        const startVal = Math.max(elGainNode.gain.value, 0.15)
        elGainNode.gain.setValueAtTime(startVal, now)
        elGainNode.gain.linearRampToValueAtTime(target, now + durationMs / 1000)
      }
    }
    if (audioCtx.state === 'suspended' && !muted) {
      audioCtx.resume().then(applyRamp).catch(() => {})
    } else {
      applyRamp()
    }
    return
  }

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
    introFilter.frequency.setValueAtTime(18000, audioCtx.currentTime)
    introFilter.Q.setValueAtTime(0.8, audioCtx.currentTime)

    // GainNode ensures smooth fade-in & mute even on iOS where el.volume is read-only
    elGainNode = audioCtx.createGain()
    elGainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime)

    source.connect(introFilter)
    introFilter.connect(elGainNode)
    elGainNode.connect(audioCtx.destination)

    // Keep native element volume at 1 when GainNode controls level
    el.volume = 1
  } catch {
    audioCtx = null
    introFilter = null
    elGainNode = null
  }
}

function scheduleWarmFilterSweep() {
  if (!audioCtx || !introFilter) return
  const now = audioCtx.currentTime
  introFilter.frequency.cancelScheduledValues(now)

  if (loaderFinished) {
    introFilter.frequency.setValueAtTime(18000, now)
    return
  }

  const remainingIntro = Math.max(0.4, BEAT_DROP_SEC - getSyncedTargetSec())
  introFilter.frequency.setValueAtTime(650, now)
  introFilter.frequency.exponentialRampToValueAtTime(
    18000,
    now + remainingIntro,
  )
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
  window.removeEventListener('pointerdown', handleUnlockGesture, true)
  window.removeEventListener('click', handleUnlockGesture, true)
  window.removeEventListener('touchend', handleUnlockGesture, true)
  window.removeEventListener('keydown', handleUnlockGesture, true)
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
  window.addEventListener('pointerdown', handleUnlockGesture, {
    capture: true,
    passive: true,
  })
  window.addEventListener('click', handleUnlockGesture, {
    capture: true,
    passive: true,
  })
  // iOS Safari requires touchend/click (not touchstart) to unlock Web Audio
  window.addEventListener('touchend', handleUnlockGesture, {
    capture: true,
    passive: true,
  })
  window.addEventListener('keydown', handleUnlockGesture, {
    capture: true,
  })
}

function handleVisibilityChange() {
  if (!started) return
  if (document.visibilityState === 'hidden') {
    if (audioEl && !audioEl.paused) {
      audioEl.pause()
    }
    if (audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend().catch(() => {})
    }
  } else if (document.visibilityState === 'visible' && !muted) {
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {})
    }
    if (audioEl && audioEl.paused) {
      audioEl.play().catch(() => bindAutoplayUnlock())
    }
  }
}

function bindVisibilityHandler() {
  if (visibilityBound) return
  visibilityBound = true
  document.addEventListener('visibilitychange', handleVisibilityChange)
}

function ensureAudioElement() {
  if (audioEl || useSynthFallback) return audioEl

  const el = new Audio(CUSTOM_TRACK_URL)
  el.preload = 'auto'
  el.loop = true
  el.playsInline = true
  el.setAttribute('playsinline', '')
  el.muted = muted
  el.volume = 0
  el.playbackRate = loaderFinished ? POST_INTRO_RATE : 1.0
  if ('preservesPitch' in el) {
    el.preservesPitch = true
  }

  el.addEventListener(
    'error',
    () => {
      useSynthFallback = true
      audioEl = null
      if (audioCtx) {
        audioCtx.close().catch(() => {})
        audioCtx = null
      }
      introFilter = null
      elGainNode = null
      started = false
      if (!muted) {
        startSiteMusic()
      }
    },
    { once: true },
  )

  audioEl = el
  attachWarmIntroFilter(el)
  seekElement(el, getSyncedTargetSec)
  bindVisibilityHandler()
  return el
}

export function markLoaderStart() {
  if (loaderStartPerfMs == null) {
    loaderStartPerfMs = performance.now()
  }
}

export function startSiteMusic() {
  if (useSynthFallback) {
    const running = startSynthLoop(loaderFinished)
    if (running) {
      started = true
      unbindAutoplayUnlock()
    } else {
      bindAutoplayUnlock()
    }
    return Promise.resolve(running)
  }

  const el = ensureAudioElement()
  if (!el) return Promise.resolve(false)

  // Resume AudioContext synchronously inside user-gesture stack
  if (audioCtx && audioCtx.state === 'suspended' && !muted) {
    audioCtx.resume().catch(() => {})
  }

  if (started) {
    if (!muted && el.paused) {
      el.play().catch(() => bindAutoplayUnlock())
    }
    return Promise.resolve(true)
  }

  if (muted) return Promise.resolve(false)

  seekElement(el, getSyncedTargetSec)
  el.playbackRate = loaderFinished ? POST_INTRO_RATE : 1.0

  const playPromise = el.play()
  if (playPromise && typeof playPromise.then === 'function') {
    return playPromise
      .then(() => {
        started = true
        unbindAutoplayUnlock()
        scheduleWarmFilterSweep()
        rampElementGain(TARGET_VOLUME, loaderFinished ? 120 : 200)
        return true
      })
      .catch(() => {
        bindAutoplayUnlock()
        return false
      })
  }

  started = true
  unbindAutoplayUnlock()
  scheduleWarmFilterSweep()
  rampElementGain(TARGET_VOLUME, loaderFinished ? 120 : 200)
  return Promise.resolve(true)
}

export function markLoaderComplete() {
  loaderFinished = true
  scheduleWarmFilterSweep()
  if (audioEl && started) {
    easePlaybackRate(POST_INTRO_RATE, 1400)
    if (!muted) {
      rampElementGain(TARGET_VOLUME, 220)
    }
  }
}

export function jumpToBeatDrop() {
  loaderFinished = true
  scheduleWarmFilterSweep()
  if (audioEl) {
    if (audioEl.currentTime < BEAT_DROP_SEC - 0.15) {
      seekElement(audioEl, BEAT_DROP_SEC)
    }
    if (started) {
      easePlaybackRate(POST_INTRO_RATE, 1200)
      if (!muted) {
        rampElementGain(TARGET_VOLUME, 220)
      }
    } else if (!muted) {
      startSiteMusic()
    }
  } else if (!muted && !started) {
    startSiteMusic()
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
      rampElementGain(0, 120)
    } else if (!started || audioEl.paused) {
      const targetSec = getSyncedTargetSec()
      if (!started) {
        seekElement(elOrFallback(audioEl), targetSec)
      }
      audioEl.playbackRate = loaderFinished ? POST_INTRO_RATE : 1.0
      audioEl
        .play()
        .then(() => {
          started = true
          unbindAutoplayUnlock()
          scheduleWarmFilterSweep()
          rampElementGain(TARGET_VOLUME, 350)
        })
        .catch(() => bindAutoplayUnlock())
    } else {
      rampElementGain(TARGET_VOLUME, 350)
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

function elOrFallback(el) {
  return el
}

export function toggleSiteMusicMute() {
  setSiteMusicMuted(!muted)
  return muted
}

export function getSiteMusicMuted() {
  return muted
}

export function getLoaderAudioTime() {
  if (
    useSynthFallback ||
    muted ||
    !audioEl ||
    !started ||
    audioEl.paused ||
    audioEl.readyState < 2
  ) {
    return null
  }
  const elapsed = Math.max(0, audioEl.currentTime - LOADER_START_SEC)
  const loaderSpan = BEAT_DROP_SEC - LOADER_START_SEC
  const targetSpan = Math.max(1, loaderSpan - REVEAL_LEAD_SEC)
  return (elapsed / targetSpan) * loaderSpan
}

export function subscribeSiteMusic(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function stopSiteMusic() {
  unbindAutoplayUnlock()
  if (visibilityBound) {
    visibilityBound = false
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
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
  elGainNode = null
  masterGain = null
  started = false
}

// Pre-warm audio element & metadata/seek on module load so playback starts without buffer delay
if (typeof window !== 'undefined') {
  ensureAudioElement()
}
