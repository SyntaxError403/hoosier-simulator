// CPU-only stream tests. No renderer, browser, network or wall-clock timing required.
import * as T from 'three/webgpu'
import assert from 'node:assert/strict'
import { tilePlanner, tileQueue } from '../src/stream.ts'

const camera = new T.PerspectiveCamera(59, 1.6, 0.06, 238)
const plan = tilePlanner(112, 18)
const north = (x = 56, z = 56) => {
  camera.position.set(x, 1, z)
  camera.rotation.set(0, 0, 0, 'YXZ')
}
north()
const id = (i, j) => i + 128 * j
const northIds = plan(camera).map((t) => t.id)
assert.deepEqual(northIds.slice(0, 3), [id(0, 0), id(0, -1), id(0, -2)])
assert.ok(!northIds.includes(id(0, 1)))
const extent = new T.Box2(new T.Vector2(0, 22), new T.Vector2(112, 224))
const wideHall = tilePlanner(112, 18, new Map([[id(0, 1), extent]]))
assert.ok(
  wideHall(camera).some((t) => t.id === id(0, 1)),
  'a large hall must stay visible across a tile edge',
)
assert.equal(plan(camera, 190)[1].id, id(0, -2), 'distant ray hit jumps ahead of the middle tile')
assert.ok(plan(camera, 28).findIndex((t) => t.id === id(0, -1)) > 1, 'occluded forward work is demoted')
camera.rotation.y = Math.PI
assert.equal(plan(camera, 190)[1].id, id(0, 2))
assert.ok(!plan(camera).some((t) => t.id === id(0, -1)))
north(4, 4)
for (const key of [0, -1, -128, -129])
  assert.ok(
    plan(camera).some((t) => t.id === key),
    'protect at a corner',
  )
camera.rotation.x = -Math.PI * 0.46
assert.ok(plan(camera).length < northIds.length)
camera.coordinateSystem = T.WebGPUCoordinateSystem
camera.updateProjectionMatrix()
north()
assert.deepEqual(
  plan(camera).map((t) => t.id),
  northIds,
  'same culling in both coordinate systems',
)

// Looking down from the balloon, the nearest face of a ground tile
// can sit below the old camera-relative vertical culling range.
camera.position.set(56, 72, 56)
camera.rotation.x = -0.8
const airborne = plan(camera, 0, 0)
assert.ok(
  airborne.some((t) => t.id === id(0, -1) && t.onRay),
  'ground ahead of balloon stays on the viewing ray',
)
north()

// Synthetic jobs have three 1 ms slices. Turning must cancel a partial job's
// priority immediately, but re-entering the view should resume it from cache.
let now = 0,
  steps = 0,
  disposed = 0
const scheduled = []
const queue = tileQueue(
  7,
  (i, j) => {
    let current = 0
    return {
      visible: true,
      get casters() {
        return +(current >= 3)
      },
      step() {
        now += 1
        steps++
        scheduled.push(id(i, j))
        return ++current === 3
      },
      dispose() {
        disposed++
      },
    }
  },
  () => now,
)
const update = () => queue.update(plan(camera).slice(0, 5), 2)
assert.equal(update(), false)
assert.equal(steps, 2)
assert.equal(update(), true, 'near shadow caster is newly visible')
assert.equal(steps, 4)
assert.deepEqual(scheduled, [0, 0, 0, -128])
camera.rotation.y = Math.PI
update()
assert.deepEqual(scheduled.slice(-2), [128, 128])
north()
update()
assert.deepEqual(scheduled.slice(-2), [-128, -128])
for (let i = 0; i < 12; i++) update()
assert.equal(queue.stats().pending, 0)
assert.equal(update(), false, 'steady state does not refresh static shadows')
assert.equal(queue.stats().buildMs, 0)
for (let i = 0; i < 50; i++) {
  north(56 + (i % 4) * 480, 56 - (i % 13) * 154)
  const before = steps
  update()
  assert.ok(steps - before <= 2)
  assert.ok(queue.stats().resident <= 7)
  assert.equal(queue.stats().evicted, disposed)
}
assert.ok(disposed > 10)
now += 2000
for (let i = 0; i < 5; i++) queue.update([], 2)
assert.equal(queue.stats().resident, 0, 'all stale tiles retire')
for (let i = 0; i < 16; i++) update()
assert.equal(queue.stats().resident, 5)
queue.update(plan(camera), 1, 2)
assert.equal(queue.stats().resident, 2, 'pressure trims loaded tiles immediately')
assert.equal(queue.stats().priority.length, 2)
queue.update([], 0, 0)
assert.equal(queue.stats().resident, 0, 'background release drops even fresh tiles')
update()
assert.equal(queue.stats().limit, 7, 'normal limit returns after resuming')

// Large pans at the map's negative coordinates and on narrow screens.
const mobile = tilePlanner(112, 13)
camera.aspect = 0.47
camera.fov = 79
camera.updateProjectionMatrix()
for (let i = 0; i < 360; i++) {
  camera.position.set(-0.01 - i * 2, 1.66, -1593)
  camera.rotation.set(Math.sin(i * 0.03) * 1.47, (i * Math.PI) / 180, 0, 'YXZ')
  const targets = mobile(camera, 84)
  assert.ok(targets.length <= 13)
  assert.equal(targets[0].id, id(Math.floor(camera.position.x / 112), Math.floor(-1593 / 112)))
  assert.equal(targets.filter((t) => t.focus).length, 1)
}
console.log('Directional streaming passed projection, ray priority, pan, cache, eviction and teleport checks.')
