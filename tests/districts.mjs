// Exercise the actual assembly generator and relief against the local OSM and height
// data. A no-op canvas stands in for rasterization, which is covered by browser QA.
import * as T from 'three/webgpu'
import { createServer } from 'vite'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
const noop = () => {}
const ctx = new Proxy(
  {
    createLinearGradient: () => ({ addColorStop: noop }),
    getImageData: (_x, _y, w, h) => ({ data: new Uint8Array(4 * w * h) }),
  },
  { get: (obj, k) => obj[k] || noop },
)
try {
  globalThis.fetch = async (path) => new Response(await fs.readFile('public' + path))
  globalThis.document = {
    createElementNS: () => ({ addEventListener: noop, removeEventListener: noop }),
    createElement: () => ({ getContext: () => ctx }),
  }
  globalThis.matchMedia = () => ({ matches: false })
  globalThis.innerWidth = 1280
  const { loadWorld } = await server.ssrLoadModule('/src/world.ts')
  const { streamedWorld } = await server.ssrLoadModule('/src/districts.ts')
  const { sidewalks } = await server.ssrLoadModule('/src/sidewalk.ts')
  // A long slab spanning a ridge must conform at the crest. Keep a
  // planting cutout through the slab and a raised curb along one edge.
  const slope = new T.PlaneGeometry(8, 8, 4, 4).rotateX(-Math.PI / 2).translate(4, 0, 4)
  const positions = slope.attributes.position
  for (let i = 0; i < positions.count; i++) positions.setY(i, 1 - Math.abs(positions.getX(i) - 4) / 4)
  const pavement = new T.Group()
  sidewalks(pavement, slope, [
    [[new Int16Array([0,100,800,100,800,500,0,500]), new Int16Array([300,200,500,200,500,400,300,400])]],
    [[new Int16Array([0,500,800,500,800,530,0,530])]],
  ])
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0,-1,0))
  function below(x,z) {
    ray.ray.origin.set(x,4,z)
    return ray.intersectObject(pavement)[0]?.point.y
  }
  assert.ok(Math.abs(below(4,1.5) - 1.044) < 1e-5)
  assert.ok(Math.abs(below(6,5.15) - 0.587) < 1e-5)
  assert.equal(below(4,3), undefined)
  assert.equal(below(2,6), undefined)
  slope.dispose()
  pavement.children[0].geometry.dispose()
  const data = await loadWorld()
  const { fourthShell } = await server.ssrLoadModule('/src/fourthSites.ts')
  assert.equal(data.buildings.filter(b => fourthShell(b.p)).length, 9, 'Fourth Street footprint count')
  const { woodline } = await server.ssrLoadModule('/src/woodline.ts')
  const { treeSite } = await server.ssrLoadModule('/src/world.ts')
  const { level } = await server.ssrLoadModule('/src/site.ts')
  const woods = new T.Group(), matrix = new T.Matrix4(), base = new T.Vector3()
  woodline(woods)
  let trunks = 0
  for (const mesh of woods.children) {
    if (mesh.geometry.type !== 'CylinderGeometry') continue
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix)
      base.set(0, -0.5, 0).applyMatrix4(matrix)
      if (base.y >= level(base.x, base.z)) continue
      assert.ok(treeSite(base.x, base.z, 1.35), 'Dunn’s Woods trunk encroaches on a walk')
      trunks++
    }
  }
  assert.ok(trunks >= 240, 'Dunn’s Woods canopy too sparse')
  console.log('Dunn’s Woods trunks', trunks)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(59, 1.6, 0.06, 238)
  const stream = streamedWorld(scene, data.bounds)
  const floor = scene.getObjectByName('Peripheral ground')
  assert.ok(floor)
  const counts = []
  for (const [x, z, h] of [
    [-17.76, 0.24, 90],
    [-73, 6.8, 327],
    [825, -441, 0],
    [76, -1540, 0],
    [1267.33, -1695.17, 310],
    [-17.76, 0.24, 90],
  ]) {
    camera.position.set(x, 1.65, z)
    camera.rotation.set(0.07, (-h * Math.PI) / 180, 0, 'YXZ')
    let frames = 0
    do {
      stream(camera, 78)
      assert.ok(++frames < 250, 'stream did not settle')
      const stats = stream.stats()
      assert.ok(stats.resident <= stats.limit)
      assert.equal(scene.children.filter(n=>n.userData.district).length,stats.resident)
      assert.equal(scene.children.length,stats.resident+3,'ground, distant scenery and pooled grass stay resident')
      assert.equal(floor.visible, true)
      assert.ok(floor.geometry.boundingSphere.center.distanceTo(camera.position) < 190)
    } while (stream.stats().pending)
    const { visible, priority } = stream.stats()
    assert.equal(visible, priority.length)
    let vertices = 0
    scene.traverseVisible((node) => {
      if (node.isMesh) vertices += node.geometry.attributes.position.count
    })
    if (x === 1267.33) {
      const tile = scene.getObjectByName('District 11,-16')
      assert.ok(tile?.children.some(m => m.isInstancedMesh && m.geometry.type === 'CylinderGeometry' && m.count > 0),
        'Greek Row lost its tree trunks after releasing the pavement mask')
    }
    assert.ok(vertices > 10000)
    counts.push(vertices)
  }
  assert.equal(counts[0], counts.at(-1), 'reconstruction changed after eviction')
  assert.ok(stream.stats().evicted > 0)
  console.log('District CPU assembly passed including six jumps and deterministic rebuild.', counts)
} finally {
  globalThis.fetch = original
  delete globalThis.document
  delete globalThis.matchMedia
  delete globalThis.innerWidth
  await server.close()
}
