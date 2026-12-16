import assert from 'node:assert/strict'
import { TableMatch, readSeat } from '../src/tableMatch.ts'
import { bizGame, housePour, pour } from '../src/bizRules.ts'
assert.equal(pour(0), 8)
assert.equal(pour(2), 100)
assert.equal(bizGame([30, 20]).fill, 50)
assert.deepEqual(bizGame([50, 50, 100, 100]).points, [2, 1])
assert.equal(bizGame([50, 50, 100, 100]).winner, 0)
assert.equal(bizGame([89, 9]).sank, true)
assert.equal(
  housePour(96, () => 0.01),
  8,
)
for (const kind of ['biz', 'bags']) {
  const a = new TableMatch(),
    b = new TableMatch()
  const sync = (me, peer) =>
    me.sync(true, [{ id: 'neighbor', name: 'Player', seat: readSeat(peer.seat) }], () => {})
  for (const p of [a, b]) {
    p.sync(true, [], () => {})
    p.start(kind)
  }
  sync(a, b)
  sync(b, a)
  sync(a, b)
  assert(a.playing && b.playing)
  assert.notEqual(a.turn, b.turn)
  for (let i = 0; i < 7; i++) {
    const [current, other] = a.turn ? [a, b] : [b, a]
    assert(!other.play(21))
    assert(current.play(21))
    assert(!current.play(21))
    sync(other, current)
    sync(other, current)
    assert.deepEqual(other.moves, current.moves)
    assert.equal(other.moves.length, i + 1)
    assert(other.turn)
  }
  const chosen = a.turn ? b : a
  const player = a.turn ? a : b
  const bad = { ...player.seat, moves: [30, ...player.moves] }
  chosen.sync(true, [{ name: 'Player', id: 'neighbor', seat: bad }], () => {})
  assert.equal(chosen.moves.length, 7)
  assert(!readSeat({ ...a.seat, moves: [NaN] }))
  assert(!readSeat({ ...a.seat, moves: [-1] }))
  assert(!readSeat({ ...a.seat, moves: [2000000] }))
  assert(!readSeat({ ...a.seat, moves: Array(49).fill(10) }))
  b.clear()
  sync(a, b)
  assert(!a.seat)
}
console.log('Sink the Biz scoring, two-seat pairing, turn ownership, replay and disconnect passed.')
