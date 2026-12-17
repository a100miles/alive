import { expect, test } from '@playwright/test'

test('neighboring and newly selected discs follow the pointer and remain selectable', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('alive-intro-seen', '1'))
  await page.goto('/music')
  const neighbor = page.locator('.archive-disc[data-release-id="dontwannabelikethis"]')
  await expect(neighbor).toBeVisible()

  // Find an exposed part of the projected disc, outside overlapping neighbors.
  const point = await neighbor.evaluate(disc => {
    const bounds = disc.getBoundingClientRect()
    for (let y = Math.max(0, bounds.top); y < Math.min(innerHeight, bounds.bottom); y += 8) {
      for (let x = Math.max(0, bounds.left); x < Math.min(innerWidth, bounds.right); x += 8) {
        if (document.elementFromPoint(x, y)?.closest('.archive-disc') === disc) return { x, y }
      }
    }
    return null
  })
  expect(point).not.toBeNull()
  await page.mouse.move(point!.x, point!.y)
  const plane = neighbor.locator('.disc-plane')
  await expect.poll(() => plane.evaluate(element => getComputedStyle(element).transform)).not.toBe('none')
  await expect(neighbor.locator('.disc-hover-contour')).toHaveCSS('opacity', '1')
  await page.mouse.click(point!.x, point!.y)
  await expect(neighbor).toHaveClass(/is-active/)
  await expect(page.locator('.release-introduction h2')).toHaveText('dontwannabelikethis')
  await expect(page).toHaveURL(/\/music$/)
  await page.waitForTimeout(800)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(600)
  const restingTransform = await plane.evaluate(element => getComputedStyle(element).transform)
  await neighbor.hover()
  await expect.poll(() => plane.evaluate(element => getComputedStyle(element).transform)).not.toBe(restingTransform)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.archive-disc.is-active')).toHaveAttribute('data-release-id', 'somebodynotanybody')
})

test('reduced motion keeps disc selection without pointer tilt', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => sessionStorage.setItem('alive-intro-seen', '1'))
  await page.goto('/music')
  await page.getByRole('button', { name: 'Next release', exact: true }).click()
  const disc = page.locator('.archive-disc.is-active')
  await expect(disc).toHaveAttribute('data-release-id', 'dontwannabelikethis')
  await disc.hover()
  await expect(disc.locator('.disc-plane')).toHaveCSS('transform', 'none')
})
