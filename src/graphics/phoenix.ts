export const design = {
  id: 'CINDERWING-02',
  status: 'interactive-study',
  medium: 'Original, code-authored SVG',
  dimensions: [1080, 1080],
  intendedLoop: { seconds: 3.2, fps: 60, audio: false },
  direction: 'Dark crimson plumage and fierce anatomy. Approved design and motion direction, refined with a smoother, faster wingbeat and deforming flame tongues for the webpage.',
}

const palette = {
  primary: ['#48121f', '#731a22', '#38131e', '#8e241e'],
  secondary: ['#6b1a23', '#95291f', '#36131e', '#591724'],
  covert: ['#41131c', '#91291f', '#601822', '#b13b25'],
}

type Point = [number, number]
type Feather = { root: Point; tip: Point; width: number; bend?: number; color?: string; detail?: boolean; id?: string; hot?: boolean }
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]]
const scale = (p: Point, value: number): Point => [p[0] * value, p[1] * value]
const mix = (a: Point, b: Point, t: number) => add(scale(a, 1 - t), scale(b, t))
const fmt = (p: Point) => p.map(n => Number(n.toFixed(2))).join(' ')

function curve(points: Point[], closed = false) {
  let d = `M${fmt(points[0])}`
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)]
    const b = points[i]
    const c = points[i + 1]
    const next = points[Math.min(points.length - 1, i + 2)]
    const first = add(b, scale(add(c, scale(a, -1)), 1 / 6))
    const second = add(c, scale(add(b, scale(next, -1)), 1 / 6))
    d += `C${fmt(first)} ${fmt(second)} ${fmt(c)}`
  }
  return d + (closed ? 'Z' : '')
}

function feather({ root, tip, width, bend = 0, color = '#d16733', detail = true, id = '', hot = false }: Feather) {
  const delta = add(tip, scale(root, -1))
  const length = Math.hypot(...delta)
  const normal: Point = [-delta[1] / length, delta[0] / length]
  const control = add(mix(root, tip, .46), scale(normal, bend))
  const at = (t: number) => add(add(scale(root, (1 - t) ** 2), scale(control, 2 * t * (1 - t))), scale(tip, t * t))
  const frame = (t: number) => {
    const p = at(t)
    const tangent = add(scale(add(control, scale(root, -1)), 1 - t), scale(add(tip, scale(control, -1)), t))
    const magnitude = Math.hypot(...tangent)
    return { p, n: [-tangent[1] / magnitude, tangent[0] / magnitude] as Point }
  }
  const phase = root[0] * .17 + tip[1] * .11
  const edge = (t: number, side: number) => {
    const { p, n } = frame(t)
    const taper = Math.sin(Math.PI * t) ** .76 * (1 - .52 * t) + .09 * (1 - t)
    const fringe = 1 + Math.sin(t * 67 + phase + side) * .035 * Math.sin(Math.PI * t)
    return add(p, scale(n, side * width * taper * fringe * (side > 0 ? 1 : .73)))
  }
  const samples = Array.from({ length: 28 }, (_, i) => i / 27)
  const outline = [...samples.map(t => edge(t, 1)), ...samples.slice(0, -1).reverse().map(t => edge(t, -1))]
  const path = curve(outline, true)
  const split = curve([...samples.map(at), ...samples.slice(0, -1).reverse().map(t => edge(t, 1))], true)
  const vein = `M${fmt(at(.06))}Q${fmt(control)} ${fmt(at(.95))}`
  const barbCount = detail ? 19 : 6
  const barbs = [-1, 1].map(side => {
    const d = Array.from({ length: barbCount }, (_, i) => {
      const t = .16 + i * .72 / barbCount
      return `M${fmt(at(t - .1))}Q${fmt(mix(at(t), edge(t + .05, side), .6))} ${fmt(edge(t + .05, side))}`
    }).join('')
    return `<path d="${d}" stroke="${side > 0 ? '#ed8858' : '#fbc38b'}" opacity="${side > 0 ? .12 : .2}" stroke-width=".4"/>`
  }).join('')
  const litEdge = curve(samples.filter(t => t > .2).map(t => edge(t, -1)))
  const hotEdge = curve(samples.filter(t => t > .64).map(t => edge(t, -1)))
  return `<g class="feather" ${id ? `data-feather="${id}" data-feather-root="${fmt(root)}"` : ''}>
    <path d="${path}" fill="${color}" stroke="#160e17" stroke-opacity=".6" stroke-width="${detail ? 1.1 : .45}" stroke-linejoin="round"/>
    <path d="${path}" fill="url(#cinder-feather-shade)"/>
    <path d="${split}" fill="url(#cinder-feather-light)" opacity="${hot ? .68 : .3}"/>
    <path d="${vein}" fill="none" stroke="#e49666" stroke-width="${detail ? .65 : .4}" opacity="${detail ? .4 : .22}"/>
    <g fill="none">${barbs}</g>
    <path d="${litEdge}" fill="none" stroke="${hot ? '#ff8b38' : '#e15c33'}" stroke-width="${hot ? 1.5 : .65}" opacity="${hot ? .9 : .5}"/>
    ${hot ? `<path d="${hotEdge}" fill="none" stroke="#ff6c24" stroke-width="7" filter="url(#cinder-ember-glow)" opacity=".8"/>
    <path d="${hotEdge}" fill="none" stroke="#ffe0a0" stroke-width="1.05"/>` : ''}
  </g>`
}

function flameShape(points: Point[], width: number) {
  const seed = points[0][0] * .13 + points[0][1] * .07
  const center = (t: number): Point => {
    const position = Math.min(points.length - 1.00001, Math.max(0, t) * (points.length - 1))
    const i = Math.floor(position)
    const f = position - i
    const a = points[Math.max(0, i - 1)]
    const b = points[i]
    const c = points[i + 1]
    const d = points[Math.min(points.length - 1, i + 2)]
    return [0, 1].map(axis => .5 * (
      2 * b[axis] + (-a[axis] + c[axis]) * f
      + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * f * f
      + (-a[axis] + 3 * b[axis] - 3 * c[axis] + d[axis]) * f * f * f
    )) as Point
  }
  const layer = (radius: number, reach: number) => {
    const edge = (t: number, side: number): Point => {
      const local = t * reach
      const tangent = add(center(Math.min(1, local + .005)), scale(center(Math.max(0, local - .005)), -1))
      const n: Point = [-tangent[1] / Math.hypot(...tangent), tangent[0] / Math.hypot(...tangent)]
      const sway = Math.sin(local * 10 + seed) * local ** 1.4 * width * 3
      const ripple = .78 + .22 * Math.sin(local * 24 + seed + side)
      const spread = radius * width * (1 - t) ** .65 * (2 + 11 * Math.sin(Math.PI * t) ** .8) * ripple
      return add(center(local), scale(n, sway + side * spread))
    }
    const samples = Array.from({ length: 16 }, (_, i) => i / 15)
    return curve([...samples.map(t => edge(t, 1)), ...samples.slice(0, -1).reverse().map(t => edge(t, -1))], true)
  }
  return { outer: layer(1, 1), inner: layer(.52, .86), core: layer(.2, .58) }
}

function fireFilament(points: Point[], width = 1.3) {
  const shape = flameShape(points, width)
  return `<g class="flame-tongue" data-flame-points="${points.map(fmt).join(',')}" data-flame-width="${width}">
    <path data-flame-layer="outer" d="${shape.outer}" fill="#f54a0e" opacity=".55" filter="url(#cinder-ember-glow)"/>
    <path data-flame-layer="outer" d="${shape.outer}" fill="url(#cinder-fire-fill)"/>
    <path data-flame-layer="inner" d="${shape.inner}" fill="url(#cinder-fire-inner)"/>
    <path data-flame-layer="core" d="${shape.core}" fill="url(#cinder-fire-core)"/>
  </g>`
}

function wing(side: 'left' | 'right') {
  const right = side === 'right'
  const primaryTips: Point[] = [[108, 146], [74, 217], [68, 299], [99, 378], [151, 447], [205, 503], [270, 550], [336, 570], [395, 550]]
  const primaryRoots: Point[] = [[273, 319], [283, 337], [300, 357], [318, 379], [337, 401], [357, 422], [379, 439], [400, 454], [423, 463]]
  const primary = primaryTips.map((tip, i) => feather({
    root: primaryRoots[i],
    tip: right ? add(tip, [i < 3 ? 5 : -3, i % 3 === 0 ? 9 : -4]) : tip,
    width: 24 + Math.sin(i / 9 * Math.PI) * 11,
    bend: -36 + i * 6,
    color: palette.primary[(i + (right ? 1 : 0)) % palette.primary.length],
    hot: i < 5 || i === 7,
    id: `${side}-primary-${i}`,
  })).reverse().join('')
  const secondaries = Array.from({ length: 8 }, (_, i) => feather({
    root: [457 - i * 22, 428 - i * 16],
    tip: [430 - i * 29, 544 - i * 18 + Math.sin(i * 2.1) * 8],
    width: 22 - i * .7,
    bend: 19 + Math.sin(i) * 9,
    color: palette.secondary[(i + (right ? 1 : 0)) % 4],
    id: `${side}-secondary-${i}`,
  }))
  const coverts = [0, 1, 2].map(row => Array.from({ length: 11 - row }, (_, i) => {
    const root: Point = [484 - i * 24 - row * 5, 435 - i * 16 + row * 14 + Math.sin(i * 1.9) * 5]
    return { distal: i > 4, markup: feather({
      root, tip: add(root, [-45 - row * 11 + Math.sin(i) * 9, 37 + row * 10 + Math.cos(i * 1.7) * 9]),
      width: 10 + row * 2 + Math.sin(i * 2.3) * 2, bend: 7 + Math.sin(i) * 5,
      color: palette.covert[(i + row + (right ? 1 : 0)) % 4],
      detail: false,
    }) }
  }).reverse()).flat()
  const flames = [
    [[151, 197], [117, 171], [112, 145], [97, 122], [101, 96]],
    [[112, 245], [82, 226], [67, 201], [69, 173]],
    [[103, 318], [71, 300], [53, 275], [51, 244]],
    [[145, 395], [113, 381], [91, 360], [85, 335]],
    [[219, 483], [187, 470], [172, 450], [167, 432]],
  ] as Point[][]
  return `<g data-part="${side}-wing" transform="${right ? 'translate(1080 0) scale(-1 1)' : ''}">
    <g transform="${right ? 'rotate(3 488 460)' : ''}">
    <g data-joint="${side}-shoulder" data-pivot="488 460">
      <path d="M491 440C455 420 424 386 389 374L354 425Q422 492 490 481Z" fill="url(#cinder-underwing)"/>
      <g data-joint="${side}-elbow" data-pivot="389 384">
        <path d="M398 383C351 343 305 319 270 315L220 370C274 442 335 480 390 452L416 418Z" fill="url(#cinder-underwing)"/>
        <g data-joint="${side}-wrist" data-pivot="280 340">${primary}${flames.map((points, i) => fireFilament(points, 1.4 - i * .1)).join('')}</g>
        ${secondaries.slice(4).reverse().join('')}
        ${coverts.filter(item => item.distal).map(item => item.markup).join('')}
        <path d="M390 372C335 333 284 309 230 290" fill="none" stroke="#e97340" stroke-width="1.2" opacity=".5"/>
      </g>
      ${secondaries.slice(0, 4).reverse().join('')}
      ${coverts.filter(item => !item.distal).map(item => item.markup).join('')}
      <path d="M485 439C445 418 416 386 390 372" fill="none" stroke="#e97340" stroke-width="1.2" opacity=".5" stroke-linecap="round"/>
    </g>
    </g>
  </g>`
}

function tail() {
  const feathers: Feather[] = [
    { root: [522, 610], tip: [365, 900], width: 34, bend: 125, color: '#34131e' },
    { root: [558, 612], tip: [714, 871], width: 30, bend: -130, color: '#50131f' },
    { root: [531, 616], tip: [422, 972], width: 28, bend: 129, color: '#781a22', hot: true },
    { root: [550, 618], tip: [667, 949], width: 25, bend: -116, color: '#8b211d' },
    { root: [535, 625], tip: [490, 1010], width: 23, bend: 91, color: '#b63b23', hot: true },
    { root: [548, 620], tip: [591, 1000], width: 19, bend: -79, color: '#70201f', hot: true },
    { root: [539, 620], tip: [543, 970], width: 12, bend: 31, color: '#e17d37' },
  ]
  return `<g data-part="tail" data-pivot="540 620">${feathers.map((value, i) => feather({ ...value, id: `tail-${i}` })).join('')}
    ${fireFilament([[511, 696], [463, 775], [451, 856], [460, 925], [447, 962]], 1.1)}
    ${fireFilament([[568, 699], [620, 764], [641, 841], [626, 906], [638, 946]], .8)}
    ${fireFilament([[539, 736], [521, 820], [532, 911], [517, 973], [524, 1024]], .9)}
  </g>`
}

function feet() {
  return `<g data-part="talons">
    <path d="M514 603Q497 632 506 652M573 605Q591 631 581 654" fill="none" stroke="#160e17" stroke-width="12"/>
    <path d="M512 618Q501 640 508 653M577 619Q587 641 579 653" fill="none" stroke="#623c33" stroke-width="5"/>
    <g fill="#24151c" stroke="#9e6849" stroke-width=".8" stroke-linejoin="round">
      <path d="M508 644L492 648L483 659L485 669L490 659L500 654L503 659L499 672L506 680L505 669L511 660L520 657L526 665L526 654L518 648Z"/>
      <path d="M576 645L591 646L601 657L600 668L595 658L585 654L583 661L589 673L582 681L581 669L575 660L566 659L561 666L561 655L569 649Z"/>
    </g>
    <path d="m503 633 6 1m-7 4 6 2m-6 3 6 2m74-13-6 2m7 3-6 2m7 3-6 2" fill="none" stroke="#c28c60" stroke-width=".7" opacity=".65"/>
  </g>`
}

function torso() {
  const plumage = Array.from({ length: 5 }, (_, row) => {
    const count = row < 2 ? 9 : row < 4 ? 7 : 5
    return Array.from({ length: count }, (_, column) => {
      const offset = column - (count - 1) / 2
      const x = 539 + offset * 11 + Math.sin(column * 2.4 + row) * 3
      const y = 429 + row * 35 + Math.abs(offset) * 5 + Math.sin(column * 1.8 + row) * 7
      const color = row < 2 ? ['#82221f', '#b24426', '#4b151f', '#70201e'][column % 4]
        : ['#49131e', '#74201e', '#35131e', '#8e2d20'][(column + row) % 4]
      return feather({
        root: [x, y], tip: [x + offset * 3 + Math.sin(column * 1.3) * 7, y + 82 - row * 2 + Math.cos(column) * 9],
        width: 10 + Math.sin(column * 2 + row) * 2.5, bend: offset * -2,
        color, detail: false,
      })
    }).join('')
  }).join('')
  return `<g data-part="torso">
    <path d="M496 437C508 417 538 412 560 429C591 450 605 486 600 528C596 577 577 626 548 662C521 646 497 615 485 575C471 527 478 475 496 437Z" fill="url(#cinder-body)"/>
    <path d="M497 463C480 517 494 576 523 611C508 570 518 514 533 473Z" fill="#170f19" opacity=".75"/>
    ${plumage}
    <path d="M499 466C504 451 511 441 520 435M589 493C593 531 577 591 559 621" fill="none" stroke="#f08c4b" stroke-width=".8" opacity=".5"/>
    ${fireFilament([[545, 555], [539, 532], [548, 511], [541, 490], [547, 471]], .45)}
  </g>`
}

function head() {
  const crest = ([
    { root: [549, 327], tip: [505, 218], width: 10, bend: -20, color: '#7d201e', hot: true },
    { root: [541, 333], tip: [474, 238], width: 12, bend: -25, color: '#53151e', hot: true },
    { root: [531, 339], tip: [455, 271], width: 13, bend: -18, color: '#8a261f' },
    { root: [525, 349], tip: [456, 312], width: 13, bend: -14, color: '#40141d', hot: true },
    { root: [522, 359], tip: [470, 351], width: 11, bend: -12, color: '#6f1c20' },
  ] satisfies Feather[]).map(value => feather({ ...value, detail: false })).join('')
  const mane = Array.from({ length: 18 }, (_, i) => {
    const row = Math.floor(i / 6)
    const col = i % 6
    return feather({
      root: [518 + col * 8, 356 + row * 24 + Math.sin(col) * 5],
      tip: [495 + col * 18, 421 + row * 27 + Math.sin(col * 1.7) * 9],
      width: 8 + Math.sin(col * 2) * 2, bend: col < 3 ? 12 : -7,
      color: ['#7b261f', '#bd542a', '#45151d', '#94301f'][(col + row) % 4],
      detail: false,
    })
  }).join('')
  return `<g data-part="neck-and-head" data-pivot="539 438">
    ${crest}
    <path d="M507 452C517 420 509 396 519 369C510 352 513 337 528 324C547 310 566 315 580 330L599 342L580 360C573 383 554 397 557 429L580 457C555 472 530 475 507 452Z" fill="url(#cinder-neck)"/>
    ${mane}
    <path d="M521 336Q539 315 560 322L580 332L584 341L562 339L546 356L520 362L528 348Z" fill="#7f2c23"/>
    <path d="M528 330Q548 318 566 326L575 332L549 331L536 343Z" fill="#bc5931"/>
    <path d="M537 345L553 342L570 347L557 361L536 368L519 367Z" fill="#32121c"/>
    <path d="M548 337L575 333L580 339L562 345Z" fill="#160e17"/>
    <path d="m556 338 16-2-9 5-7-1Z" fill="#ff8d32" filter="url(#cinder-ember-glow)"/>
    <path d="m557 338 13-1-8 3Z" fill="#fff0b3"/>
    <path d="M579 335C594 337 607 344 613 352L608 367L600 371L602 355L581 351L570 343Z" fill="url(#cinder-beak)"/>
    <path d="M581 338Q599 342 609 352L606 364" stroke="#edba82" stroke-width="1" fill="none"/>
    <path d="M576 349L598 355L586 362L576 358Z" fill="#5f2c25"/>
    <path d="m529 351 10-5m-17 13 14-7m-17 16 14-7" stroke="#e08951" stroke-width=".65" opacity=".65" fill="none"/>
    <path d="m532 327 12-4m-17 10 14-5m-17 11 13-5m5-9 12-1m-12 5 17-2m-10 5 17-3" stroke="#f6b77c" stroke-width=".55" opacity=".45" fill="none"/>
    ${fireFilament([[533, 322], [519, 294], [499, 263], [492, 235], [480, 215]], .9)}
  </g>`
}

function embers() {
  const points = [
    [109, 119], [82, 189], [49, 222], [147, 272], [209, 409], [961, 125],
    [1002, 203], [994, 281], [889, 388], [484, 215], [461, 246],
    [393, 838], [426, 922], [649, 917], [571, 1019], [510, 1002],
  ]
  return `<g class="phoenix-embers">${points.map(([x, y], i) => `<path data-ember-root="${x} ${y}" d="m${x} ${y} ${i % 2 ? 1 : 2} -${3 + i % 4}" fill="none" stroke="${i % 3 ? '#f97c34' : '#ffe4a0'}" stroke-width="${i % 3 ? 1 : 1.5}" opacity="${.4 + i % 4 * .13}"/>`).join('')}</g>`
}

function skeleton() {
  return `<g class="rig-overlay" fill="none" stroke="#9de9d6" stroke-width="2">
    <path d="M540 423 488 460M540 423 592 460M540 423 540 620" stroke-dasharray="6 7"/>
    ${(['left', 'right'] as const).map(side => `<g transform="${side === 'right' ? 'translate(1080 0) scale(-1 1)' : ''}">
      <g transform="${side === 'right' ? 'rotate(3 488 460)' : ''}">
        <g data-rig-joint="${side}-shoulder" data-pivot="488 460">
          <path d="M488 460 389 384" stroke-dasharray="6 7"/>
          <circle cx="488" cy="460" r="6" fill="#0c1217"/>
          <g data-rig-joint="${side}-elbow" data-pivot="389 384">
            <path d="M389 384 280 340" stroke-dasharray="6 7"/>
            <circle cx="389" cy="384" r="6" fill="#0c1217"/>
            <g data-rig-joint="${side}-wrist" data-pivot="280 340">
              <path d="M280 340 108 146" stroke-dasharray="6 7"/>
              <circle cx="280" cy="340" r="6" fill="#0c1217"/>
            </g>
          </g>
        </g>
      </g>
    </g>`).join('')}
    <g stroke="none" fill="#c1f3e7" font-family="monospace" font-size="12"><text x="400" y="518">SHOULDER / ELBOW / WRIST</text><text x="554" y="643">TAIL ROOT</text></g>
    <circle cx="540" cy="620" r="6" fill="#0c1217"/>
  </g>`
}

export function createPhoenix(prefix: string) {
  return `<svg data-phoenix-art="" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-labelledby="${prefix}-title" aria-describedby="${prefix}-description">
    <title id="${prefix}-title">Cinderwing, an original ember-crowned phoenix</title>
    <desc id="${prefix}-description">A fierce crimson phoenix with charred feather layers, a hooked obsidian beak, and incandescent wing edges. Its body stays anchored as articulated wings beat slowly, feathers trail, and layered flames curl from its plumage.</desc>
    <style>[data-phoenix-art] .rig-overlay { display: none; }</style>
    <defs>
      <linearGradient id="cinder-feather-light" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop stop-color="#f9aa69" stop-opacity=".12"/><stop offset=".42" stop-color="#f68139" stop-opacity=".6"/><stop offset=".8" stop-color="#d84b22" stop-opacity=".17"/><stop offset="1" stop-color="#210f1a" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="cinder-feather-shade" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop stop-color="#0d0b14" stop-opacity=".85"/><stop offset=".5" stop-color="#180e18" stop-opacity=".15"/><stop offset=".85" stop-color="#ea582a" stop-opacity=".14"/><stop offset="1" stop-color="#fcb46d" stop-opacity=".3"/>
      </linearGradient>
      <linearGradient id="cinder-fire-core" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop stop-color="#fff5c3"/><stop offset=".4" stop-color="#ffe4a0"/><stop offset="1" stop-color="#ffb448" stop-opacity=".2"/>
      </linearGradient>
      <linearGradient id="cinder-fire-inner" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop stop-color="#ffe895"/><stop offset=".5" stop-color="#ffb044"/><stop offset="1" stop-color="#f16b22" stop-opacity=".15"/>
      </linearGradient>
      <linearGradient id="cinder-fire-fill" x1="0%" y1="100%" x2="0%" y2="0%">
        <stop stop-color="#ffb34e"/><stop offset=".3" stop-color="#f87b25" stop-opacity=".9"/><stop offset=".7" stop-color="#e24515" stop-opacity=".7"/><stop offset="1" stop-color="#9d201a" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="cinder-underwing" x1="265" y1="280" x2="414" y2="521" gradientUnits="userSpaceOnUse">
        <stop stop-color="#71211f"/><stop offset=".45" stop-color="#2a111b"/><stop offset="1" stop-color="#170e18"/>
      </linearGradient>
      <linearGradient id="cinder-body" x1="490" y1="458" x2="587" y2="610" gradientUnits="userSpaceOnUse">
        <stop stop-color="#b94a28"/><stop offset=".4" stop-color="#6e201f"/><stop offset="1" stop-color="#210f1b"/>
      </linearGradient>
      <linearGradient id="cinder-neck" x1="523" y1="333" x2="558" y2="470" gradientUnits="userSpaceOnUse">
        <stop stop-color="#ac492b"/><stop offset=".44" stop-color="#6b211f"/><stop offset="1" stop-color="#2d121c"/>
      </linearGradient>
      <linearGradient id="cinder-beak" x1="577" y1="337" x2="590" y2="360" gradientUnits="userSpaceOnUse">
        <stop stop-color="#b48b60"/><stop offset=".24" stop-color="#4f3530"/><stop offset=".56" stop-color="#1b151c"/><stop offset="1" stop-color="#0b0b13"/>
      </linearGradient>
      <radialGradient id="cinder-aura">
        <stop stop-color="#e0541d" stop-opacity=".18"/><stop offset=".47" stop-color="#a52521" stop-opacity=".065"/><stop offset="1" stop-color="#110c14" stop-opacity="0"/>
      </radialGradient>
      <filter id="cinder-ember-glow" x="-80%" y="-80%" width="260%" height="260%" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation="3"/>
      </filter>
    </defs>
    <ellipse class="aura" cx="540" cy="514" rx="420" ry="410" fill="url(#cinder-aura)"/>
    <g transform="translate(86.4 86.4) scale(.84)">
    <g class="phoenix-figure">
      ${tail()}
      ${wing('left')}
      ${wing('right')}
      ${feet()}
      <g data-part="shoulder-mantle">
        <path d="M515 446Q487 433 464 439Q472 473 491 497L518 489Z" fill="#41151f"/>
        <path d="M565 445Q594 432 615 441Q608 476 589 498L565 488Z" fill="#41151f"/>
        ${([-1, 1] as const).map(side => Array.from({ length: 6 }, (_, i) => feather({
          root: [540 + side * (28 + i * 4), 431 + i * 4],
          tip: [540 + side * (57 + i * 3), 467 + i * 6],
          width: 9, bend: side * 4, color: palette.covert[i % 4], detail: false,
        })).join('')).join('')}
      </g>
      ${torso()}
      ${head()}
    </g>
    ${embers()}
    ${skeleton()}
    </g>
  </svg>`.replaceAll('cinder-', `${prefix}-`)
}
