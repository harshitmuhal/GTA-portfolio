import { clamp, lerp3, mix, smooth } from './math'
import type { Vec3 } from './math'

export type CameraPose = { position: Vec3; target: Vec3; fov: number; roll: number }
type Shot = CameraPose & { at: number }

const shots: Shot[] = [
  { at: 0, position: [110, 67, 155], target: [-20, 15, -140], fov: 63, roll: -.035 },
  { at: .085, position: [37, 26, 93], target: [-5, 6, -105], fov: 76, roll: -.08 },
  { at: .19, position: [1, 3.8, 15], target: [-1, 5, -135], fov: 83, roll: .025 },
  { at: .265, position: [-1.4, 4.2, -110], target: [-7, 9, -230], fov: 68, roll: 0 },
  { at: .345, position: [-1, 5, -179], target: [-25, 16, -267], fov: 85, roll: -.12 },
  { at: .445, position: [-43, 21, -263], target: [-72, 20, -330], fov: 70, roll: .035 },
  { at: .53, position: [-91, 46, -337], target: [-42, 16, -405], fov: 64, roll: -.015 },
  { at: .625, position: [-13, 9, -413], target: [0, 9, -550], fov: 86, roll: .115 },
  { at: .745, position: [1.5, 4.6, -507], target: [-15, 13, -620], fov: 69, roll: 0 },
  { at: .83, position: [18, 19, -624], target: [-20, 16, -700], fov: 81, roll: -.085 },
  { at: .935, position: [133, 87, -619], target: [-39, 20, -490], fov: 66, roll: .025 },
  { at: 1, position: [187, 111, -451], target: [-51, 15, -430], fov: 63, roll: 0 },
]

export function sampleCamera(progress: number): CameraPose {
  const p = clamp(progress)
  let index = shots.findIndex(shot => shot.at >= p)
  if (index <= 0) index = 1
  const a = shots[index - 1], b = shots[index]
  const t = smooth(clamp((p - a.at) / (b.at - a.at)))
  return {
    position: lerp3(a.position, b.position, t),
    target: lerp3(a.target, b.target, t),
    fov: mix(a.fov, b.fov, t) * Math.PI / 180,
    roll: mix(a.roll, b.roll, t),
  }
}

export const introPose: CameraPose = {
  position: [240, 145, 300],
  target: [-25, 14, -165],
  fov: 80 * Math.PI / 180,
  roll: -.11,
}

export function sampleIntro(progress: number): CameraPose {
  const end = sampleCamera(0)
  const points: Shot[] = [
    { ...introPose, at: 0 },
    { at: .34, position: [18, 12, 88], target: [0, 5, -125], fov: 88 * Math.PI / 180, roll: -.09 },
    { at: .59, position: [-1, 3.8, 6], target: [0, 6, -160], fov: 91 * Math.PI / 180, roll: .025 },
    { ...end, at: 1 },
  ]
  const p = clamp(progress)
  let index = points.findIndex(point => point.at >= p)
  if (index <= 0) index = 1
  const a = points[index - 1], b = points[index]
  const t = smooth(clamp((p - a.at) / (b.at - a.at)))
  return {
    position: lerp3(a.position, b.position, t),
    target: lerp3(a.target, b.target, t),
    fov: mix(a.fov, b.fov, t),
    roll: mix(a.roll, b.roll, t),
  }
}
