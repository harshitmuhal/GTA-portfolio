import { ArrowUpRight, Menu, Pause, Play, RotateCcw, X } from 'lucide-react'
import { useState } from 'react'

export const scenes = [
  { id: 'arrival', name: 'The arrival', short: 'The coast' },
  { id: 'world', name: 'The impact', short: 'The mission' },
  { id: 'profile', name: 'The engineer', short: 'The engineer' },
  { id: 'arsenal', name: 'The arsenal', short: 'The loadout' },
]

export function NavigationHUD({ active, quiet, touring, driving, engineReady, onToggleMotion, onTour, onDrive, onReplay }: {
  active: number; quiet: boolean; touring: boolean; driving: boolean; engineReady: boolean
  onToggleMotion: () => void; onTour: () => void; onDrive: () => void; onReplay: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="cinema-bar top" aria-hidden="true" />
      <div className="cinema-bar bottom" aria-hidden="true" />
      <header className="navigation">
        <a className="identity-mark" href="#arrival" aria-label="Harshit Muhal, home"><span>h<span className="mark-slash">/</span>m</span><small>AFTERHOURS<br />ENGINEERING.</small></a>
        <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a href="#profile" onClick={() => setOpen(false)}>The engineer</a>
          <a href="#arsenal" onClick={() => setOpen(false)}>The arsenal</a>
          <a className="nav-contact" href="#contact" onClick={() => setOpen(false)}>Make contact <ArrowUpRight size={14} /></a>
        </nav>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X /> : <Menu />}</button>
      </header>
      <div className="world-status"><span className="status-dot" /> LIVE WORLD <span>/</span> {engineReady ? 'REALTIME RENDER' : 'ILLUSTRATED MODE'}<i /> <span>FICTIONAL CITY. REAL ENGINEER.</span></div>
      <nav className="chapter-rail" aria-label="Scene navigation">
        {scenes.map((scene, i) => <a key={scene.id} href={`#${scene.id}`} className={active === i ? 'active' : ''} aria-current={active === i ? 'location' : undefined}><span>{scene.short}</span><i /><b>0{i + 1}</b></a>)}
      </nav>
      <div className="director-controls">
        <button onClick={onReplay} aria-label="Replay coastal fly-in" title="Replay coastal fly-in"><RotateCcw size={14} /></button>
        <button onClick={onTour} aria-pressed={touring}>{touring ? <Pause size={13} /> : <Play size={13} />}<span>{touring ? 'STOP TOUR' : 'AUTO TOUR'}</span></button>
        {engineReady && <button className="drive-button" onClick={onDrive} aria-pressed={driving}><span className="keycap">W</span><span>{driving ? 'EXIT DRIVE' : 'DRIVE MODE'}</span></button>}
        <button className="motion-toggle" onClick={onToggleMotion} aria-pressed={quiet} aria-label={quiet ? 'Enable ambient motion' : 'Pause ambient motion'}><span className={quiet ? 'motion-wave paused' : 'motion-wave'}><i /><i /><i /><i /></span><span>{quiet ? 'MOTION OFF' : 'MOTION ON'}</span></button>
      </div>
      <div className="scroll-progress" aria-hidden="true"><div /></div>
    </>
  )
}
