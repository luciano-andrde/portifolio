import {test,expect} from '@playwright/test'
for (const [url,experience] of [['/eds','3ds'],['/eds/','3ds'],['/EDS','3ds'],['/#eds','3ds'],['/eds#psp','3ds'],['/psp','psp'],['/gameboy','gameboy']]) {
  test(`${url} abre ${experience}`, async ({page}) => {
    await page.goto(url)
    await expect(page.locator(`[data-experience="${experience}"]`)).toBeVisible()
  })
}
