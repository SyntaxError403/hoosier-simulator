import assert from 'node:assert/strict'
import { crowdRoutes, motionDelay, movementZone, watchedZones, motionZones } from '../src/motionZones.ts'

const outdoor = (x, z = 0) => ({ x, z, space: 'campus' })
assert.deepEqual(watchedZones({ ...outdoor(0), space: 'busy' }), [])
for (const space of ['nicks', 'hall', 'union', 'office', 'dorm', 'media', 'wright', 'read', 'vid', 'bluebird', 'brothers', 'yogis', 'taco', 'sports', 'cellar', 'alley', 'pub']) {
  const p = { ...outdoor(0), space }
  assert.deepEqual(watchedZones(p), [movementZone(p)])
  assert(!watchedZones(outdoor(0)).includes(movementZone(p)))
}
// Walk across positive and negative boundaries, including corners.
// Every player within the avatar draw distance must be reachable.
for (const center of [-576, -192, 192, 576]) {
  for (let step = -220; step <= 220; step += 2) {
    const p = outdoor(center + step, center - step / 2)
    const watches = watchedZones(p)
    assert(watches.length >= 1 && watches.length <= 4)
    for (let a = 0; a < 6.29; a += Math.PI / 32) {
      const other = outdoor(p.x + 68 * Math.cos(a), p.z + 68 * Math.sin(a))
      assert(watches.includes(movementZone(other)))
    }
  }
}
assert.equal(motionDelay(2, 2), 200)
assert(motionDelay(32, 32) > motionDelay(32, 4))
const channels = new Set()
const bus = {
  channel(name) {
    const ch = {
      name,
      on(type, params, cb) {
        assert.equal(type, 'broadcast')
        assert.equal(params.event, 'move')
        this.receive = cb
        return this
      },
      subscribe(cb) {
        this.status = cb
        cb('SUBSCRIBED')
      },
      send(payload) {
        for (const other of channels) if (other !== this && other.name === name) other.receive({ payload })
      },
    }
    channels.add(ch)
    return ch
  },
  async removeChannel(ch) {
    channels.delete(ch)
  },
}

let deliveries = 0
const players = Array.from({ length: 32 }, () => motionZones(bus, 'test', () => deliveries++))
const playerID = (i) => i.toString(16).padStart(8, '0')
function tick(positions, route = (key) => key) {
  deliveries = 0
  players.forEach((player, i) =>
    player.update(watchedZones(positions[i]).map((key) => route(key, playerID(i)))),
  )
  players.forEach((player, i) =>
    player.sender(route(movementZone(positions[i]), playerID(i))).send({ body: i }),
  )
  return deliveries
}
const campus = tick(players.map((_, i) => outdoor(384 * (i % 4), -384 * Math.floor(i / 16))))
const together = tick(players.map(() => outdoor(0)))
assert.equal(campus, 32 * 3)
assert.equal(together, 32 * 31)
assert.equal(channels.size, 32)
const stale = players[0].sender('0.0')
stale.status('CHANNEL_ERROR')
assert.equal(players[0].sender('0.0'), undefined)
players.forEach((p) => p.update([]))
stale.receive({ payload: { body: 'late' } })
assert.equal(deliveries, together)
assert.equal(channels.size, 0)
await new Promise((resolve) => setImmediate(resolve))
assert.equal(tick(players.map((_, i) => outdoor(i % 2 ? 193 : 191))), 32 * 31)
players.forEach((p) => p.update([]))
assert.equal(channels.size, 0)
await new Promise((resolve) => setImmediate(resolve))
const packed = players.map((_, i) => ({ ...outdoor(0), id: playerID(i) }))
const split = crowdRoutes(packed)
assert.equal(crowdRoutes(packed.slice(0, 16))('0.0', playerID(1)), '0.0')
assert.equal(split('1.1', playerID(1)), '1.1')
assert.equal(split('0.0', playerID(1)), crowdRoutes([...packed].reverse())('0.0', playerID(1)))
const grouped = tick(packed, split)
assert.equal(grouped, 32 * 7)
players.forEach((p) => p.update([]))
assert.equal(channels.size, 0)
console.log(
  '32 simulated players, one update each. Peer deliveries in eight areas',
  campus,
  'vs a packed crowd',
  grouped,
  'vs unsplit',
  together,
)
