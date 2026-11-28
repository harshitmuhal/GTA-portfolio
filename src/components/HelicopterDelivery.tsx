import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { HeavyLiftHelicopter } from '../graphics/HeavyLiftHelicopter'

export function HelicopterDelivery({ ready, reduced, interrupted, replay }: {
  ready: boolean; reduced: boolean; interrupted: boolean; replay: number
}) {
  const root = useRef<HTMLDivElement>(null)
  const completedReplay = useRef<number | null>(null)

  useLayoutEffect(() => {
    const element = root.current!
    const rig = element.querySelector<HTMLElement>('.delivery-rig')!
    const sling = element.querySelector('.sling-lines')!
    const shock = element.querySelector('.landing-shock')!
    const phase = (value: string) => { element.dataset.delivery = value }
    let timeline: gsap.core.Timeline | null = null
    const context = gsap.context(() => {
      const settle = (value = 'skipped') => {
        timeline?.kill()
        gsap.set(element, { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1 })
        gsap.set(rig, { autoAlpha: 0 })
        gsap.set(shock, { opacity: 0 })
        completedReplay.current = replay
        phase(value)
      }
      if (reduced || interrupted || completedReplay.current === replay) {
        settle()
        return
      }
      if (!ready) {
        gsap.set(element, { autoAlpha: 0 })
        phase('waiting')
        return
      }
      gsap.set(shock, { opacity: 0, scaleX: .25 })
      gsap.set(sling, { opacity: 1, scaleY: 1, transformOrigin: '480px 179px' })
      gsap.set(rig, { autoAlpha: 1, x: 0, y: 0, rotation: 0, scale: 1 })
      gsap.set(element, { autoAlpha: 0, x: window.innerWidth * .95, y: -window.innerHeight * .42, rotation: -7, scale: .88 })
      phase('approach')
      timeline = gsap.timeline({
        delay: .45,
        onComplete: () => settle('complete'),
      })
      timeline.to(element, { autoAlpha: 1, duration: .22 })
        .to(element, { x: 0, y: -32, rotation: 0, scale: 1, duration: 2.15, ease: 'power3.out' }, 0)
        .call(() => phase('hover'))
        .to(element, { rotation: .65, y: -36, duration: .35, ease: 'sine.inOut' })
        .to(element, { rotation: 0, y: -32, duration: .35, ease: 'sine.inOut' })
        .call(() => phase('released'))
        .to(sling, { scaleY: 0, opacity: 0, duration: .33, ease: 'power2.in' }, 'release')
        .to(element, { y: 0, duration: .38, ease: 'power3.in' }, 'release')
        .to(rig, { y: -32, duration: .38, ease: 'none' }, 'release')
        .call(() => phase('landed'))
        .to(shock, { opacity: .8, scaleX: .75, duration: .07 })
        .to(shock, { opacity: 0, scaleX: 1.15, duration: .55, ease: 'power2.out' })
        .to(rig, { x: -window.innerWidth * 1.15, y: -window.innerHeight * .8, rotation: -14, scale: .72, duration: 1.85, ease: 'power2.in' }, '-=.25')
    }, element)
    const skip = () => {
      if (!timeline || completedReplay.current === replay) return
      timeline.kill()
      gsap.set(element, { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1 })
      gsap.set(rig, { autoAlpha: 0 })
      gsap.set(shock, { opacity: 0 })
      completedReplay.current = replay
      phase('skipped')
    }
    const keydown = (event: KeyboardEvent) => {
      if (['Escape', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', ' '].includes(event.key)) skip()
    }
    window.addEventListener('wheel', skip, { passive: true })
    window.addEventListener('touchstart', skip, { passive: true })
    window.addEventListener('keydown', keydown)
    return () => {
      window.removeEventListener('wheel', skip)
      window.removeEventListener('touchstart', skip)
      window.removeEventListener('keydown', keydown)
      context.revert()
    }
  }, [ready, reduced, interrupted, replay])

  return (
    <div ref={root} className="name-delivery" data-delivery="waiting">
      <div className="delivery-rig" aria-hidden="true"><HeavyLiftHelicopter /></div>
      <h1 id="hero-title"><span>HARSHIT</span><span>MUHAL<span className="name-period">.</span></span></h1>
      <div className="landing-shock" aria-hidden="true" />
    </div>
  )
}
