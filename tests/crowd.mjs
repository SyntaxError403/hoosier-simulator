// CPU-only geometry, placement, vertex-buffer and draw-budget regression.
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import { crowd, benchRows } from '../src/crowd.ts'

let seed = 1960
const random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const stadium = new T.Group()
const tick = crowd(stadium, [0, 0, 0], random)
const fans = stadium.children[0]
const rows = benchRows()
assert.equal(new Set(rows.map((r) => r.section)).size, 44)
const byHeight = new Map()
for (const row of rows) {
  const key = Math.round(row.y * 1000)
  if (!byHeight.has(key)) byHeight.set(key, [])
  byHeight
    .get(key)
    .push(new T.Line3(new T.Vector3(row.a[0], row.y, row.a[1]), new T.Vector3(row.b[0], row.y, row.b[1])))
}
const point = new T.Vector3(),
  near = new T.Vector3()
let count = 0,
  red = 0,
  raised = 0
const occupied = new Map()
for (const mesh of fans.children) {
  const { seat, body, jersey } = mesh.geometry.attributes
  assert.equal(mesh.geometry.instanceCount, seat.count)
  assert.ok(seat.data.isInstancedInterleavedBuffer)
  assert.equal(body.data, seat.data)
  assert.equal(jersey.data, seat.data)
  for (let i = 0; i < seat.count; ++i) {
    point.set(seat.getX(i), seat.getY(i), seat.getZ(i))
    assert.ok(
      byHeight
        .get(Math.round(point.y * 1000))
        .some((row) => row.closestPointToPoint(point, true, near).distanceToSquared(point) < 1e-8),
      'fan is not seated on a bench',
    )
    assert.ok(body.getX(i) * point.x + body.getY(i) * point.z < 0, 'spectator faces away from field')
    assert.ok(point.x >= -97.43 || Math.abs(point.z) >= 23.7, 'press box obstruction')
    assert.ok(point.z >= -102.65 || Math.abs(point.x) >= 15.45, 'tower obstruction')
    const key = (u, v) => Math.floor(u) * 512 + Math.floor(v)
    for (let u = -1; u <= 1; ++u)
      for (let v = -1; v <= 1; ++v)
        for (const neighbor of occupied.get(key(point.x + u, point.z + v)) ?? [])
          assert.ok(point.distanceToSquared(neighbor) > 0.39 ** 2, 'overlapping seats')
    const id = key(point.x, point.z)
    if (!occupied.has(id)) occupied.set(id, [])
    occupied.get(id).push(point.clone())
    count++
    if (jersey.getX(i) > jersey.getY(i) * 3) red++
    if (jersey.getW(i) >= 0.72) raised++
  }
}
assert.equal(count, fans.userData.fans)
assert.ok(count > 43000 && red / count > 0.6 && red / count < 0.85)
assert.ok(raised / count > 0.1 && raised / count < 0.25)

const camera = new T.PerspectiveCamera(59, 1.6, 0.05, 215)
const results = []
for (const [x, z, heading] of [
  [0, 45, 0],
  [-11, 0, 96],
  [29, -2, 90],
  [28, -65, 90],
]) {
  camera.position.set(x, 1.65, z)
  camera.rotation.y = (-heading * Math.PI) / 180
  camera.updateMatrixWorld()
  tick(1 / 60, camera)
  stadium.updateMatrixWorld()
  const frustum = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  )
  let draws = 0,
    triangles = 0
  for (const mesh of fans.children) {
    const g = mesh.geometry
    assert.ok(
      new Set(Object.values(g.attributes).map((a) => a.data ?? a)).size <= 8,
      'WebGPU vertex buffer limit',
    )
    if (!frustum.intersectsObject(mesh)) continue
    draws++
    triangles += (g.index.count / 3) * g.instanceCount
  }
  assert.ok(draws < 115 && triangles < 3800000)
  results.push({ x, z, draws, triangles })
}
camera.position.set(0, 1.65, 154)
tick(0, camera)
assert.equal(fans.visible, false)
console.log({ count, red, raised, results })
