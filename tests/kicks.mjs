import assert from 'node:assert/strict'
import { Kick, challenge, goal, goalResult, kickPower, startZ, yard } from '../src/kickingPhysics.ts'

function kick(spot, aim, power, dt = 1 / 60) {
  const ball = new Kick(spot, aim, power)
  while (!ball.result) {
    ball.update(dt)
    assert.ok(ball.age < 5)
  }
  const result = ball.result
  const scoringTime = ball.resolvedAt
  for (let i = 0; i < 90; i++) ball.update(0.05)
  assert.equal(ball.result, result)
  assert.equal(ball.resolvedAt, scoringTime)
  assert.equal(ball.visible, false)
  return ball
}

assert.equal(kickPower(0), 0)
assert.equal(kickPower(1.35), 1)
assert.equal(kickPower(2.7), 0)
assert.equal(goalResult(goal.half, 8, 0.1), 'Upright')
assert.equal(goalResult(0, goal.bar, 0.1), 'Crossbar')
assert.equal(goalResult(0, goal.top + 1, 0.1), 'Good')
assert.equal(goalResult(goal.half + 1, goal.top + 1, 0.1), 'Wide right')

for (const [index, spot] of challenge.entries()) {
  const aim = [0, -0.5, 1, 2.25, -3.5][index]
  assert.ok(Math.abs(startZ(spot) - goal.z - spot.yards * yard) < 1e-6)
  for (const power of [spot.green, 1]) {
    const slow = kick(spot, aim, power, 0.08)
    const fast = kick(spot, aim, power, 1 / 144)
    assert.equal(slow.result, 'Good')
    assert.equal(fast.result, 'Good')
    assert.equal(fast.resolvedAt, slow.resolvedAt)
    assert.equal(fast.x, slow.x)
  }
  assert.equal(kick(spot, aim, 0.08).result, 'Short')
}
const first = challenge[0]
assert.equal(kick(first, 0, kickPower(0.9)).result, 'Good')
assert.equal(kick(first, 0, 0.38).result, 'Too low')
assert.equal(kick(first, 0, 0.4).result, 'Crossbar')
assert.equal(kick(first, -2.82, 0.6).result, 'Upright')
assert.equal(kick(first, -5, 0.6).result, 'Wide left')
assert.equal(kick(first, 5, 0.6).result, 'Wide right')
assert.equal(kick(challenge[4], 0, 1).result, 'Wide right')
assert.equal(kick({ ...challenge[4], wind: 0 }, 0, 1).result, 'Good')
console.log('Field goals · five distances, wind, short, wide, post and bar impacts at 12.5–144 fps')
