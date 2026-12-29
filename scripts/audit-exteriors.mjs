// Run from the project root. Checks geometry and survey coverage, not visual likeness.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { buildingFront } from '../src/streetData.ts'
import { ShapeUtils, Vector2 } from 'three'

const { buildings, roads } = JSON.parse(readFileSync('public/campus.json'))
const { fronts, ways } = JSON.parse(readFileSync('public/streets.json'))
if (ways !== roads.length || fronts.length !== buildings.length) throw Error('Stale street survey')
function ring(points) {
  const p = points.map(([x, z]) => new Vector2(x, z)).filter((v, i, a) => !i || !v.equals(a[i - 1]))
  if (p.length && p.at(-1).equals(p[0])) p.pop()
  if (ShapeUtils.area(p) > 0) p.reverse()
  return p
}
const rows = buildings.map((b, i) => {
  const p = ring(b.p.some(([x, z]) => x === -708.54 && z === 132.48) ? b.p.filter(([x]) => x > -706) : b.p)
  const area =
    Math.abs(ShapeUtils.area(p)) - (b.holes || []).reduce((a, h) => a + Math.abs(ShapeUtils.area(ring(h))), 0)
  const [edge, percent, style, street, mapped, clear, label] = buildingFront(b, fronts[i])
  const width = p[edge]?.distanceTo(p[(edge + 1) % p.length])
  const issues = []
  if (!(area > 0.005)) issues.push('invalid area')
  if (edge === -1 && !style) issues.push('no entrance required')
  else if (!(width > 0 && percent >= 0 && percent <= 100)) issues.push('invalid frontage')
  else if (style && width < 1.5) issues.push('short frontage')
  if (style === 2 && label && b.name && label !== b.name && label !== b.code && !b.name.startsWith(label))
    issues.push('compare tenant label')
  return {
    index: i,
    source: b.source,
    code: b.code || '',
    name: b.name,
    area: +area.toFixed(2),
    height: b.h || null,
    floors: b.floors || null,
    edge,
    width: width?.toFixed(2),
    percent,
    street: roads[street]?.name || '',
    mapped,
    clear,
    label,
    issues,
  }
})
mkdirSync('reports', { recursive: true })
writeFileSync('reports/exteriors-audit.json', JSON.stringify(rows, null, 2))
for (const group of [rows, rows.filter((r) => r.source === 'iu')]) {
  console.log({
    count: group.length,
    named: group.filter((r) => r.name).length,
    estimated: group.filter((r) => !r.height && !r.floors).length,
    mapped: group.filter((r) => r.mapped).length,
    issues: group.flatMap((r) => r.issues).reduce((n, k) => ({ ...n, [k]: (n[k] || 0) + 1 }), {}),
  })
}
if (rows.some((r) => r.issues.some((t) => t.startsWith('invalid')))) process.exitCode = 1
