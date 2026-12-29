import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const gpu = process.argv[2] || 'auto'
const dir = 'reports/greek/'
await fs.mkdir(dir, { recursive: true })
const b = await chromium.launch({
  channel: process.env.CHROME_CHANNEL,
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const p = await b.newPage({ viewport: { width: 1064, height: 680 } })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error' || m.text().includes('lawn') || m.text().includes('unavailable'))
    console.log(m.text().slice(0, 140))
})
await p.addInitScript(() => {
  localStorage.setItem('bloomington.solo', 'yes')
})
try {
  await p.goto(base + '?study&place=BL991Q&gpu=' + gpu)
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 65000,
  })
  const snap = async (name, view) => {
    if (view) await p.evaluate((q) => walkStudy.jump(...q), view)
    await p.waitForTimeout(3500)
    const d = await p.evaluate(() => [
      document.getElementById('place').textContent,
      walkStudy.diagnostics().position,
      walkStudy.diagnostics().triangles,
    ])
    console.log(name, ...d)
    await p.screenshot({ path: dir + name + '-' + gpu + '.jpg', quality: 90 })
  }
  await snap('delta')
  const report = await p.evaluate(() => {
    const houses = walkStudy.housing.filter((h) => /^(Fraternity|Sorority)/.test(h.alias))
    const groups = walkStudy.scene.children.filter((o) => o.name.startsWith('Greek life'))
    return {
      houses: houses.length,
      groups: groups.length,
      missing: houses.filter((h) => !groups.some((o) => o.name.startsWith('Greek life · ' + h.name + ' · '))),
      activities: groups.map((o) => o.name),
      live: groups.filter((o) => o.visible).map((o) => [o.name, o.children.length]),
    }
  })
  console.log(report.houses,report.groups,report.missing)
  assert.equal(report.groups,report.houses)
  assert.equal(new Set(report.activities.map(a=>a.split(' · ').at(-1))).size,4)
  const pass=()=>p.evaluate(()=>{
   const yard=walkStudy.scene.children.find(o=>o.name.includes('Greek life · Delta Zeta'))
   return [yard.children.filter(c=>c.getObjectByName('head')).length, yard.children.at(-1).position.x]
  })
  const [players,start]=await pass()
  assert.equal(players,2)
  await p.waitForTimeout(780)
  assert.notEqual((await pass())[1],start)
  await snap('road', [1267.33, -1695.17, 310, 1])
  await snap('theta', [1270.8, -1690.9, 43, 6])
  await snap('front', [1283, -1704, 41, 6])
  const study=await p.evaluate(()=>walkStudy.housing.find(h=>h.name==='Phi Mu').view)
  await snap('study',study)
  assert.deepEqual(report.missing, [])
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
