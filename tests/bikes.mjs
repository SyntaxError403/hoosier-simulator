import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

// Ride a pickup bike from Von Lee, then look at a town cyclist's
// AeroBib and an IUPD cruiser in traffic.
const dir = 'reports/bikes'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 720 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto((process.env.BASE_URL || 'http://localhost:5190/') + '?study')
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 80000,
  })
  const shot = (name) => page.screenshot({ path: `${dir}/${name}.jpg`, quality: 88 })
  const look = (x, z, tx, tz, tilt = -8) =>
    page.evaluate(
      ([x, z, tx, tz, tilt]) => walkStudy.jump(x, z, (Math.atan2(tx - x, -(tz - z)) * 180) / Math.PI, tilt),
      [x, z, tx, tz, tilt],
    )

  // Bike pickup.
  const parked = await page.evaluate(() => {
    const root = walkStudy.scene.getObjectByName('Scooter pickups')
    const bikes = root.children.filter((o) => o.name === 'Parked bike')
    const p = bikes.map((b) => b.position).sort((a, b) => Math.hypot(a.x + 78.4, a.z + 4.65) - Math.hypot(b.x + 78.4, b.z + 4.65))[0]
    const s = root.children
      .filter((o) => o.name === 'Parked scooter')
      .map((o) => o.position)
      .sort((a, b) => a.distanceTo(p) - b.distanceTo(p))[0]
    const d = Math.hypot(p.x - s.x, p.z - s.z)
    return { count: bikes.length, x: p.x, z: p.z, ux: (p.x - s.x) / d, uz: (p.z - s.z) / d }
  })
  assert.ok(parked.count >= 15, 'bikes at most pickups: ' + parked.count)
  await look(parked.x + parked.ux * 1.7, parked.z + parked.uz * 1.7, parked.x, parked.z, -18)
  await page.waitForTimeout(900)
  await shot('parked')
  const ride = page.locator('#rideScooter')
  await ride.getByText('Ride bike').waitFor({ timeout: 6000 })
  await page.keyboard.press('r')
  await page.waitForFunction(() => walkStudy.scene.getObjectByName('Bike handlebars').visible)
  await page.keyboard.down('w')
  await page.waitForFunction(() => walkStudy.diagnostics().speed > 7, null, { timeout: 8000 }).catch(() => {})
  const speed = await page.evaluate(() => walkStudy.diagnostics().speed)
  await shot('riding')
  await page.keyboard.up('w')
  assert.ok(speed > 2 && speed <= 8.3, 'bike speed ' + speed)
  await page.keyboard.down('Space')
  await page.waitForFunction(() => walkStudy.diagnostics().speed === 0)
  await page.keyboard.up('Space')
  await page.keyboard.press('r')
  // A short ride parks back on the rack; a longer one leaves it where you stop.
  await page.waitForFunction(() => !walkStudy.scene.getObjectByName('Bike handlebars').visible)
  await ride.getByText(/Resume ride|Ride bike|Ride scooter/).waitFor({ timeout: 6000 })

  // AeroBib on a town cyclist: stand behind them.
  await page.evaluate(() => walkStudy.jump(-24.4, 10, 0, -6))
  const rider = () => {
    let found
    walkStudy.scene.traverse((o) => {
      if (o.name === 'cyclist' && o.visible && o.parent?.name.startsWith('Little 500 practice') && !found) found = o
    })
    return found
  }
  // Wait until the rider is clear of the gate pillars, then follow from behind.
  await page.waitForFunction(
    (fn) => {
      const r = new Function('return ' + fn)()()
      return r && Math.abs(r.position.z) > 18 && Math.abs(r.position.z) < 60
    },
    rider.toString(),
    { timeout: 60000 },
  )
  for (let i = 0; i < 4; i++) {
    await page.evaluate((fn) => {
      const r = new Function('return ' + fn)()()
      const T = walkStudy.scene.position.constructor
      const p = r.getWorldPosition(new T()),
        f = r.getWorldDirection(new T())
      const x = p.x - f.x * 2.4,
        z = p.z - f.z * 2.4
      walkStudy.jump(x, z, (Math.atan2(p.x - x, -(p.z - z)) * 180) / Math.PI, -16)
    }, rider.toString())
    await page.waitForTimeout(90)
  }
  await shot('aerobib')

  // IUPD: scan busy streets until a cruiser is drawn nearby.
  const spots = [
    [-180, -40],
    [-600, -20],
    [-400, -30],
    [200, -260],
    [-700, -150],
    [100, -600],
  ]
  let cruiser
  for (const [x, z] of spots) {
    for (let turn = 0; turn < 360 && !cruiser; turn += 45) {
      await page.evaluate(([x, z, turn]) => walkStudy.jump(x, z, turn, -4), [x, z, turn])
      await page.waitForTimeout(700)
      cruiser = await page.evaluate(() => {
        const kit = walkStudy.scene.getObjectsByProperty('name', 'IUPD livery').find((k) => k.visible)
        if (!kit) return undefined
        const e = kit.matrix.elements
        return { x: e[12], z: e[14], fx: e[8], fz: e[10] }
      })
    }
    if (cruiser) break
  }
  assert.ok(cruiser, 'an IUPD cruiser appears in traffic')
  const n = Math.hypot(cruiser.fx, cruiser.fz)
  const [sx, sz] = [-cruiser.fz / n, cruiser.fx / n]
  await look(cruiser.x + sx * 7 + (cruiser.fx / n) * 4, cruiser.z + sz * 7 + (cruiser.fz / n) * 4, cruiser.x, cruiser.z, -6)
  await page.waitForTimeout(60)
  await shot('iupd')
  assert.deepEqual(errors, [])
  console.log('Bikes · ' + parked.count + ' pickups, top speed ' + speed.toFixed(1) + ' m/s · AeroBib · IUPD cruiser')
} finally {
  await browser.close()
}
