import assert from 'node:assert/strict'
import { Sprint, route, radius, lap, finishLine } from '../src/sprint.ts'
import { solarDirection } from '../src/solar.ts'

const rest = { pedal: false, sprint: false, brake: false, steer: 0 }
const cruise = { ...rest, pedal: true }
for (const h of [10, 15.95, 18]) {
  const dir = solarDirection(h)
  assert.ok(Math.abs(Math.hypot(...dir) - 1) < 1e-6)
  assert.equal(dir[0] > 0, h < 12)
  assert.ok(dir[1] > 0.48)
}
const [x, y, z] = solarDirection(15.95)
assert.ok(
  (-34 * x + 51 * y + 18 * z) / Math.hypot(34, 51, 18) > 0.99999,
  'Afternoon sun matches baked direction',
)
for (let station = -lap; station < lap; station += 0.17) {
  const a = route(station, radius),
    b = route(station + lap, radius)
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1e-8)
  const c = route(station + 0.01, radius)
  assert.ok(Math.abs(Math.hypot(c.x - a.x, c.z - a.z) - 0.01) < 1e-6)
  assert.ok((c.x - a.x) * Math.sin(a.yaw) + (c.z - a.z) * Math.cos(a.yaw) > 0.00999)
}
const trial = new Sprint()
assert.equal(trial.field.length, 33)
assert.equal(trial.place, 8)
trial.update(3, cruise)
assert.equal(trial.rider.speed, 0)
trial.update(2, cruise)
assert.ok(trial.drafting)
trial.update(1, { ...cruise, sprint: true })
assert.ok(trial.energy < 1)
const spent = trial.energy
trial.update(2, { ...cruise, brake: true })
assert.equal(trial.rider.speed, 0)
assert.ok(trial.energy > spent)
trial.update(43, rest)
assert.equal(trial.lapNumber, 1)
assert.equal(trial.place, 33)

function run(fps, tactics) {
  const game = new Sprint()
  let racingLaps = new Set()
  for (let i = 0; i < fps * 110 && !game.finished; i++) {
    const pedal = tactics ? { ...cruise, steer: -1, sprint: i < 16 * fps || i >= 64 * fps } : cruise
    game.update(1 / fps, pedal)
    racingLaps.add(game.lapNumber)
    assert.ok(game.rider.width >= radius && game.rider.width <= 48.5)
    assert.ok(game.energy >= 0 && game.energy <= 1)
    for (const rival of game.field) {
      if (rival === game.rider) continue
      assert.ok(
        Math.abs(rival.width - game.rider.width) > 0.67999 ||
          Math.abs(rival.station - game.rider.station) > 1.95999,
        'Keep room to pass',
      )
    }
  }
  assert.deepEqual([...racingLaps], [1, 2])
  assert.ok(game.rider.station >= finishLine)
  assert.equal(game.remaining, 0)
  const before = game.rider.station
  game.update(1, cruise)
  assert.equal(game.rider.station, before)
  return [game.place, game.rider.finish]
}
const win = run(60, true)
assert.equal(win[0], 1)
assert.deepEqual(win, run(30, true))
assert.deepEqual(win, run(144, true))
assert.ok(run(60, false)[0] > 1)
console.log(
  'Little 500 · 33 bikes, two laps, draft, steering, braking, restartable finish, 30–144 fps. Winning time',
  win[1],
)
