import type { Vec3 } from './math'

type Color = Vec3
const pink: Color = [1, .16, .43]
const cyan: Color = [.13, .82, .91]
const warm: Color = [1, .69, .35]

export class Geometry {
  data: number[] = []

  triangle(a: Vec3, b: Vec3, c: Vec3, normal: Vec3, color: Color, material = 0, uv: number[][] = [[0, 0], [1, 0], [1, 1]]) {
    for (const [index, vertex] of [a, b, c].entries()) {
      this.data.push(...vertex, ...normal, ...color, material, ...uv[index])
    }
  }

  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3, normal: Vec3, color: Color, material = 0, uv = [0, 0, 1, 1]) {
    const [u0, v0, u1, v1] = uv
    this.triangle(a, b, c, normal, color, material, [[u0, v0], [u1, v0], [u1, v1]])
    this.triangle(a, c, d, normal, color, material, [[u0, v0], [u1, v1], [u0, v1]])
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: Color, material = 0) {
    const l = x - w / 2, r = x + w / 2, f = z + d / 2, b = z - d / 2, t = y + h
    this.quad([l, y, f], [r, y, f], [r, t, f], [l, t, f], [0, 0, 1], color, material)
    this.quad([r, y, b], [l, y, b], [l, t, b], [r, t, b], [0, 0, -1], color, material)
    this.quad([r, y, f], [r, y, b], [r, t, b], [r, t, f], [1, 0, 0], color, material)
    this.quad([l, y, b], [l, y, f], [l, t, f], [l, t, b], [-1, 0, 0], color, material)
    this.quad([l, t, f], [r, t, f], [r, t, b], [l, t, b], [0, 1, 0], color, material)
  }

  beam(a: Vec3, b: Vec3, width: number, color: Color, material = 0) {
    const dx = b[0] - a[0], dz = b[2] - a[2], length = Math.hypot(dx, dz) || 1
    const nx = -dz / length * width, nz = dx / length * width
    this.quad([a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz],
      [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz], [0, 1, 0], color, material)
    this.quad([a[0], a[1] - width, a[2]], [a[0], a[1] + width, a[2]],
      [b[0], b[1] + width, b[2]], [b[0], b[1] - width, b[2]], [1, 0, 0], color, material)
  }

  cylinder(x: number, y: number, z: number, radius: number, height: number, color: Color, material = 1) {
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2, b = (i + 1) / 20 * Math.PI * 2
      const left: Vec3 = [x + Math.cos(a) * radius, y, z + Math.sin(a) * radius]
      const right: Vec3 = [x + Math.cos(b) * radius, y, z + Math.sin(b) * radius]
      this.quad(left, right, [right[0], y + height, right[2]], [left[0], y + height, left[2]],
        [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)], color, material)
      this.triangle([x, y + height, z], [left[0], y + height, left[2]], [right[0], y + height, right[2]], [0, 1, 0], color)
    }
  }
}

function randomSource() {
  let seed = 19381
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function palm(mesh: Geometry, x: number, z: number, height: number, rotation: number) {
  const lean = Math.sin(z) * .8
  for (let i = 0; i < 6; i++) {
    const y0 = height * i / 6, y1 = height * (i + 1) / 6
    mesh.beam([x + lean * i / 6, y0, z], [x + lean * (i + 1) / 6, y1, z], .16 - i * .012, [.17, .14, .16])
  }
  const crown: Vec3 = [x + lean, height, z]
  for (let leaf = 0; leaf < 8; leaf++) {
    const angle = leaf * Math.PI / 4 + rotation
    const length = 3.5 + Math.sin(leaf * 2) * .8
    let previous = crown
    let previousHalf = .055
    for (let segment = 1; segment <= 4; segment++) {
      const t = segment / 4
      const next: Vec3 = [crown[0] + Math.cos(angle) * length * t, height + Math.sin(t * Math.PI) * 1.15 - t * t * 1.6, z + Math.sin(angle) * length * t]
      const half = Math.sin(t * Math.PI) * .48 + .035
      mesh.quad(
        [previous[0] - Math.sin(angle) * previousHalf, previous[1], previous[2] + Math.cos(angle) * previousHalf],
        [previous[0] + Math.sin(angle) * previousHalf, previous[1], previous[2] - Math.cos(angle) * previousHalf],
        [next[0] + Math.sin(angle) * half, next[1], next[2] - Math.cos(angle) * half],
        [next[0] - Math.sin(angle) * half, next[1], next[2] + Math.cos(angle) * half],
        [0, 1, 0], [.055, .16 + leaf * .008, .135], 6,
      )
      previous = next
      previousHalf = half
    }
  }
}

function billboard(mesh: Geometry, x: number, y: number, z: number, width: number, height: number, tile: number) {
  mesh.box(x, 0, z - .4, .45, y + height / 2, .5, [.14, .14, .2])
  mesh.box(x, y - height / 2 - .3, z, width + .6, height + .6, .6, [.09, .09, .15])
  mesh.box(x, y + height / 2 + .08, z + .35, width, .1, .1, tile % 2 ? cyan : pink, 4)
  const u = (tile % 4) / 4, v = Math.floor(tile / 4) / 2
  mesh.quad([x - width / 2, y - height / 2, z + .32], [x + width / 2, y - height / 2, z + .32],
    [x + width / 2, y + height / 2, z + .32], [x - width / 2, y + height / 2, z + .32],
    [0, 0, 1], [1, 1, 1], 5, [u, 1 - v - .5, u + .25, 1 - v])
}

export function createCity() {
  const mesh = new Geometry()
  const random = randomSource()
  mesh.box(-258, -.6, -320, 490, .45, 1540, [.18, .16, .22])
  mesh.box(25, -.45, -320, 28, .4, 1540, [.46, .32, .34])
  mesh.quad([39, -.48, 500], [1200, -.48, 500], [1200, -.48, -1700], [39, -.48, -1700], [0, 1, 0], [.03, .14, .22], 3)
  mesh.box(0, -.08, -320, 23, .08, 1540, [.065, .065, .11], 2)
  for (const side of [-1, 1]) {
    mesh.box(side * 12.5, 0, -320, 1.7, .23, 1540, [.35, .29, .36])
    mesh.box(side * 11.55, .08, -320, .1, .09, 1540, side > 0 ? cyan : pink, 4)
    for (let z = -1030; z < 410; z += 25) {
      const x = side * 16
      palm(mesh, x, z, 7.5 + random() * 3, random() * 6)
      if (z % 50 !== 0) {
        mesh.box(side * 12, 0, z - 7, .13, 7.2, .13, [.18, .17, .23])
        mesh.beam([side * 12, 7.2, z - 7], [side * 8.5, 7.2, z - 7], .07, [.19, .18, .25])
        mesh.box(side * 8.5, 7.1, z - 7, 1.1, .13, .35, warm, 4)
      }
    }
  }
  for (let row = 0; row < 6; row++) {
    const baseX = -34 - row * 38
    for (let z = -1060; z < 380; z += 42) {
      if (row < 3 && z > -445 && z < -235) continue
      const x = baseX + (random() - .5) * 8
      const height = 10 + Math.pow(random(), 1.45) * (row > 1 ? 89 : 46)
      const width = 15 + random() * 14, depth = 18 + random() * 13
      const shade = random()
      const color: Color = [.13 + shade * .14, .13 + shade * .08, .22 + shade * .13]
      mesh.box(x, 0, z, width, height, depth, color, 1)
      mesh.box(x, height, z, width * .7, 1.2 + random() * 3, depth * .65, [.12, .13, .2], 1)
      if (row === 0 && height < 30) {
        for (let floor = 4; floor < height; floor += 4) {
          mesh.box(x, floor, z, width + .8, .25, depth + .8, [.29, .22, .3])
        }
      }
      const neon = random() > .5 ? pink : cyan
      if (random() > .32) {
        mesh.box(x, height + .05, z + depth / 2, width, .16, .13, neon, 4)
        mesh.box(x + width / 2, height + .05, z, .13, .16, depth, neon, 4)
        if (random() > .5) mesh.box(x + width / 2 + .04, 1, z + depth / 2 + .04, .13, height - 1, .13, neon, 4)
      }
      if (random() > .66) mesh.box(x, height + 1, z, .16, 5 + random() * 9, .16, [.35, .24, .33])
    }
  }
  for (let z = -850; z < 300; z += 105) {
    mesh.box(-145, -.02, z, 265, .04, 12, [.08, .075, .12], 2)
    for (let x = -37; x > -240; x -= 35) palm(mesh, x, z + 9, 6 + random() * 3, random() * 6)
  }
  for (let z = -780; z < -170; z += 53) {
    const h = 8 + random() * 22
    mesh.box(32, 0, z, 18, h, 22, [.19, .16, .26], 1)
    mesh.box(32, h, z + 11, 18, .18, .13, pink, 4)
  }
  // Open junctions are reserved for the camera's cross-city banks.
  for (const z of [-280, -420]) {
    mesh.box(-45, .05, z, 70, .1, 32, [.09, .08, .14], 2)
  }
  mesh.box(-70, 0, -335, 24, 46, 26, [.21, .16, .29], 1)
  mesh.box(-70, 46, -335, 19, 9, 21, [.18, .16, .28], 1)
  mesh.box(-70, 55, -335, 12, 6, 14, [.14, .14, .24], 1)
  for (const side of [-1, 1]) {
    mesh.box(-70 + side * 12.1, 0, -321.9, .18, 46, .18, pink, 4)
    mesh.box(-70 + side * 9.6, 46, -324.4, .18, 9, .18, cyan, 4)
  }
  mesh.box(-70, 46, -321.9, 24.3, .2, .2, pink, 4)
  for (const [x, z, h, radius] of [[-137, -110, 93, 14], [-103, -560, 82, 11], [-205, -450, 116, 15]]) {
    mesh.cylinder(x, 0, z, radius, h, [.15, .16, .27])
    mesh.cylinder(x, h, z, radius, .25, cyan, 4)
    mesh.cylinder(x, h + .25, z, radius * .72, 7, [.15, .13, .23])
    mesh.cylinder(x, h + 7.25, z, radius * .72, .2, pink, 4)
    mesh.box(x, h + 7.5, z, .24, 11, .24, [.28, .23, .35])
  }
  // The coastal camera drops below this elevated bay crossing.
  mesh.box(120, 11, -63, 330, 1.2, 12, [.12, .115, .19])
  mesh.box(120, 12.2, -63, 330, .08, 11.6, [.065, .065, .11])
  for (const side of [-1, 1]) {
    mesh.box(120, 12.3, -63 + side * 6, 330, .6, .2, [.27, .22, .32])
    mesh.box(120, 12.9, -63 + side * 6, 330, .08, .1, side > 0 ? cyan : pink, 4)
  }
  for (const x of [36, 102, 168, 234]) {
    mesh.box(x, -.5, -63, 2, 11.5, 9.5, [.19, .16, .25])
    mesh.box(x, 0, -57.9, .1, 11, .1, cyan, 4)
  }
  for (let x = -30; x < 280; x += 12) mesh.box(x, 12.3, -63, 5, .04, .12, [.71, .58, .54])
  billboard(mesh, -25, 17, 15, 22, 8, 0)
  billboard(mesh, -26, 18, -154, 23, 8, 1)
  billboard(mesh, 28, 17, -238, 18, 8, 2)
  billboard(mesh, -66, 32, -326, 24, 10, 3)
  billboard(mesh, -25, 18, -456, 23, 8, 4)
  billboard(mesh, 28, 18, -565, 20, 8, 5)
  billboard(mesh, -41, 28, -681, 29, 11, 6)
  billboard(mesh, -124, 54, -487, 34, 12, 7)
  return mesh
}

export function createCar() {
  const car = new Geometry()
  car.box(0, .35, 0, 2, .58, 4.35, [.8, .25, .39])
  car.box(0, .9, .1, 1.65, .56, 1.85, [.075, .11, .18], 7)
  car.box(0, 1.45, .25, 1.72, .07, 1.52, [.73, .22, .37])
  car.box(0, .95, -1.5, 1.85, .08, 1.1, [.9, .29, .43])
  car.box(0, .47, -2.2, 1.84, .2, .12, [.06, .06, .1])
  car.box(0, .9, 1.83, 2.05, .09, .31, [.13, .1, .16])
  for (const side of [-1, 1]) {
    for (const z of [-1.35, 1.38]) car.box(side * .98, .17, z, .22, .59, .73, [.025, .025, .035])
    car.box(side * .66, .72, -2.19, .47, .12, .08, [1, .9, .63], 4)
    car.box(side * .7, .69, 2.19, .44, .1, .07, [1, .035, .12], 4)
    car.box(side * .9, .3, 0, .06, .04, 3.1, [.4, .09, .61], 4)
  }
  return car
}

export function createHelicopter() {
  const mesh = new Geometry()
  mesh.box(0, 0, 0, 1.8, 1.5, 4.1, [.08, .1, .16])
  mesh.box(0, .5, -1.5, 1.7, .8, 1.2, [.12, .22, .3], 7)
  mesh.beam([0, .3, 1.5], [0, 1.3, 7], .18, [.1, .11, .17])
  mesh.box(0, 1.4, 7, .12, 1.4, 1.8, [.12, .12, .19])
  mesh.box(0, 1.5, 0, .17, .7, .17, [.12, .12, .18])
  mesh.box(-1.3, -.65, 0, .13, .12, 4.2, [.14, .14, .2])
  mesh.box(1.3, -.65, 0, .13, .12, 4.2, [.14, .14, .2])
  return mesh
}

export function createBillboardAtlas() {
  const signs = [
    ['AFTERHOURS', 'ENGINEERING / OPEN WORLD'],
    ['REAL SYSTEMS.', 'MICROSOFT / REAL-WORLD IMPACT'],
    ['90% FASTER', 'AUTOMATED INCIDENT RESOLUTION'],
    ['HARSHIT MUHAL', 'SOFTWARE ENGINEER 2 / MICROSOFT'],
    ['SEMANTIC KERNEL', 'INTELLIGENCE THAT TAKES ACTION'],
    ['5x THE SCALE', 'BUILT FOR PRODUCTION'],
    ['LET’S BUILD.', 'YOUR NEXT BIG IDEA STARTS HERE.'],
    ['$30K SAVED', 'ANNUAL AZURE COST SAVINGS'],
  ]
  const tiles = signs.map(([title, subtitle], i) => {
    const x = i % 4 * 512, y = Math.floor(i / 4) * 256
    const accent = i % 2 ? '#65f4eb' : '#ff81b1'
    return `<g transform="translate(${x} ${y})"><rect width="512" height="256" fill="#141322"/><rect x="10" y="10" width="492" height="236" fill="none" stroke="${accent}" stroke-width="4"/><path d="M25 42h95m275 170h90" stroke="${accent}" stroke-width="3"/><text x="256" y="130" text-anchor="middle" fill="#fff0d4" font-family="Arial,sans-serif" font-weight="900" font-size="${title.length > 12 ? 43 : 54}">${title}</text><text x="256" y="182" text-anchor="middle" fill="${accent}" font-family="monospace" font-size="15" letter-spacing="2">${subtitle}</text></g>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="512" viewBox="0 0 2048 512">${tiles}</svg>`
}
