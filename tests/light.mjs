// Exercise the packed transport channel independent of the renderer. Ensure
// per-mesh offsets cannot shift a light sample onto the next material.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import * as T from 'three/webgpu'
import { applyLight, receivers, signature } from '../src/transfer.ts'

const scene = new T.Scene()
function triangle(x) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([x, 0, 0, x + 1, 0, 0, x, 1, 0], 3))
  geo.setAttribute('indirect', new T.BufferAttribute(new Uint8Array(12), 4, true))
  scene.add(new T.Mesh(geo))
  return geo.attributes.indirect
}
const a = triangle(-1)
scene.add(new T.Mesh(new T.BoxGeometry()))
const b = triangle(3)
const buffer = new ArrayBuffer(32)
const [count, key] = signature(receivers(scene))
assert.equal(count, 6)
const header = new DataView(buffer)
header.setUint32(0, count, true)
header.setUint32(4, key, true)
const values = new Uint8Array(buffer, 8)
values.set([17, 34, 51, 68], 0)
values.set([85, 102, 119, 136], 12)
assert.equal(applyLight(scene, buffer), true)
assert.equal(a.getW(0), 68 / 255)
assert.equal(b.getX(0), 85 / 255)
assert.equal(b.getW(0), 136 / 255)
assert.equal(applyLight(scene, null), false)
const warn = console.warn
try {
  const warnings = []
  console.warn = (...args) => warnings.push(args)
  assert.equal(applyLight(scene, buffer.slice(0, 28)), false)
  scene.children.reverse()
  assert.equal(applyLight(scene, buffer), false)
  assert.equal(warnings.length, 2)
  assert.equal(b.getX(0), 85 / 255)
} finally {
  console.warn = warn
}

const bake = gunzipSync(await fs.readFile('public/lighting.dat'))
assert.equal(bake.length, 8 + 4 * bake.readUInt32LE(0))
let diffuse = 0,
  occluded = 0,
  open = 0
for (let i = 8; i < bake.length; i += 4) {
  if (bake[i] + bake[i + 1] + bake[i + 2] > 0) diffuse++
  if (bake[i + 3] < 64) occluded++
  if (bake[i + 3] > 230) open++
}
assert.ok(diffuse > 0 && occluded > 0 && open > 0)
console.log('Transport offsets, geometry mismatch, packed data and sky visibility passed.', {
  diffuse,
  occluded,
  open,
})
