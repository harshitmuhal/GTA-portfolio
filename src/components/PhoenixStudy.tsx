import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, Check, Pause, Play } from 'lucide-react'
import { createPhoenix, design } from '../graphics/phoenix'
import { createPhoenixMotion, loopSeconds } from '../graphics/phoenix-motion'
import './phoenix-study.css'

const views = [
  { value: 'art', label: 'Artwork' },
  { value: 'silhouette', label: 'Silhouette' },
  { value: 'rig', label: 'Wing structure' },
] as const

export default function PhoenixStudy() {
  const [view, setView] = useState<(typeof views)[number]['value']>('art')
  const prefix = useId().replaceAll(':', '')
  const artwork = useMemo(() => createPhoenix(`phx-${prefix}`), [prefix])
  const artRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const motionRef = useRef<ReturnType<typeof createPhoenixMotion> | null>(null)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [position, setPosition] = useState(0)

  useEffect(() => {
    const svg = artRef.current!.querySelector('svg')!
    const motion = createPhoenixMotion(svg, progressRef.current)
    motionRef.current = motion
    return () => { motion.destroy(); motionRef.current = null }
  }, [artwork])

  useEffect(() => {
    function syncPlayback() {
      if (playing && !document.hidden) motionRef.current?.play()
      else motionRef.current?.pause()
    }
    syncPlayback()
    document.addEventListener('visibilitychange', syncPlayback)
    return () => document.removeEventListener('visibilitychange', syncPlayback)
  }, [playing])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const reduce = () => {
      if (preference.matches) {
        motionRef.current?.pause()
        setPosition(Math.round((motionRef.current?.seconds ?? 0) * 1000))
        setPlaying(false)
      }
    }
    preference.addEventListener('change', reduce)
    return () => preference.removeEventListener('change', reduce)
  }, [])

  useEffect(() => {
    const title = document.title
    document.title = 'Cinderwing / An original SVG phoenix by Harshit Muhal'
    return () => { document.title = title }
  }, [])

  function download() {
    const blob = new Blob([artwork], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'cinderwing-design-study.svg'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function togglePlayback() {
    if (playing) {
      motionRef.current?.pause()
      setPosition(Math.round((motionRef.current?.seconds ?? 0) * 1000))
    }
    setPlaying(!playing)
  }

  function seek(milliseconds: number) {
    motionRef.current?.pause()
    motionRef.current?.seek(milliseconds / 1000)
    setPosition(milliseconds)
    setPlaying(false)
  }

  return (
    <div className="phx-page" data-design-status={design.status}>
      <header className="phx-header">
        <a className="phx-back" href="/"><ArrowLeft size={16} /> Back to the coast</a>
        <span className="phx-series">THE ANIMATION LAB / 001</span>
        <a className="phx-author" href="https://github.com/harshitmuhal" target="_blank" rel="noopener noreferrer">HARSHIT MUHAL <ArrowUpRight size={14} /></a>
      </header>
      <main className="phx-layout">
        <section className="phx-study" aria-label="Animated SVG phoenix">
          <div ref={artRef} className="phx-art-board" data-view={view} dangerouslySetInnerHTML={{ __html: artwork }} />
          <div className="phx-art-caption"><span>THE EMBER CROWN</span><span>ORIGINAL VECTOR ART / 1080 &times; 1080</span></div>
        </section>
        <aside className="phx-direction">
          <p className="phx-eyebrow">A SINGLE LIVING ELEMENT</p>
          <h1>Cinderwing<span>.</span></h1>
          <p className="phx-lead">Forged in darkness.<br />Alive at the edges.</p>
          <p>Charred crimson plumage. An obsidian beak. Incandescent wing edges and long, ember-lit tail feathers.</p>
          <p>An anchored body. One slow wingbeat, articulated through the shoulders, elbows, and wrists. Feathers and fire follow with a little delay.</p>
          <div className="phx-palette" aria-label="Charcoal, dark crimson, copper, fire, and white-hot amber"><i /><i /><i /><i /><i /></div>
          <div className="phx-motion">
            <button className="phx-play" onClick={togglePlayback}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Pause wingbeat' : 'Play wingbeat'}</button>
            <p className="phx-frame">{playing ? `${loopSeconds.toFixed(1)} SECOND LOOP / NO AUDIO` : `${(position / 1000).toFixed(2)}s / FRAME ${Math.round(position / 1000 * design.intendedLoop.fps)}`}</p>
            <div className="phx-progress" aria-hidden="true"><span ref={progressRef} /></div>
            <label className="phx-scrubber">Seek a frame (pauses playback)
              <input aria-label="Wingbeat position" type="range" min="0" max={loopSeconds * 1000} step="1" value={position} onChange={event => seek(Number(event.target.value))} />
            </label>
          </div>
          <fieldset className="phx-views">
            <legend>Inspect the design</legend>
            {views.map(item => (
              <label key={item.value}>
                <input type="radio" name="phoenix-view" value={item.value} checked={view === item.value} onChange={() => setView(item.value)} />
                <span>{item.label}</span>{view === item.value && <Check size={14} />}
              </label>
            ))}
          </fieldset>
          <button className="phx-download" onClick={download}><ArrowDownToLine size={16} /> Download design SVG</button>
          <div className="phx-approval"><span /> ORIGINAL SVG / LIVE ANIMATION</div>
          <p className="phx-note">Drawn and animated entirely in code. Pause and scrub to inspect the wingbeat. The download is a still SVG, not a video.</p>
        </aside>
      </main>
      <footer className="phx-footer"><span>SVG ARTWORK / CODE-DRIVEN MOTION</span><span>CINDERWING &mdash; AN ORIGINAL BY HARSHIT MUHAL</span></footer>
    </div>
  )
}
