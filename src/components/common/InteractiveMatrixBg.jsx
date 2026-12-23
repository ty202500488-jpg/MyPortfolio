import { useEffect, useRef } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\[]():;+*#$=?'
const CELL_SIZE = 24
const SPOTLIGHT_RADIUS = 175

function InteractiveMatrixBg({ containerRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef?.current
    if (!canvas || !container) return undefined

    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let grid = []
    let rafId = null
    let frameCount = 0

    const pointer = { x: -9999, y: -9999, active: false }

    function buildGrid() {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height

      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      cols = Math.ceil(width / CELL_SIZE)
      rows = Math.ceil(height / CELL_SIZE)
      grid = Array.from({ length: cols * rows }, () => ({
        char: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        phase: Math.random() * Math.PI * 2,
      }))
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height)
      ctx.font = '500 11px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      frameCount += 1

      const isLight = document.documentElement.dataset.theme === 'light'

      for (let r = 0; r < rows; r += 1) {
        const y = r * CELL_SIZE + CELL_SIZE / 2
        const edgeY = Math.min(y / 90, (height - y) / 90, 1)

        for (let c = 0; c < cols; c += 1) {
          const x = c * CELL_SIZE + CELL_SIZE / 2
          const edgeX = Math.min(x / 90, (width - x) / 90, 1)
          const edgeFade = Math.max(0, Math.min(edgeX, edgeY))
          if (edgeFade <= 0.02) continue

          const idx = r * cols + c
          const cell = grid[idx]

          let proximity = 0
          if (pointer.active) {
            const dx = x - pointer.x
            const dy = y - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < SPOTLIGHT_RADIUS) {
              proximity = 1 - dist / SPOTLIGHT_RADIUS
              proximity = proximity * proximity
            }
          }

          if (!reducedMotion) {
            if (proximity > 0.25 && frameCount % 5 === 0 && Math.random() < 0.22) {
              cell.char = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            } else if (frameCount % 18 === 0 && Math.random() < 0.012) {
              cell.char = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            }
          }

          const twinkle = reducedMotion
            ? 0
            : Math.sin(frameCount * 0.03 + cell.phase) * 0.015

          if (proximity > 0.04) {
            const alpha = Math.min(0.9, (0.12 + proximity * 0.72) * edgeFade)
            if (proximity > 0.55) {
              ctx.fillStyle = isLight
                ? `rgba(18, 18, 18, ${alpha})`
                : `rgba(242, 242, 242, ${alpha})`
            } else {
              ctx.fillStyle = isLight
                ? `rgba(122, 14, 22, ${alpha})`
                : `rgba(214, 31, 38, ${alpha})`
            }
          } else {
            const baseAlpha = Math.max(0.015, (0.048 + twinkle) * edgeFade)
            ctx.fillStyle = isLight
              ? `rgba(18, 18, 18, ${baseAlpha})`
              : `rgba(255, 255, 255, ${baseAlpha})`
          }

          ctx.fillText(cell.char, x, y)
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    function handlePointerMove(event) {
      const rect = container.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
    }

    function handlePointerLeave() {
      pointer.active = false
    }

    buildGrid()
    drawFrame()

    const resizeObserver = new ResizeObserver(() => {
      buildGrid()
      if (reducedMotion) drawFrame()
    })
    resizeObserver.observe(container)

    container.addEventListener('pointermove', handlePointerMove)
    container.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [containerRef])

  return (
    <canvas
      ref={canvasRef}
      className="interactive-matrix-bg"
      aria-hidden="true"
    />
  )
}

export default InteractiveMatrixBg
