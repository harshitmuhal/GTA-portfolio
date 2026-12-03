import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { createPhoenix, design } from '../src/graphics/phoenix'
import { frameCount, loopSeconds, phoenixPose } from '../src/graphics/phoenix-motion'

test('phoenix design opens directly, exposes its layers, and downloads as self-contained SVG', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto('/animations/phoenix')
  await expect(page.getByRole('heading', { name: 'Cinderwing.' })).toBeVisible()
  await expect(page.getByText('ORIGINAL SVG / LIVE ANIMATION', { exact: true })).toBeVisible()
  await expect(page.locator('canvas, .director-controls, .navigation')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('img', { name: 'Cinderwing, an original ember-crowned phoenix' })).toBeVisible()
  await page.getByRole('button', { name: 'Pause wingbeat' }).click()
  await page.getByRole('slider', { name: 'Wingbeat position' }).fill('0')
  await page.getByRole('radio', { name: 'Silhouette', exact: true }).check()
  await expect(page.locator('.phx-art-board')).toHaveAttribute('data-view', 'silhouette')
  await page.getByRole('radio', { name: 'Wing structure', exact: true }).check()
  await expect(page.locator('.rig-overlay')).toBeVisible()
  await page.getByRole('radio', { name: 'Artwork', exact: true }).check()
  await expect(page.locator('.rig-overlay')).not.toBeVisible()
  const resourceErrors = await page.locator('[data-phoenix-art]').evaluate(svg => {
    const ids = new Set([...svg.querySelectorAll('[id]')].map(element => element.id))
    const resources = [...svg.outerHTML.matchAll(/url\(#([^)]+)\)/g)].map(match => match[1])
    return resources.filter(resource => !ids.has(resource))
  })
  expect(resourceErrors).toEqual([])
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download design SVG' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('cinderwing-design-study.svg')
  const downloadPath = await download.path()
  if (!downloadPath) throw new Error('SVG download was not saved')
  const standalone = await page.context().newPage()
  await standalone.route('**/downloaded-phoenix.svg', async route => {
    await route.fulfill({ contentType: 'image/svg+xml', body: await readFile(downloadPath) })
  })
  await standalone.goto('/downloaded-phoenix.svg')
  await expect(standalone.locator('parsererror')).toHaveCount(0)
  await expect(standalone.locator('[data-phoenix-art]')).toBeVisible()
  await expect(standalone.locator('.rig-overlay')).not.toBeVisible()
  await standalone.close()
  await page.setViewportSize({ width: 320, height: 740 })
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320)
  await page.getByRole('link', { name: 'Back to the coast' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.locator('main > section.scene')).toHaveCount(4)
  expect(errors).toEqual([])
})

test('phoenix vector geometry is finite and resource IDs are isolated per instance', () => {
  const first = createPhoenix('first')
  const second = createPhoenix('second')
  expect(first).not.toMatch(/NaN|Infinity|undefined/)
  const ids = [...(first + second).matchAll(/\bid="([^"]+)"/g)].map(match => match[1])
  expect(new Set(ids).size).toBe(ids.length)
  for (let frame = 0; frame < frameCount; frame++) {
    const seconds = frame / design.intendedLoop.fps
    const pose = phoenixPose(seconds)
    const repeated = phoenixPose(seconds + loopSeconds)
    for (const key of Object.keys(pose) as (keyof typeof pose)[]) {
      expect(Number.isFinite(pose[key])).toBe(true)
      expect(pose[key]).toBeCloseTo(repeated[key], 10)
    }
  }
})

test('motion stays anchored and framed, seeks deterministically, and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/animations/phoenix')
  await expect(page.getByRole('button', { name: 'Play wingbeat' })).toBeVisible()
  const slider = page.getByRole('slider', { name: 'Wingbeat position' })
  await expect(page.locator('.phoenix-figure [data-joint]')).toHaveCount(6)
  await slider.fill('1000')
  const first = await page.locator('[data-joint="left-wrist"]').evaluate(element => getComputedStyle(element).transform)
  const fire = page.locator('[data-flame-layer="inner"]').first()
  const firstFire = await fire.evaluate(element => getComputedStyle(element).transform)
  await slider.fill('3000')
  const other = await page.locator('[data-joint="left-wrist"]').evaluate(element => getComputedStyle(element).transform)
  expect(first).not.toBe(other)
  expect(await fire.evaluate(element => getComputedStyle(element).transform)).not.toBe(firstFire)
  await slider.fill('1000')
  expect(await page.locator('[data-joint="left-wrist"]').evaluate(element => getComputedStyle(element).transform)).toBe(first)
  expect(await fire.evaluate(element => getComputedStyle(element).transform)).toBe(firstFire)
  const sweep = await page.locator('[data-phoenix-art]').evaluate((svg, { frames, fps }) => {
    const animations = svg.getAnimations({ subtree: true })
    const figure = svg.querySelector<SVGGraphicsElement>('.phoenix-figure')!
    const torso = svg.querySelector<SVGGraphicsElement>('[data-part="torso"]')!
    const initialBody = torso.getBoundingClientRect().toJSON()
    const frame = svg.getBoundingClientRect()
    let clipping: number | null = null
    let anchorError = 0
    let bodyMoved = false
    for (let index = 0; index <= frames; index++) {
      animations.forEach(animation => { animation.currentTime = index / fps * 1000 })
      const bounds = figure.getBoundingClientRect()
      if (bounds.left < frame.left + 3 || bounds.right > frame.right - 3 || bounds.top < frame.top + 3 || bounds.bottom > frame.bottom - 3) clipping ??= index
      bodyMoved ||= JSON.stringify(torso.getBoundingClientRect().toJSON()) !== JSON.stringify(initialBody)
      svg.querySelectorAll<SVGGraphicsElement>('[data-joint]').forEach(joint => {
        const [x, y] = joint.dataset.pivot!.split(' ').map(Number)
        const parent = joint.parentElement as unknown as SVGGraphicsElement
        const before = new DOMPoint(x, y).matrixTransform(parent.getScreenCTM()!)
        const after = new DOMPoint(x, y).matrixTransform(joint.getScreenCTM()!)
        anchorError = Math.max(anchorError, Math.hypot(before.x - after.x, before.y - after.y))
      })
    }
    return { clipping, bodyMoved, anchorError }
  }, { frames: frameCount, fps: design.intendedLoop.fps })
  expect(sweep.clipping).toBeNull()
  expect(sweep.bodyMoved).toBe(false)
  expect(sweep.anchorError).toBeLessThan(.01)
  await slider.fill('1000')
  await page.getByRole('radio', { name: 'Wing structure', exact: true }).check()
  const overlayError = await page.locator('[data-phoenix-art]').evaluate(svg => {
    let error = 0
    svg.querySelectorAll<SVGGraphicsElement>('[data-joint]').forEach(joint => {
      const overlay = svg.querySelector<SVGGraphicsElement>(`[data-rig-joint="${joint.dataset.joint}"]`)!
      const [x, y] = joint.dataset.pivot!.split(' ').map(Number)
      const actual = new DOMPoint(x, y).matrixTransform(joint.getScreenCTM()!)
      const guide = new DOMPoint(x, y).matrixTransform(overlay.getScreenCTM()!)
      error = Math.max(error, Math.hypot(actual.x - guide.x, actual.y - guide.y))
    })
    return error
  })
  expect(overlayError).toBeLessThan(.01)
  await page.getByRole('button', { name: 'Play wingbeat' }).click()
  await expect(page.getByRole('button', { name: 'Pause wingbeat' })).toBeVisible()
  await expect.poll(() => page.locator('[data-joint="left-wrist"]').evaluate(element => getComputedStyle(element).transform)).not.toBe(first)
  await page.getByRole('button', { name: 'Pause wingbeat' }).click()
  const stopped = await page.locator('[data-joint="left-wrist"]').evaluate(element => getComputedStyle(element).transform)
  await page.waitForTimeout(120)
  expect(await page.locator('[data-joint="left-wrist"]').evaluate(element => getComputedStyle(element).transform)).toBe(stopped)
})
