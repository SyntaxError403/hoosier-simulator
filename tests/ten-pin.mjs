import assert from 'node:assert/strict'
import { scorecard, TenPin } from '../src/tenPin.ts'

for (const [rolls, points] of [
  [Array(20).fill(0), 0],
  [Array(12).fill(10), 300],
  [Array(21).fill(5), 150],
  [Array(20).fill(4), 80],
  [[10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1], 167],
  [[...Array(18).fill(0), 10, 4, 6], 20],
]) {
  const card = scorecard(rolls)
  assert.equal(card.points, points)
  assert.equal(card.over, true)
  assert.equal(card.frame, 10)
  assert.equal(card.totals.length, 10)
  assert.equal(scorecard(rolls.slice(0, -1)).over, false)
}
assert.equal(scorecard([10, 6]).points, 0)
assert.equal(scorecard([10, 6]).standing, 4)
assert.equal(scorecard([...Array(18).fill(0), 10, 4]).standing, 6)
assert.equal(scorecard([...Array(18).fill(0), 10, 10]).standing, 10)
assert.equal(scorecard([...Array(18).fill(0), 6, 4]).standing, 10)

function deliver(g, aim, fps) {
  g.roll(aim)
  for (let i = 0; i < 4 * fps && g.rolling; i++) g.update(1 / fps)
  assert.equal(g.rolling, false)
  if (!g.card.over) assert.equal(g.pins.length, g.card.standing)
}
for (const fps of [24, 30, 60, 120]) {
  const g = new TenPin()
  deliver(g, -0.63, fps)
  assert.equal(g.result, 'Gutter')
  deliver(g, 0.06, fps)
  assert.deepEqual(g.rolls, [0, 10])
  assert.equal(g.result, 'Spare!')
  assert.equal(g.card.frame, 2)
  deliver(g, 0, fps)
  assert.deepEqual(g.rolls, [0, 10, 7])
  deliver(g, 0, fps)
  assert.equal(g.card.frame, 3)
  for (let j = 0; j < 10; j++) deliver(g, 0.06, fps)
  assert.equal(g.card.over, true)
  assert.equal(g.card.points, 264)
  g.roll(0)
  assert.equal(g.rolling, false)
}
console.log('Ten-pin physics, gutter, strikes, spares and tenth-frame bonuses passed')
