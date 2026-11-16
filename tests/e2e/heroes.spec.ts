import { test, expect } from '@playwright/test'
for (const experience of [{path:'/gameboy', name:'gameboy'}, {path:'/psp', name:'psp'}, {path:'/eds', name:'3ds'}]) {
  for (const viewport of [{width:1200,height:800},{width:390,height:844},{width:844,height:390}]) {
    test(`${experience.name} hero ${viewport.width}`, async ({page},info) => {
      await page.setViewportSize(viewport)
      await page.goto(experience.path)
      await expect(page.locator(`[data-experience="${experience.name}"]`)).toBeVisible()
      await expect(page.getByRole('heading',{level:1})).toContainText('Luciano')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
      await expect(page.getByRole('link',{name:/voltar ao início/i})).toHaveAttribute('href','/')
      if (experience.name !== 'gameboy') await expect(page.locator('main section')).toHaveCount(1)
      await page.screenshot({path:info.outputPath('hero.png')})
    })
  }
}
