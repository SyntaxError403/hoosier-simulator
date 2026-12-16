import { chromium } from 'playwright'
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.on('pageerror', (e) => console.log('ERROR', e.message))
  page.on('console', (m) => {
    if (m.type() !== 'debug') console.log(m.type(), m.text().slice(0, 560))
  })
  await page.goto((process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study&gpu=' + (process.argv[2] || 'auto'))
  await page
    .waitForFunction(
      () => window.walkStudy || document.querySelector('#loading')?.textContent.includes('could not'),
      null,
      { timeout: 40000 },
    )
    .catch(() => {})
  console.log(await page.locator('#loading').innerText())
  await page.waitForTimeout(1400)
  console.log(await page.evaluate(() => window.walkStudy?.diagnostics()))
  await page.screenshot({ path: 'reports/' + (process.argv[3] || 'first') + '.jpg', quality: 94 })
  if (process.argv[4])
    for (const id of [1, 3, 4, 5]) {
      await page.keyboard.press(String(id))
      await page.waitForTimeout(550)
      await page.screenshot({ path: 'reports/' + process.argv[3] + id + '.jpg', quality: 94 })
    }
} finally {
  await browser.close()
}
