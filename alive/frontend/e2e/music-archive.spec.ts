import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('alive-intro-seen', '1'))
  await page.goto('/music')
  await expect(page.locator('.archive-disc.is-active')).toBeVisible({ timeout: 20_000 })
})

test('wheel steps, release index, keyboard, and history preserve the chosen disc', async ({ page }) => {
  const disc = page.locator('.archive-disc.is-active')
  await page.mouse.move(720, 450)
  await page.mouse.wheel(0, 100)
  await expect(disc).toHaveAttribute('data-release-id', 'dontwannabelikethis')
  await page.locator('.release-index > button').click()
  await page.locator('.release-index li button').nth(2).click()
  await expect(disc).toHaveAttribute('data-release-id', 'somebodynotanybody')
  await expect(page.locator('.release-index > button')).toBeFocused()
  await disc.press('Enter')
  await expect(page).toHaveURL(/#somebodynotanybody$/)
  await expect(page.locator('.notes-title')).toBeFocused()
  await expect(page.locator('.release-player')).toHaveCount(0)
  await page.locator('.following-release').click()
  await expect(page).toHaveURL(/#sunrise$/)
  await expect(page.locator('.notes-title')).toBeFocused()
  await page.goBack()
  await expect(disc).toBeFocused()
  await expect(disc).toHaveAttribute('data-release-id', 'sunrise')
  await page.mouse.move(720, 450)
  await page.mouse.wheel(0, 280)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
})

test('Escape cancels the transition and switching to reduced motion completes it', async ({ page }) => {
  const disc = page.locator('.archive-disc.is-active')
  await page.clock.install()
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100))
  await disc.press('Enter')
  await expect(page.locator('.music-scene')).toHaveAttribute('inert', '')
  await page.keyboard.press('Escape')
  await page.clock.runFor(100)
  await expect(disc).toBeFocused()
  await disc.press('Enter')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.resume()
  await expect(page.locator('.notes-title')).toBeFocused()
  await expect(page).toHaveURL(/#020226$/)
  await page.keyboard.press('Escape')
  await expect(disc).toBeFocused()
  await expect(disc.locator('path').first()).toHaveCSS('animation-name', 'none')
})

test('a wheel turn accelerates and settles near the recorded A24 hub positions', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.clock.install()
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100))
  const incoming = page.locator('.archive-disc').nth(1)
  const centerOffset = () => incoming.evaluate(disc => new DOMMatrix(getComputedStyle(disc).transform).m41)
  const initial = await centerOffset()
  await page.locator('.disc-stage').dispatchEvent('wheel', { deltaY: 100 })
  let previous = 0
  const samples = []
  for (const [ms, reference] of [[48, .17], [176, .72], [304, .91], [432, .98], [800, 1]]) {
    await page.clock.runFor(ms - previous)
    const progress = 1 - await centerOffset() / initial
    samples.push({ ms, progress })
    expect(Math.abs(progress - reference)).toBeLessThan(.08)
    previous = ms
    if (ms === 176) await page.screenshot({ path: testInfo.outputPath('glide.png') })
  }
  await testInfo.attach('Projected hub travel', { body: JSON.stringify(samples), contentType: 'application/json' })
  await page.clock.resume()
})

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  test('a swipe selects, a tap opens, playback requires a separate tap', async ({ page }) => {
    const touch = await page.context().newCDPSession(page)
    for (const x of [285, 250, 200, 160, 130, 115]) {
      await touch.send('Input.dispatchTouchEvent', {
        type: x === 285 ? 'touchStart' : 'touchMove',
        touchPoints: [{ x, y: 410 }],
      })
    }
    await page.waitForTimeout(125)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    const disc = page.locator('.archive-disc.is-active')
    await expect(disc).toHaveAttribute('data-release-id', 'dontwannabelikethis')
    await expect(page).toHaveURL(/\/music$/)
    await disc.tap()
    await expect(page).toHaveURL(/#dontwannabelikethis$/)
    await expect(page.locator('.release-player')).toHaveCount(0)
    await page.locator('.release-play').tap()
    await expect(page.locator('.now-playing')).toHaveText('Playing: dontwannabelikethis')
    await page.locator('.notes-return').tap()
    await expect(disc).toBeFocused()
    await expect(page.locator('.disc-actions button').first()).toHaveText('Pause')
    await page.locator('.disc-actions button').first().tap()
    await expect(page.locator('.disc-actions button').first()).toHaveText('Resume')
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390)
  })

  test('active contours animate on touch, vertical disc swipes select and outside swipes scroll', async ({ page }, testInfo) => {
    const disc = page.locator('.archive-disc.is-active')
    const path = disc.locator('.disc-hover-contour path').first()
    expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true)
    await expect(path).toHaveCSS('animation-name', 'contour-touch-orbit')
    const rotation = () => path.evaluate(el => getComputedStyle(el).transform)
    const initialRotation = await rotation()
    await expect.poll(rotation).not.toBe(initialRotation)
    await page.screenshot({ path: testInfo.outputPath('mobile-disc.png') })

    const touch = await page.context().newCDPSession(page)
    const swipeUp = async (x: number, startY: number) => {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: startY }] })
      for (const distance of [25, 60, 100, 150, 175]) {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: startY - distance }] })
      }
      await page.waitForTimeout(125)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    const bounds = (await disc.boundingBox())!
    await swipeUp(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
    await expect(disc).toHaveAttribute('data-release-id', 'dontwannabelikethis')
    await expect(path).toHaveCSS('animation-name', 'contour-touch-orbit')
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await expect(page).toHaveURL(/\/music$/)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(path).toHaveCSS('animation-name', 'none')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(path).toHaveCSS('animation-name', 'contour-touch-orbit')
    await swipeUp(20, 600)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
    await expect(disc).toHaveAttribute('data-release-id', 'dontwannabelikethis')
  })
})
