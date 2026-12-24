import { test, expect } from '@playwright/test'

test('Mini Boy portfolio has navigable sections and a disabled résumé', async ({ page }) => {
  await page.goto('/gameboy')
  for (const name of ['Projetos', 'Experiência acadêmica', 'Experiência profissional', 'Contato']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
  }
  for (const name of ['E-mail', 'GitHub', 'LinkedIn']) await expect(page.getByRole('link', { name, exact: true })).toHaveCount(2)
  for (const [name, href] of [['E-mail', 'mailto:lucianouscs@outlook.com'], ['GitHub', 'https://github.com/luciano-andrde'], ['LinkedIn', 'https://www.linkedin.com/in/luciano-andrade-filho/']]) {
    for (const link of await page.getByRole('link', { name, exact: true }).all()) await expect(link).toHaveAttribute('href', href)
  }
  await expect(page.getByRole('button', { name: /currículo/i })).toHaveCount(2)
  await expect(page.locator('#academico')).toContainText('Experiência acadêmica')
  await expect(page.locator('#profissional')).toContainText('Experiência profissional')
  await expect(page.locator('#projetos .mini-project')).toHaveCount(4)
  await expect(page.locator('.mini-model canvas')).toBeAttached()
  await page.getByRole('link', { name: 'Ver projetos' }).click()
  await expect(page).toHaveURL(/#projetos$/)
})

test('reduced motion keeps the console still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/gameboy')
  await expect(page.locator('.mini-model')).toHaveCSS('animation-name', 'none')
})

test('small screens keep the projects heading visible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.goto('/gameboy')
  const title = await page.locator('#projects-title').boundingBox()
  expect(title!.x + title!.width).toBeLessThanOrEqual(320)
  const contactLink = page.locator('.mini-contact-menu').getByRole('link', { name: 'GitHub' })
  await contactLink.scrollIntoViewIfNeeded()
  await expect(contactLink).toBeInViewport()
  expect(await contactLink.evaluate(element => {
    const box = element.getBoundingClientRect()
    return element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))
  })).toBe(true)
})

test('contact hover highlights only the icon', async ({ page }) => {
  await page.goto('/gameboy')
  const link = page.locator('.mini-contact-menu').getByRole('link', { name: 'GitHub' })
  await link.hover()
  await expect(link.locator('svg')).toHaveCSS('outline-style', 'solid')
  await expect(link).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
})

test('title menu follows the arrow keys and opens a section', async ({ page }) => {
  await page.goto('/gameboy')
  const menu = page.getByRole('navigation', { name: 'Menu inicial' })
  await menu.getByRole('link', { name: 'Ver projetos' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('link', { name: 'Experiência' })).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await expect(menu.getByRole('link', { name: 'Contato' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#contato$/)
  await expect(page.getByRole('navigation', { name: 'Seções do portfólio' }).getByRole('link', { name: 'Contato' })).toHaveAttribute('aria-current', 'true')
})

test('menu sound stays off until requested', async ({ page }) => {
  await page.goto('/gameboy')
  const sound = page.getByRole('button', { name: 'Som do menu' })
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
})

test('projects appear as 3D cartridges when the shelf gets close', async ({ page }) => {
  await page.goto('/gameboy')
  await page.locator('#projetos').scrollIntoViewIfNeeded()
  await expect(page.locator('.mini-shelf[data-ready] canvas')).toBeVisible({ timeout: 20_000 })
})

test('career sections list every entry and the page ends at the footer', async ({ page }) => {
  await page.goto('/gameboy')
  for (const name of ['FAP Online', 'SuperGeeks S.A.']) await expect(page.locator('#profissional .mini-record', { hasText: name })).toBeVisible()
  await expect(page.locator('#academico .mini-record')).toHaveCount(1)
  await page.locator('.mini-contact-console').scrollIntoViewIfNeeded()
  await expect(page.locator('.mini-contact-model canvas')).toBeAttached()
  expect(await page.evaluate(() => document.documentElement.scrollHeight - document.querySelector('.mini-footer')!.getBoundingClientRect().bottom - scrollY)).toBeLessThanOrEqual(1)
})

test('the 3D canvas lets the pointer reach each cartridge', async ({ page }) => {
  await page.goto('/gameboy')
  await page.locator('#projetos').scrollIntoViewIfNeeded()
  await expect(page.locator('.mini-shelf[data-ready] canvas')).toBeVisible({ timeout: 20_000 })
  const cartridge = page.locator('.mini-cartridge').first()
  await cartridge.scrollIntoViewIfNeeded()
  expect(await cartridge.evaluate(element => {
    const box = element.getBoundingClientRect()
    return element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))
  })).toBe(true)
})

test('the page stays usable when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...rest])
    } as typeof original
  })
  await page.goto('/gameboy')
  await page.locator('#contato').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1500)
  await expect(page.getByRole('heading', { level: 1 })).toBeAttached()
  await expect(page.locator('.mini-cartridge').first()).toBeVisible()
  await expect(page.locator('.mini-contact-menu').getByRole('link', { name: 'GitHub' })).toBeVisible()
  await expect(page.locator('.mini-contact-flat')).toBeVisible()
})
