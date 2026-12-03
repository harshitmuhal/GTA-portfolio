import { design } from './phoenix'

export const loopSeconds = design.intendedLoop.seconds
export const frameCount = Math.round(loopSeconds * design.intendedLoop.fps)
const tau = Math.PI * 2

export function phoenixPose(seconds: number) {
  const phase = ((seconds % loopSeconds + loopSeconds) % loopSeconds) / loopSeconds * tau
  const stroke = phase + .08 * Math.sin(phase)
  return {
    phase,
    shoulder: 9 * Math.sin(stroke),
    elbow: 7 * Math.sin(stroke - .3),
    wrist: 5 * Math.sin(stroke - .65),
    spread: .92 + .08 * Math.cos(phase),
  }
}

function around(root: string, transform: string) {
  const [x, y] = root.split(' ').map(Number)
  return `translate(${x}px, ${y}px) ${transform} translate(${-x}px, ${-y}px)`
}

export function createPhoenixMotion(svg: SVGSVGElement, progress?: HTMLElement | null) {
  const animations: Animation[] = []
  function track(element: SVGElement | HTMLElement, values: (seconds: number) => Keyframe) {
    element.style.transformOrigin = '0 0'
    element.style.transformBox = 'view-box'
    if (element.hasAttribute('data-joint')) element.style.willChange = 'transform'
    const keyframes = Array.from({ length: frameCount + 1 }, (_, frame) => ({
      ...values(frame / design.intendedLoop.fps),
      offset: frame / frameCount,
    }))
    const animation = element.animate(keyframes, {
      duration: loopSeconds * 1000, iterations: Infinity, fill: 'both', easing: 'linear',
    })
    animation.pause()
    animation.currentTime = 0
    animations.push(animation)
  }

  svg.querySelectorAll<SVGElement>('[data-joint], [data-rig-joint]').forEach(element => {
    const joint = (element.dataset.joint ?? element.dataset.rigJoint)!.split('-')[1] as 'shoulder' | 'elbow' | 'wrist'
    track(element, seconds => {
      const pose = phoenixPose(seconds)
      return { transform: around(element.dataset.pivot!, `rotate(${pose[joint]}deg) scaleX(${joint === 'shoulder' ? pose.spread : 1})`) }
    })
  })

  svg.querySelectorAll<SVGElement>('[data-feather]').forEach(element => {
    const name = element.dataset.feather!
    const index = Number(name.split('-').at(-1))
    const tail = name.startsWith('tail')
    track(element, seconds => {
      const { phase } = phoenixPose(seconds)
      const lag = tail ? 1.2 + index * .15 : .55 + index * .065
      const angle = (tail ? 2.4 : 1.3) * Math.sin(phase - lag)
      return { transform: around(element.dataset.featherRoot!, `rotate(${angle}deg)`) }
    })
  })

  svg.querySelectorAll<SVGElement>('.flame-tongue').forEach((element, index) => {
    const root = element.dataset.flamePoints!.split(',')[0]
    track(element, seconds => {
      const { phase } = phoenixPose(seconds)
      const wave = phase * 3 + index * 1.73
      return {
        transform: around(root, `skewX(${5 * Math.sin(wave) + 2 * Math.sin(phase * 5 + index)}deg) scale(${1.08 + .13 * Math.sin(wave)}, ${1.03 + .07 * Math.sin(wave + .7)})`),
        opacity: .88 + .12 * Math.sin(wave + .3),
      }
    })
    element.querySelectorAll<SVGElement>('[data-flame-layer="inner"], [data-flame-layer="core"]').forEach((path, layer) => {
      track(path, seconds => {
        const wave = phoenixPose(seconds).phase * 4 + index
        return { transform: around(root, `skewX(${3 * Math.sin(wave + layer)}deg) scale(${.96 + .05 * Math.sin(wave)}, ${.94 + .08 * Math.sin(wave + layer + .5)})`) }
      })
    })
  })

  svg.querySelectorAll<SVGElement>('[data-ember-root]').forEach((element, index) => {
    track(element, seconds => {
      const { phase } = phoenixPose(seconds)
      const age = (phase / tau + index * .173) % 1
      return {
        transform: `translate(${Math.sin(index * 2.3 + age * 3) * 9}px, ${-age * 32}px)`,
        opacity: Math.sin(age * Math.PI) ** 2 * .8,
      }
    })
  })

  if (progress) track(progress, seconds => ({ transform: `scaleX(${seconds / loopSeconds})` }))

  return {
    get seconds() { return Number(animations[0]?.currentTime ?? 0) / 1000 % loopSeconds },
    play() {
      const start = Number(document.timeline.currentTime) - Number(animations[0]?.currentTime ?? 0)
      animations.forEach(animation => { animation.play(); animation.startTime = start })
    },
    pause() { animations.forEach(animation => animation.pause()) },
    seek(seconds: number) { animations.forEach(animation => { animation.currentTime = seconds * 1000 }) },
    destroy() { animations.forEach(animation => animation.cancel()) },
  }
}
