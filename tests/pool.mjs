import assert from 'node:assert/strict'
import { TableMatch, readSeat, poolLimit } from '../src/tableMatch.ts'
import { poolAt, vidTables } from '../src/poolSite.ts'
import { PoolRack, radius, PoolDuel, packShot } from '../src/poolPhysics.ts'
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

assert.equal(vidTables.length, 6)
for (const [i, { x, z }] of vidTables.entries()) {
  assert.equal(poolAt(x, 4, z + 1.9), i + 1)
  assert.equal(poolAt(x, 0, z), 0)
}
assert.equal(poolAt(0, 4, -16), 0)
assert.equal(poolAt(2.1, 4, -19), 3)
assert.equal(poolAt(2.04, 4, -19), 1)

function sit(n) {
  const a = new TableMatch()
  a.sync(true, [], () => {})
  a.start('pool', n)
  return a
}
const a = sit(2),
  b = sit(2),
  c = sit(3)
const peer = (m) => ({ id: m.seat.token, name: 'Player', seat: readSeat(m.seat) })
const read = (m, ...peers) => m.sync(true, peers.map(peer), () => {})
const sync = () => {
  read(a, b, c)
  read(b, a, c)
  read(a, b, c)
}
read(a, c)
assert(!a.seat.against)
sync()
assert(a.playing && b.playing)
assert.notEqual(a.turn, b.turn)
const d = sit(2)
read(d, a, b)
assert(!d.seat && d.notice === 'Table in use')
for (const bad of [
  { table: 7 },
  { table: 0 },
  { moves: [1] },
  { moves: [2.5] },
  { moves: [6553600] },
  { moves: Array(41).fill(3) },
  { round: -2 },
]) {
  assert.equal(readSeat({ ...a.seat, ...bad }), undefined)
}
const first = a.turn ? a : b,
  second = a.turn ? b : a
const left = new PoolDuel(),
  right = new PoolDuel()
function replay(game, moves, fps) {
  assert(game.advance(moves, poolLimit))
  assert(!game.advance(moves, poolLimit))
  for (let j = 0; game.rack.moving && j < fps * 16; j++) game.tick(1 / fps)
  assert(!game.rack.moving)
}
for (let i = 0; i < poolLimit; i++) {
  const value = i === 0 ? packShot(0, 0.87) : packShot(i * 2.5, 0.03)
  const [shooter, other] = i % 2 ? [second, first] : [first, second]
  assert(!other.play(value))
  assert(shooter.play(value))
  const delayed = peer(other)
  sync()
  shooter.sync(true, [delayed], () => {})
  assert.deepEqual(a.moves, b.moves)
  replay(left, a.moves, 30)
  replay(right, b.moves, 120)
  assert.deepEqual(left.rack.balls, right.rack.balls)
  assert.deepEqual(left.scores, right.scores)
  if (i === 0) assert.deepEqual(left.scores, [1, 0])
}
assert(left.finished(poolLimit) && right.finished(poolLimit))
assert(!first.play(packShot(0, 0.87)))
first.rematch()
sync()
assert.equal(first.moves.length, poolLimit)
second.rematch()
sync()
assert.equal(a.seat.round, 1)
assert.equal(b.seat.round, 1)
assert.equal(a.moves.length + b.moves.length, 0)
assert(second.turn && !first.turn)
read(a)
assert(!a.playing && !a.seat)
const winning = new PoolDuel()
winning.scores[0] = 7
replay(winning, [packShot(0, 0.87)], 60)
assert(winning.finished(poolLimit))
assert(!winning.advance([86, 86], poolLimit))
console.log('Pool matches passed for proximity, replay, scoring, turn limit, rematch and exit')

// Two matches made before either pair heard the other converge to a single table.
const four = [sit(5), sit(5), sit(5), sit(5)]
for (const i of [0, 2]) {
  read(four[i], four[i + 1])
  read(four[i + 1], four[i])
  read(four[i], four[i + 1])
}
const snapshot = four.map(peer)
four.forEach((m, i) =>
  m.sync(
    true,
    snapshot.filter((_, j) => j !== i),
    () => {},
  ),
)
assert.equal(four.filter((m) => m.playing).length, 2)
assert.equal(four[0].playing, four[1].playing)
