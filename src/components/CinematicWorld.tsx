import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { Telemetry, WorldInput } from '../engine/world'
import { CityEnvironment } from '../graphics/CityEnvironment'

export function CinematicWorld({ input, onTelemetry, onReady }: {
  input: RefObject<WorldInput>
  onTelemetry: (data: Telemetry) => void
  onReady: (available: boolean) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    let disposed = false
    let world: { destroy: () => void } | null = null
    const element = canvas.current!
    const onLost = (event: Event) => {
      event.preventDefault()
      setAvailable(false)
      onReady(false)
    }
    element.addEventListener('webglcontextlost', onLost)
    import('../engine/world').then(({ createWorld }) => {
      if (disposed) return
      world = createWorld(element, input.current, onTelemetry)
      setAvailable(!!world)
      onReady(!!world)
    }).catch(() => {
      if (!disposed) onReady(false)
    })
    return () => {
      disposed = true
      element.removeEventListener('webglcontextlost', onLost)
      world?.destroy()
    }
  }, [input, onTelemetry, onReady])

  return (
    <div className={`world-stage ${available ? 'engine-ready' : ''}`} aria-hidden="true">
      <div className="svg-fallback"><CityEnvironment id="fallback-city" /></div>
      <canvas ref={canvas} className="world-canvas" data-testid="city-canvas" data-engine={available ? 'webgl' : 'svg-fallback'} />
      <div className="world-vignette" />
      <svg className="velocity-streaks" viewBox="0 0 1600 1000" preserveAspectRatio="none">
        <g fill="none" stroke="#ffe0cc" strokeWidth="1">
          <path d="M0 10 382 235M0 175 290 299M0 465 216 474M0 690 305 611M0 993 400 747M279 0 511 228M1270 0 1121 210M1600 50 1290 246M1600 302 1340 363M1600 608 1397 576M1600 935 1277 735M1256 1000 1128 810M452 1000 570 808" />
        </g>
      </svg>
      <div className="lens-flare"><i /><i /><i /></div>
    </div>
  )
}
