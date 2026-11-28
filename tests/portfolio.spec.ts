import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function openWorld(page: Page) {
  await page.goto('/')
  await expect(page.locator('canvas')).toHaveAttribute('data-engine', 'webgl', { timeout: 25_000 })
  await expect(page.locator('canvas')).toHaveAttribute('data-world-time', /\d+\.\d+/, { timeout: 25_000 })
}

async function goToScene(page: Page, id: string) {
  await page.locator(`#${id}`).evaluate(element => window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top + 35))
  await page.waitForTimeout(1400)
}

test('real-time city, four scenes, verified content, and working contact links', async ({ page, request }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await openWorld(page)
  await page.waitForTimeout(7000)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('HARSHITMUHAL.')
  await expect(page.locator('main > section.scene')).toHaveCount(4)
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', await page.evaluate(() => window.innerWidth))
  if (process.env.CAPTURE_SCENES) await page.screenshot({ path: info.outputPath('01-arrival.png'), scale: 'css' })
  for (const id of ['world', 'profile', 'arsenal', 'contact']) {
    await goToScene(page, id)
    await expect(page.locator(`#${id} h2`).first()).toBeVisible()
    if (process.env.CAPTURE_SCENES) await page.screenshot({ path: info.outputPath(`${id}.png`), scale: 'css' })
  }
  await expect(page.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/harshitmuhal')
  await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', 'https://www.linkedin.com/in/harshitmuhal/')
  await expect(page.getByRole('link', { name: 'hrshtmuhal8@gmail.com' })).toHaveAttribute('href', 'mailto:hrshtmuhal8@gmail.com')
  const resume = await request.get('/Harshit-Muhal-Resume.pdf')
  expect(resume.ok()).toBeTruthy()
  expect((await resume.body()).subarray(0, 4).toString()).toBe('%PDF')
  expect(errors).toEqual([])
})

test('camera travels between districts and automatic tour can be stopped', async ({ page }) => {
  await openWorld(page)
  const camera = page.locator('canvas')
  const before = await camera.getAttribute('data-camera')
  await goToScene(page, 'world')
  const after = await camera.getAttribute('data-camera')
  expect(before).not.toBe(after)
  const z = Number(after!.split(',')[2])
  expect(z).toBeLessThan(80)
  await page.getByRole('button', { name: 'AUTO TOUR', exact: true }).click()
  await expect(page.getByRole('button', { name: 'STOP TOUR' })).toHaveAttribute('aria-pressed', 'true')
  await page.waitForTimeout(1800)
  await page.getByRole('button', { name: 'STOP TOUR' }).click()
  await expect(page.locator('.portfolio')).not.toHaveClass(/is-touring/)
  const scroll = await page.evaluate(() => window.scrollY)
  await page.waitForTimeout(450)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - scroll)).toBeLessThan(3)
})

test('arsenal responds to keyboard selection with the actual resume skills', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openWorld(page)
  await goToScene(page, 'arsenal')
  const cloud = page.getByRole('tab', { name: /Cloud & infrastructure/ })
  await cloud.click()
  await expect(cloud).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel')).toContainText('Azure Functions')
  await cloud.press('ArrowDown')
  await expect(page.getByRole('tab', { name: /Backend engineering/ })).toBeFocused()
  await expect(page.getByRole('tabpanel')).toContainText('C#')
  await page.keyboard.press('End')
  await expect(page.getByRole('tabpanel')).toContainText('Managed Identities')
  await page.keyboard.press('Home')
  await expect(page.getByRole('tabpanel')).toContainText('Semantic Kernel')
  if (info.project.name === 'mobile') {
    await expect(page.locator('.game-hud')).not.toBeVisible()
    await page.locator('.skill-evidence').evaluate(element => element.scrollIntoView({ block: 'center' }))
    await expect(page.locator('.skill-evidence')).toBeInViewport()
  }
})

test('reduced motion stops world simulation and narrow screens preserve the title', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openWorld(page)
  await expect(page.locator('.name-delivery')).toHaveAttribute('data-delivery', 'skipped')
  await expect(page.locator('.delivery-rig')).not.toBeVisible()
  const canvas = page.locator('canvas')
  const time = await canvas.getAttribute('data-world-time')
  await page.waitForTimeout(500)
  expect(await canvas.getAttribute('data-world-time')).toBe(time)
  await expect(page.getByRole('button', { name: 'Enable ambient motion' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Enable ambient motion' }).click()
  await expect(page.locator('.delivery-rig')).not.toBeVisible()
  await expect.poll(() => canvas.getAttribute('data-world-time')).not.toBe(time)
  await page.getByRole('button', { name: 'Pause ambient motion' }).click()
  await goToScene(page, 'profile')
  await expect(page.locator('.speedometer strong')).toHaveText('000')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.setViewportSize({ width: 320, height: 740 })
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320)
  const textRight = await page.locator('h1 > span').first().evaluate(element => {
    const range = document.createRange()
    range.selectNodeContents(element)
    return range.getBoundingClientRect().right
  })
  expect(textRight).toBeLessThanOrEqual(320)
})

test('helicopter delivers the real title, departs, replays, and skips without moving the final lettering', async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await openWorld(page)
    const delivery = page.locator('.name-delivery')
    await expect(delivery).toHaveAttribute('data-delivery', 'complete', { timeout: 20_000 })
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('.delivery-rig')).not.toBeVisible()
    const finalPosition = (await page.locator('h1').boundingBox())!
    await page.getByRole('button', { name: 'Replay coastal fly-in' }).click()
    await expect(delivery).toHaveAttribute('data-delivery', /approach|hover/)
    await expect(page.locator('.delivery-rig')).toBeVisible()
    if (process.env.CAPTURE_DELIVERY) {
      await expect(delivery).toHaveAttribute('data-delivery', 'hover', { timeout: 10_000 })
      await page.screenshot({ path: info.outputPath('helicopter-hover.png'), scale: 'css' })
    }
    await expect(delivery).toHaveAttribute('data-delivery', 'complete', { timeout: 20_000 })
    const replayPosition = (await page.locator('h1').boundingBox())!
    expect(Math.abs(finalPosition.x - replayPosition.x)).toBeLessThan(1)
    expect(Math.abs(finalPosition.y - replayPosition.y)).toBeLessThan(1)
    await goToScene(page, 'world')
    await page.getByRole('button', { name: 'Replay coastal fly-in' }).click()
    await expect(delivery).toHaveAttribute('data-delivery', /approach|hover/)
    await page.mouse.wheel(0, 10)
    await expect(delivery).toHaveAttribute('data-delivery', 'skipped')
    await expect(page.locator('.delivery-rig')).not.toBeVisible()
    await expect(page.locator('h1')).toBeVisible()
    expect(errors).toEqual([])
  })

test('city uses crisp pixel density within its device-specific rendering budget', async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openWorld(page)
    const dimensions = await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => ({
      width: canvas.width, height: canvas.height, cssWidth: canvas.clientWidth,
      density: Number(canvas.dataset.renderScale),
    }))
    expect(dimensions.width / dimensions.cssWidth).toBeGreaterThanOrEqual(1)
    expect(dimensions.width * dimensions.height).toBeLessThanOrEqual(4_010_000)
    if (info.project.name === 'mobile') expect(dimensions.density).toBe(1.5)
})

test('drive mode accelerates, steers, and exits back to the portfolio', async ({ page }, info) => {
  await openWorld(page)
  await page.getByRole('button', { name: /DRIVE MODE/ }).click()
  await expect(page.locator('.portfolio')).toHaveClass(/is-driving/)
  await expect(page.locator('.game-hud')).toBeVisible()
  await page.waitForTimeout(1400)
  const camera = page.locator('canvas')
  const start = (await camera.getAttribute('data-camera'))!.split(',').map(Number)
  if (info.project.name === 'mobile') {
    const throttle = page.getByRole('button', { name: 'Accelerate', exact: true })
    const box = (await throttle.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.waitForTimeout(1300)
    await page.mouse.up()
  } else {
    await page.keyboard.down('w')
    await page.waitForTimeout(1300)
    await page.keyboard.up('w')
  }
  const end = (await camera.getAttribute('data-camera'))!.split(',').map(Number)
  expect(end[2]).toBeLessThan(start[2] - 1)
  expect(Number(await page.locator('.speedometer strong').textContent())).toBeGreaterThan(5)
  if (info.project.name === 'desktop') {
    await page.keyboard.down('d')
    await expect.poll(async () => Number((await camera.getAttribute('data-vehicle'))!.split(',')[0])).toBeGreaterThan(.3)
    await page.keyboard.up('d')
    await page.keyboard.press('Escape')
  } else await page.getByRole('button', { name: 'EXIT DRIVE', exact: true }).click()
  await expect(page.locator('.portfolio')).not.toHaveClass(/is-driving/)
  await expect(page.locator('main')).toBeVisible()
})

test('navigation reaches the correct dossier and nested contact finale', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openWorld(page)
  if (info.project.name === 'mobile') await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'The engineer', exact: true }).click()
  await expect(page).toHaveURL(/#profile$/)
  await expect(page.getByRole('heading', { name: /THE MIND/ })).toBeInViewport()
  await expect(page.locator('.chapter-rail a[href="#profile"]')).toHaveAttribute('aria-current', 'location')
  if (info.project.name === 'mobile') await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'Make contact', exact: true }).click()
  await expect(page).toHaveURL(/#contact$/)
  await expect(page.getByRole('link', { name: 'Download resume' })).toBeInViewport()
})

test('larger typography fits every scene and keeps controls clear on compact screens', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openWorld(page)
  const initialViewport = page.viewportSize()!
  const compact = info.project.name === 'mobile' ? { width: 320, height: 740 } : { width: 1024, height: 700 }
  for (const viewport of [initialViewport, compact]) {
    await page.setViewportSize(viewport)
    for (const id of ['arrival', 'world', 'profile', 'arsenal', 'contact']) {
      await goToScene(page, id)
      const content = page.locator(id === 'arsenal' ? '.arsenal-content' : `#${id} .panel-content`).first()
      const bounds = await content.boundingBox()
      expect(bounds!.x).toBeGreaterThanOrEqual(0)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width)
      const overflow = await content.evaluate(element => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        let node: Node | null
        while ((node = walker.nextNode())) {
          if (!node.textContent?.trim() || node.parentElement?.closest('[aria-hidden="true"]')) continue
          const range = document.createRange()
          range.selectNodeContents(node)
          const box = range.getBoundingClientRect()
          if (box.width > 0 && (box.left < 0 || box.right > window.innerWidth)) return true
        }
        return false
      })
      expect(overflow, `${id} content overflows at ${viewport.width}px`).toBe(false)
      if (id === 'arrival') {
        const actions = (await page.locator('.hero-actions').boundingBox())!
        const controls = (await page.locator('.director-controls').boundingBox())!
        expect(actions.y + actions.height).toBeLessThan(controls.y)
        if (await page.locator('.game-hud').isVisible()) {
          expect(actions.y + actions.height).toBeLessThan((await page.locator('.game-hud').boundingBox())!.y)
        }
      }
      if (['world', 'profile', 'arsenal'].includes(id)) {
        const clearance = await content.evaluate(element => {
          const scene = element.closest('.scene-run')!
          return scene.getBoundingClientRect().bottom - element.getBoundingClientRect().bottom
        })
        expect(clearance, `${id} content overlaps its next scene`).toBeGreaterThanOrEqual(0)
      }
      if (process.env.CAPTURE_TYPE && viewport === initialViewport && ['arrival', 'profile', 'arsenal', 'contact'].includes(id)) {
        await page.screenshot({ path: info.outputPath(`readable-${id}.png`), scale: 'css' })
      }
    }
    const controls = await page.locator('.director-controls').boundingBox()
    expect(controls!.x).toBeGreaterThanOrEqual(0)
    expect(controls!.x + controls!.width).toBeLessThanOrEqual(viewport.width)
    for (const button of await page.locator('.director-controls > button').all()) {
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    await page.getByRole('link', { name: 'Download resume' }).scrollIntoViewIfNeeded()
    await expect(page.getByRole('link', { name: 'Download resume' })).toBeInViewport()
    await page.getByRole('link', { name: 'Download resume' }).click({ trial: true })
  }
})

test('hero chapter clears the fixed status line on short and wide viewports', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openWorld(page)
  await page.evaluate(() => document.fonts.ready)
  const viewports = info.project.name === 'desktop'
    ? [{ width: 1920, height: 800 }, { width: 1366, height: 768 }, { width: 1920, height: 761 }, { width: 1280, height: 600 }]
    : [{ width: 390, height: 664 }, { width: 320, height: 740 }]
  for (const viewport of viewports) {
    await page.setViewportSize(viewport)
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect.poll(async () => {
      const status = (await page.locator('.world-status').boundingBox())!
      const chapter = (await page.locator('.hero-content .chapter-kicker').boundingBox())!
      return chapter.y - status.y - status.height
    }, { message: `Header and chapter collide at ${viewport.width}x${viewport.height}` }).toBeGreaterThanOrEqual(12)
    const actions = (await page.locator('.hero-actions').boundingBox())!
    const controls = (await page.locator('.director-controls').boundingBox())!
    expect(actions.y + actions.height).toBeLessThan(controls.y)
    if (process.env.CAPTURE_HEADER && viewport === viewports[0]) {
      await page.screenshot({ path: info.outputPath('hero-header-clearance.png'), scale: 'css' })
    }
  }
})

test('unavailable WebGL retains the illustrated portfolio without broken controls', async ({ page }) => {
  await page.addInitScript(`const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl'||type==='webgl2')return null;return original.call(this,type,...args)}`)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('canvas')).toHaveAttribute('data-engine', 'svg-fallback')
  await expect(page.locator('canvas')).toHaveAttribute('data-engine-error', 'WebGL unavailable', { timeout: 15_000 })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('button', { name: /DRIVE MODE/ })).toHaveCount(0)
  await goToScene(page, 'contact')
  await expect(page.getByRole('link', { name: 'hrshtmuhal8@gmail.com' })).toBeInViewport()
})
