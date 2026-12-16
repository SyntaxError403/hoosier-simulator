import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { gameAt, gameLength, playLength, whistle } = await server.ssrLoadModule('/src/footballPlays.ts')
  const { spectatorAccess, sidelineView } = await server.ssrLoadModule('/src/sideline.ts')
  const {
    field: [x, z],
  } = await server.ssrLoadModule('/src/site.ts')
  assert(spectatorAccess(...sidelineView))
  for (const sign of [-1, 1]) {
    assert(!spectatorAccess(x + sign * 24, z))
    assert(spectatorAccess(x + sign * 27, z))
    assert(!spectatorAccess(x + sign * 29.66, z - 14))
    assert(spectatorAccess(x + sign * 29.66, z + 10))
    assert(spectatorAccess(x, z + sign * 58))
  }
  const quarters = new Set(),
    plays = new Set()
  let points = [0, 0],
    maxHeight = 0
  for (let t = 0; t < gameLength; t += playLength) {
    const start = gameAt(t)
    assert.deepEqual(start, gameAt(t + gameLength))
    assert.deepEqual(points, start.points)
    const end = gameAt(t + whistle + 1.5)
    if (end.td) points[start.home ? 0 : 1] += 7
    assert.deepEqual(points, end.points)
    assert(start.down >= 1 && start.down <= 4 && start.distance > 0 && start.distance <= 10)
    assert.equal(start.players.length, 22)
    const next = gameAt(t + playLength)
    const prev = gameAt(t + playLength - 0.001)
    for (const { id, x, z } of prev.players) {
      assert(Math.hypot(next.players[id].x - x, next.players[id].z - z) < 0.001)
    }
    if (!end.td && end.result !== 'Turnover on downs' && t + playLength < gameLength) {
      assert.equal(start.home, next.home)
      assert.equal(next.down, end.result === 'First down' ? 1 : start.down + 1)
    }
    quarters.add(start.quarter)
    for (let i = 0; i < playLength * 10; i++) {
      const frame = gameAt(t + i / 10)
      plays.add(frame.play)
      assert(frame.clock <= 900 && frame.clock >= 0)
      const { ball, players } = frame
      assert(Math.abs(ball.x) < 24.4 && Math.abs(ball.z) < 55 && ball.y > 0)
      maxHeight = Math.max(maxHeight, ball.y)
      for (const p of players) {
        assert(
          Math.abs(p.x) < 24.4 && Math.abs(p.z) < 55 && Number.isFinite(p.yaw + p.speed),
          JSON.stringify({ p, t, i }),
        )
      }
    }
  }
  assert(maxHeight > 5)
  assert.deepEqual([...quarters], [1, 2, 3, 4])
  for (const call of [
    'Incomplete',
    'Turnover on downs',
    'Touchdown',
    'Rush',
    'Pass in flight',
    'Complete',
    'Final',
  ])
    assert(plays.has(call), call)
  assert(points.every((n) => n > 0))
  console.log(
    'Football',
    gameLength / playLength,
    'plays',
    points,
    'all four quarters and spectator boundaries passed',
  )
} finally {
  await server.close()
}
