import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Crosshair, Github, Play, X } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { NavigationHUD } from './components/NavigationHUD'
import { CinematicWorld } from './components/CinematicWorld'
import { HelicopterDelivery } from './components/HelicopterDelivery'
import { SkillsArsenal } from './components/SkillsArsenal'
import { portfolio } from './data/portfolio'
import type { Telemetry, WorldInput } from './engine/world'

gsap.registerPlugin(ScrollTrigger)
const districtNames = ['AFTERHOURS COAST', 'THE SYSTEMS DISTRICT', 'THE ENGINEER’S QUARTER', 'DOWNTOWN / LOADOUT']

function App() {
  const root = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()
  const [quiet, setQuiet] = useState<boolean | null>(null)
  const [active, setActive] = useState(0)
  const [engineReady, setEngineReady] = useState(false)
  const [worldReady, setWorldReady] = useState(false)
  const [touring, setTouring] = useState(false)
  const [driving, setDriving] = useState(false)
  const [replay, setReplay] = useState(0)
  const reduceMotion = quiet ?? !!prefersReduced
  const input = useRef<WorldInput>({ progress: 0, reduced: false, driving: false, throttle: 0, steer: 0, pointer: [0, 0], replay: 0 })
  const tour = useRef<gsap.core.Timeline | null>(null)
  const navigationTween = useRef<gsap.core.Tween | null>(null)
  const speed = useRef<HTMLElement>(null)
  const speedBar = useRef<HTMLDivElement>(null)
  const mapMarker = useRef<SVGGElement>(null)
  const telemetryTime = useRef<HTMLElement>(null)

  const onTelemetry = useCallback((data: Telemetry) => {
    if (speed.current) speed.current.textContent = Math.round(data.speed).toString().padStart(3, '0')
    if (speedBar.current) speedBar.current.style.transform = `scaleX(${Math.min(1, data.speed / 230)})`
    if (mapMarker.current) mapMarker.current.setAttribute('transform', `translate(${72 + data.x * .065} ${112 + data.z * .095})`)
    if (telemetryTime.current) telemetryTime.current.textContent = `${Math.abs(data.z).toFixed(0).padStart(3, '0')} / SECTOR ${data.z < -400 ? '03' : data.z < -100 ? '02' : '01'}`
    root.current?.style.setProperty('--velocity', String(data.velocity))
  }, [])
  const onReady = useCallback((available: boolean) => {
    setEngineReady(available)
    setWorldReady(true)
  }, [])

  const stopTour = useCallback(() => {
    tour.current?.kill()
    tour.current = null
    setTouring(false)
  }, [])

  useEffect(() => {
    input.current.reduced = reduceMotion
    input.current.driving = driving
    input.current.replay = replay
  }, [reduceMotion, driving, replay])

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      input.current.progress = max > 0 ? window.scrollY / max : 0
      const marker = window.scrollY + window.innerHeight * .4
      const sections = [...document.querySelectorAll<HTMLElement>('main > .scene')]
      const index = sections.findIndex(section => section.offsetTop <= marker && section.offsetTop + section.offsetHeight > marker)
      if (index >= 0) setActive(index)
    }
    const pointer = (event: PointerEvent) => {
      input.current.pointer = [event.clientX / window.innerWidth - .5, event.clientY / window.innerHeight - .5]
    }
    const touch = (event: TouchEvent) => {
      if (!(event.target as Element).closest('.director-controls, .primary-cta')) stopTour()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    window.addEventListener('pointermove', pointer, { passive: true })
    window.addEventListener('wheel', stopTour, { passive: true })
    window.addEventListener('touchstart', touch, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('pointermove', pointer)
      window.removeEventListener('wheel', stopTour)
      window.removeEventListener('touchstart', touch)
      tour.current?.kill()
      navigationTween.current?.kill()
    }
  }, [stopTour])

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.to('.scroll-progress > div', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true } })
      if (reduceMotion) return
      gsap.utils.toArray<HTMLElement>('.scene-run').forEach(section => {
        const panel = section.querySelector<HTMLElement>('.panel-content')
        if (!panel) return
        const isFinale = section.id === 'contact'
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: section, start: 'top 75%', end: isFinale ? 'bottom bottom' : 'bottom 20%', scrub: .3 },
        })
        timeline.fromTo(panel, { opacity: 0, y: 80, x: 60, rotateY: -9, scale: .93 },
          { opacity: 1, y: 0, x: 0, rotateY: 0, scale: 1, duration: .22, ease: 'power2.out' })
          .to({}, { duration: isFinale ? .78 : .49 })
        if (!isFinale) timeline.to(panel, { opacity: 0, x: -180, y: -45, rotateY: 13, scale: 1.08, duration: .29, ease: 'power2.in' })
      })
    }, root)
    return () => context.revert()
  }, [reduceMotion])

  const navigate = useCallback((id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    stopTour()
    navigationTween.current?.kill()
    setDriving(false)
    const y = id === 'arrival' ? 0 : target.getBoundingClientRect().top + window.scrollY + (id === 'contact' ? 0 : window.innerHeight * .1)
    const position = { y: window.scrollY }
    history.pushState(null, '', `#${id}`)
    if (reduceMotion) window.scrollTo(0, y)
    else navigationTween.current = gsap.to(position, { y, duration: 1.65, ease: 'power2.inOut', onUpdate: () => window.scrollTo(0, position.y) })
  }, [reduceMotion, stopTour])

  useEffect(() => {
    const element = root.current!
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey) return
      const id = anchor.getAttribute('href')!.slice(1)
      if (id === 'main') return
      event.preventDefault()
      navigate(id)
    }
    element.addEventListener('click', onClick)
    return () => element.removeEventListener('click', onClick)
  }, [navigate])

  useEffect(() => {
    if (!driving) return
    const controls = input.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const keys = new Set<string>()
    const sync = () => {
      controls.throttle = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'))
      controls.steer = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'))
    }
    const down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setDriving(false); return }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(event.key.toLowerCase())) {
        event.preventDefault()
        keys.add(event.key.toLowerCase())
        sync()
      }
    }
    const up = (event: KeyboardEvent) => { keys.delete(event.key.toLowerCase()); sync() }
    const blur = () => { keys.clear(); sync() }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      document.body.style.overflow = previousOverflow
      controls.throttle = 0
      controls.steer = 0
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [driving])

  function toggleDrive() {
    stopTour()
    navigationTween.current?.kill()
    if (!driving) setQuiet(false)
    setDriving(!driving)
  }

  function playTour() {
    if (touring) { stopTour(); return }
    setDriving(false)
    setQuiet(false)
    navigationTween.current?.kill()
    const position = { y: window.scrollY }
    const timeline = gsap.timeline({ onComplete: () => { setTouring(false); tour.current = null } })
    const travel = (id: string, duration: number, hold: number) => {
      const target = document.getElementById(id)!
      const destination = id === 'arrival' ? 0 : target.getBoundingClientRect().top + window.scrollY + (id === 'contact' ? 0 : window.innerHeight * .1)
      timeline.to(position, { y: destination, duration, ease: 'power2.inOut', onUpdate: () => window.scrollTo(0, position.y) }).to({}, { duration: hold })
    }
    travel('arrival', .8, 1)
    travel('world', 2.2, 5)
    travel('profile', 1.8, 6)
    travel('arsenal', 2.1, 7)
    travel('contact', 2.8, 2)
    tour.current = timeline
    setTouring(true)
  }

  function replayIntro() {
    stopTour()
    navigationTween.current?.kill()
    setDriving(false)
    window.scrollTo(0, 0)
    setActive(0)
    input.current.progress = 0
    history.replaceState(null, '', '#arrival')
    setReplay(value => value + 1)
  }

  return (
    <div ref={root} data-scene={active} className={`portfolio ${reduceMotion ? 'reduced-motion' : ''} ${driving ? 'is-driving' : ''} ${touring ? 'is-touring' : ''}`}>
      <CinematicWorld input={input} onReady={onReady} onTelemetry={onTelemetry} />
      <NavigationHUD active={active} quiet={reduceMotion} touring={touring} driving={driving} engineReady={engineReady}
        onToggleMotion={() => { stopTour(); setDriving(false); setQuiet(!reduceMotion) }}
        onTour={playTour} onDrive={toggleDrive} onReplay={replayIntro} />
      <div className="opening-shutter" key={replay} aria-hidden="true"><span>AFTERHOURS COAST<small>AN ORIGINAL HARSHIT MUHAL EXPERIENCE</small></span></div>
      <main id="main">
        <section id="arrival" className="hero scene scene-run" aria-labelledby="hero-title">
          <div className="scene-panel">
            <div className="panel-content hero-content">
              <div className="chapter-kicker"><span>01</span> WELCOME TO AFTERHOURS <i /> OPEN WORLD PORTFOLIO</div>
              <p className="hero-overline">A SOFTWARE ENGINEER. A DIFFERENT WORLD.</p>
              <HelicopterDelivery ready={worldReady} reduced={reduceMotion} interrupted={driving || touring || active !== 0} replay={replay} />
              <div className="hero-role"><span className="role-line" /><p>Software Engineer 2 <strong>@ Microsoft</strong><small>Intelligent systems. Real-world impact.</small></p></div>
              <div className="hero-actions"><button className="primary-cta" onClick={playTour}><Play size={14} fill="currentColor" />START THE RUN <ArrowUpRight size={17} /></button><a href="#world" className="secondary-cta">OR SCROLL TO EXPLORE <ArrowDown size={14} /></a></div>
            </div>
            <div className="hero-world-label" aria-hidden="true"><span>THE COAST / 19:42</span><strong>THE CITY NEVER STOPS.<br />NEITHER DOES CURIOSITY.</strong></div>
          </div>
        </section>
        <section id="world" className="world scene scene-run" aria-labelledby="world-title">
          <div className="scene-panel">
            <div className="panel-content impact-content">
              <div className="chapter-kicker"><span>02</span> MISSION BRIEF <i /> THE SYSTEMS DISTRICT</div>
              <h2 id="world-title">MAKE IT<br /><em>MATTER.</em></h2>
              <p className="scene-description">Not simulated stats. Actual engineering.<br />Production systems at Microsoft.</p>
              <div className="impact-grid">{portfolio.impact.map((impact, i) => <article className="impact-item" key={impact.code}><span className="impact-code">0{i + 1} / {impact.code}</span><strong>{impact.value}</strong><h3>{impact.label}</h3><p>{impact.detail}</p></article>)}</div>
              <a className="text-link" href={portfolio.resume} target="_blank" rel="noopener noreferrer">READ THE FIELD REPORT <ArrowUpRight size={16} /></a>
            </div>
            <span className="district-caption" aria-hidden="true">SYSTEMS AVENUE / EVERYTHING CONNECTS</span>
          </div>
        </section>
        <section id="profile" className="profile scene scene-run" aria-labelledby="profile-title">
          <div className="scene-panel">
            <div className="panel-content profile-content">
              <div className="chapter-kicker"><span>03</span> PLAYER DOSSIER <i /> IDENTITY VERIFIED</div>
              <h2 id="profile-title">THE MIND.<br /><em>THE MACHINE.</em></h2>
              <div className="profile-role"><strong>{portfolio.name}</strong><span>{portfolio.role} <i /> {portfolio.company} <i /> Since 2022</span></div>
              <p className="profile-intro">{portfolio.introduction}</p>
              <div className="profile-details"><div><small>THE FOUNDATION</small><span>B.Tech, Computer Engineering</span><p>Delhi Technological University / 2018–2022</p><strong>9.53 <span>/ 10 CGPA</span></strong></div><div><small>THE RECOGNITION</small><span>Microsoft EC Excellence Ace</span><span>& EC Learn-It-All award recipient.</span><a href={portfolio.github} target="_blank" rel="noopener noreferrer"><Github size={14} /> Follow the curiosity <ArrowUpRight size={13} /></a></div></div>
              <a className="text-link" href="#arsenal">ACCESS THE TECHNICAL ARSENAL <ArrowUpRight size={16} /></a>
            </div>
            <div className="identity-reticle" aria-hidden="true"><Crosshair /><span>HM</span><small>PERSONNEL FILE / HM—001</small></div>
            <span className="district-caption" aria-hidden="true">ENGINEER BY TRADE / PROBLEM SOLVER BY INSTINCT</span>
          </div>
        </section>
        <SkillsArsenal />
      </main>
      <div className="game-hud" aria-hidden="true">
        <div className="minimap"><svg viewBox="0 0 170 170"><defs><clipPath id="map-clip"><circle cx="85" cy="85" r="77" /></clipPath></defs><g clipPath="url(#map-clip)"><rect width="170" height="170" fill="#121723" /><path d="M92 0v170h78V0" fill="#20333f" /><path d="M17 0v170m25-170v170m31-170v170m15-170v170M0 25h92M0 60h92M0 100h92M0 137h92" stroke="#424352" strokeWidth="5" /><path d="M73 151V23" stroke="#f0a7bc" strokeWidth="2" /><path d="M73 97V53h-30V25" fill="none" stroke="#e6c6a3" strokeWidth="2" strokeDasharray="3 3" /><g ref={mapMarker} transform="translate(79 125)"><circle r="9" fill="#ffc7b02a" /><path d="m0-6 4 11-4-2-4 2z" fill="#ffe1ba" /></g><text x="121" y="46" fill="#70828f" fontSize="7" fontFamily="monospace" transform="rotate(90 121 46)">AFTERHOURS BAY</text></g><circle cx="85" cy="85" r="78" fill="none" stroke="#e3c4bd55" /><path d="M85 2v9m0 148v9M2 85h9m148 0h9" stroke="#f0c4b8" /></svg><span>N</span><div className="map-bars"><i /><i /><i /></div></div>
        <div className="district-hud"><span>{driving ? 'FREE DRIVE / COAST LOOP' : districtNames[active]}</span><small ref={telemetryTime}>000 / SECTOR 01</small></div>
        <div className="speedometer"><span>{driving ? 'VEHICLE SPEED' : 'CAMERA VELOCITY'}</span><div><strong ref={speed}>024</strong><small>KM/H</small></div><div className="speed-track"><div ref={speedBar} /></div></div>
      </div>
      {driving && <div className="driving-overlay"><div className="drive-instructions"><span className="status-dot" /><strong>YOU’RE IN CONTROL.</strong><p><kbd>W</kbd> Accelerate <kbd>S</kbd> Brake <kbd>A</kbd><kbd>D</kbd> Steer <kbd>ESC</kbd> Back to story</p></div><button className="exit-drive" onClick={() => setDriving(false)}><X size={15} />EXIT DRIVE</button><div className="touch-controls">{([{ label: 'Steer left', text: '←', field: 'steer', value: -1 }, { label: 'Steer right', text: '→', field: 'steer', value: 1 }, { label: 'Brake', text: '↓', field: 'throttle', value: -1 }, { label: 'Accelerate', text: '↑', field: 'throttle', value: 1 }] as const).map(control => <button key={control.label} aria-label={control.label}
        onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); input.current[control.field] = control.value }}
        onPointerUp={() => { input.current[control.field] = 0 }} onPointerCancel={() => { input.current[control.field] = 0 }}>{control.text}</button>)}</div></div>}
      <div className="film-grain" aria-hidden="true" />
    </div>
  )
}

export default App
