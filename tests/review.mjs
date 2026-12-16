import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
try {
  const pg = await b.newPage({ viewport: { width: 1152, height: 760 } })
  const errors = []
  pg.on('pageerror', (e) => errors.push(e.message))
  pg.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await pg.goto('http://127.0.0.1:5190/reports/')
  await pg.waitForFunction(() => document.querySelector('#measure')?.textContent.includes('fps'))
  await pg.waitForFunction(() => document.querySelector('#streaming')?.textContent.includes('triangles'))
  await pg.getByRole('button', { name: 'Indirect light' }).click()
  await pg.waitForFunction(() => document.getElementById('right').naturalWidth === 1920)
  await pg.evaluate(async () => {
    await Promise.all(
      [...document.images].map((el) => {
        el.loading = 'eager'
        return el.decode()
      }),
    )
  })
  const videos = pg.locator('video')
  assert.ok((await videos.count()) >= 2)
  for (const clip of await videos.all()) {
    await clip.evaluate(async (v) => {
      v.muted = true
      await v.play()
    })
    await pg.waitForFunction((v) => v.currentTime > 0.15, await clip.elementHandle())
    await clip.evaluate((v) => v.pause())
  }
  await pg.getByText('Open free roam').click()
  await pg.waitForSelector('#boot[hidden]', { state: 'attached', timeout: 50000 })
  await pg.waitForTimeout(1100)
  await pg.keyboard.press('5')
  await pg.waitForFunction(() => document.querySelector('#place').textContent === 'IU Innovates')
  await pg.keyboard.press('m')
  await pg.waitForSelector('#atlas[open]')
  await pg.locator('#atlas input').fill('football field')
  await pg.locator('#atlas input').press('Enter')
  await pg.waitForFunction(() => document.querySelector('#place').textContent === 'Football field')
  await pg.keyboard.press('e')
  await pg.waitForFunction(() => document.querySelector('#place').textContent === 'Memorial Stadium')
  await pg.keyboard.press('m')
  await pg.waitForSelector('#atlas[open]')
  await pg.locator('#atlas input').fill('tailgate')
  await pg.locator('#atlas input').press('Enter')
  await pg.waitForSelector('#cornhole:visible')
  await pg.keyboard.press('2')
  await pg.waitForFunction(() => document.querySelector('#place').textContent === 'Sample Gates')
  assert.deepEqual(errors, [])
  console.log('Local review, video, dev build, shortcut views, map search and stadium exit passed')
} finally {
  await b.close()
}
