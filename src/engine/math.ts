export type Vec3 = [number, number, number]

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t),
]
export const normalize = (v: Vec3): Vec3 => {
  const length = Math.hypot(...v) || 1
  return [v[0] / length, v[1] / length, v[2] / length]
}
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

export function cameraMatrix(position: Vec3, target: Vec3, aspect: number, fov: number, roll: number) {
  const forward = normalize([target[0] - position[0], target[1] - position[1], target[2] - position[2]])
  const right = normalize(cross(forward, [Math.sin(roll), Math.cos(roll), 0]))
  const up = cross(right, forward)
  const view = new Float32Array([
    right[0], up[0], -forward[0], 0,
    right[1], up[1], -forward[1], 0,
    right[2], up[2], -forward[2], 0,
    -dot(right, position), -dot(up, position), dot(forward, position), 1,
  ])
  const f = 1 / Math.tan(fov / 2)
  const near = .35, far = 1800
  const projection = new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, 2 * far * near / (near - far), 0,
  ])
  const matrix = new Float32Array(16)
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      matrix[column * 4 + row] = projection[row] * view[column * 4] +
        projection[4 + row] * view[column * 4 + 1] +
        projection[8 + row] * view[column * 4 + 2] +
        projection[12 + row] * view[column * 4 + 3]
    }
  }
  return { matrix, right, up, forward }
}
