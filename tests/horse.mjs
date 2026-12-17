import assert from 'node:assert/strict'
import { createServer } from 'vite'
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
try {
  const { HorseGame, createHorseSync } = await vite.ssrLoadModule('/src/horse.ts')
  const game = new HorseGame()
  game.shot(true)
  assert.equal(game.snapshot().active, 'opponent')
  game.shot(false)
  assert.equal(game.snapshot().letters.opponent, 'H')
  assert.equal(game.snapshot().active, 'you')
  for (let i = 0; i < 4; i++) { game.shot(true); game.shot(false) }
  assert.equal(game.snapshot().phase, 'finished')
  assert.equal(game.snapshot().letters.opponent, 'HORSE')
  assert.equal(game.reset().phase, 'choose')
  const listeners = new Set()
  const transport = {
    send(packet) { for (const listener of listeners) listener(packet); return true },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
  }
  const stateA = [], stateB = []
  const a = createHorseSync('srsc-court-1', 'a', transport, (s, remote) => stateA.push([s, remote]), 'b')
  const b = createHorseSync('srsc-court-1', 'b', transport, (s, remote) => stateB.push([s, remote]), 'a')
  await a.publish(game.shot(true))
  assert.equal(stateB.at(-1)[0].phase, 'copy')
  assert.equal(stateB.at(-1)[1], true)
  assert.equal(stateA.at(-1)[1], false)
  const before = stateB.length
  for (const listener of listeners) listener({ protocol: 'horse.v1', gameId: 'srsc-court-1', sender: 'outsider', seq: 99, snapshot: game.snapshot() })
  assert.equal(stateB.length, before, 'only the joined opponent can update this match')
  b.dispose(); a.dispose()
  console.log('Horse turn order and elimination passed')
} finally { await vite.close() }
