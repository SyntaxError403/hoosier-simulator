import assert from 'node:assert/strict'
import { PoolRack, radius } from '../src/poolPhysics.ts'
const settle = (rack, fps = 60) => {
  for (let i = 0; i < fps * 16 && rack.moving; i++) rack.tick(1 / fps)
  assert(!rack.moving, 'shot must settle')
  for (const b of rack.balls.filter((b) => !b.down)) assert(Math.abs(b.x) < 0.635 && Math.abs(b.z) < 1.27)
}
function breakShot(fps) {
  const p = new PoolRack()
  assert.equal(p.remaining, 15)
  assert(Math.abs(p.aim(0) - (1.27 - radius * 2)) < 0.001)
  assert(p.shoot(0, 0.87))
  assert(!p.shoot(2, 1))
  settle(p, fps)
  assert.equal(p.strokes, 1)
  assert(p.balls.filter((b) => b.down || b.z > -0.58).length > 3)
  return p.balls
}
assert.deepEqual(breakShot(30), breakShot(120))
const p = new PoolRack()
p.balls[0].z = 0
p.balls[1].z = 0.635
p.shoot(Math.PI / 2, 0.6)
settle(p)
assert(p.scratch && !p.balls[0].down && Math.abs(p.balls[0].x) > 2 * radius)
for (const sign of [-1, 1])
  for (const end of [-1, 0, 1]) {
    const game = new PoolRack()
    game.balls.slice(2).forEach((b) => (b.down = true))
    const cue = game.balls[0],
      target = game.balls[1]
    cue.x = 0.3 * sign
    cue.z = 0.6 * end
    target.x = 0.5 * sign
    target.z = 1 * end
    game.shoot(Math.atan2(0.2 * sign, -0.4 * end), 0.45)
    settle(game)
    assert.equal(game.remaining, 0)
    assert(!game.shoot(0, 1))
  }
console.log('Pool: break, six pockets, scratch, clear and frame-rate independence passed')
