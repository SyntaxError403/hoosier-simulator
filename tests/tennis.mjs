import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
try {
  globalThis.fetch = async (path) => new Response(await readFile('public' + path))
  const { loadWorld } = await vite.ssrLoadModule('/src/world.ts')
  const { walkable, level } = await vite.ssrLoadModule('/src/site.ts')
  const { courts, courtAt, courtWorld, tennisView, inner, outer, halfWidth } =
    await vite.ssrLoadModule('/src/tennisSite.ts')
  const { TennisGame, targetScore } = await vite.ssrLoadModule('/src/tennisGame.ts')
  const world = await loadWorld()
  const can = (u, v) => {
    const { x, z } = courtWorld(u, v)
    return walkable(x, z)
  }
  const polygons = world.fields.filter((p) => p.length === 4 && courtAt(...p[0]))
  assert.equal(courts.length, 10)
  assert.equal(polygons.length, 10)
  assert(walkable(...tennisView))
  assert.equal(courtAt(...tennisView).id, 3)
  for (const court of courts) {
    const { x, z, u, v, y, id } = court
    const sign = Math.sign(v)
    const footprint = polygons.find(
      (p) => Math.hypot(...[0, 1].map((i) => p.reduce((s, q) => s + q[i], 0) / 4 - (i === 0 ? x : z))) < 0.2,
    )
    assert(footprint, 'Mapped outline ' + id)
    for (const corner of footprint) assert.equal(courtAt(...corner)?.id, id)
    assert(!walkable(x, z), 'net ' + id)
    assert(!can(u + 2, sign * inner))
    assert(!can(u, sign * outer))
    for (let d = 0; d < Math.abs(v) - 0.38; d += 0.15) assert(can(u, d * sign), 'entrance ' + id + ' at ' + d)
    for (const end of [-1, 1]) {
      for (const du of [-5.48, 0, 5.48]) {
        const pt = courtWorld(u + du, v + end * 11.88)
        assert(walkable(pt.x, pt.z))
        assert.equal(courtAt(pt.x, pt.z)?.id, id)
        assert(Math.abs(level(pt.x, pt.z) - y + 0.1) < 0.02)
      }
    }
  }
  for (let u = -halfWidth - 1; u <= halfWidth + 1; u += 0.12) assert(can(u, -1.2), 'through path ' + u)
  for (const rate of [12.5, 30, 60, 144]) {
    for (const strategy of ['corners', 'auto', 'early', 'miss']) {
      const cues = []
      const g = new TennisGame((cue) => cues.push(cue))
      const wins = strategy === 'corners' || strategy === 'auto'
      const tick = 1 / rate
      let t = 0
      while (g.phase !== 'over' && t < 140) {
        if (g.phase === 'ready') g.swing(0)
        if (g.phase === 'incoming') {
          if (strategy === 'early') g.swing(1)
          if (wins && g.canHit && g.bounced && g.ball.y > 0.34) {
            g.swing(strategy === 'auto' ? 0 : g.opponent > 0.91 ? -1 : 1)
            assert(g.committed)
            g.swing(-1)
          }
        }
        const z = g.ball.z
        g.advance(tick)
        if (g.phase === 'incoming' || g.phase === 'away') {
          assert(g.ball.y >= 0.06)
          if (z * g.ball.z < 0) assert(g.ball.y > 1.04, 'clear net')
          assert(Math.abs(g.landing.x) < 4.115)
          assert(Math.abs(g.landing.z) < (g.serve ? 6.4 : 11.885))
        }
        t += tick
      }
      assert.equal(g.phase, 'over', strategy + ' ' + rate)
      assert.equal(g.you, wins ? targetScore : 0)
      assert.equal(g.cpu, wins ? 0 : targetScore)
      assert.equal(cues.filter((c) => c === 'hit').length, cues.filter((c) => c === 'bounce').length)
      assert.equal(cues.filter((c) => c === (wins ? 'won' : 'lost')).length, targetScore)
      g.swing(0)
      assert.equal(g.phase, 'ready')
      assert.equal(g.cpu + g.you + g.rally, 0)
    }
  }
  console.log('Woodlawn · 10 surveyed courts, walkable gates, clear path and 16 matches at 12.5–144 fps')
} finally {
  globalThis.fetch = original
  await vite.close()
}
