import { test, expect } from '@playwright/test'

test('Mini Boy portfolio has navigable sections and a disabled résumé', async ({ page }) => {
  await page.goto('/gameboy')
  for (const name of ['Projetos', 'Experiência acadêmica', 'Experiência profissional', 'Contato']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
  }
  for (const name of ['E-mail', 'GitHub', 'LinkedIn']) await expect(page.getByRole('link', { name, exact: true })).toHaveCount(2)
  for (const [name, href] of [['E-mail', 'mailto:lucianouskes@outlook.com'], ['GitHub', 'https://github.com/luciano-andrde'], ['LinkedIn', 'https://www.linkedin.com/in/luciano-andrade-filho/']]) {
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
