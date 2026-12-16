import fs from 'node:fs/promises'
import * as T from 'three/webgpu'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({ width: 1, height: 1 })
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { activity } = await server.ssrLoadModule('/src/studentActivities.ts')
  for (const outfit of ['hoodie', 'hiker'])
    for (const kind of ['scooter', 'laptop', 'book']) {
      const rig = (
        await new GLTFLoader().parseAsync(
          new Uint8Array(await fs.readFile('public/life/' + outfit + '.glb')).buffer,
          '',
        )
      ).scene
      const root = new T.Group()
      root.add(rig)
      const update = activity(root, rig, kind, 0)
      update(0.016, 0.14)
      root.updateMatrixWorld(true)
      for (const side of ['L', 'R']) {
        const pos = (id) => rig.getObjectByName(id + '_' + side).getWorldPosition(new T.Vector3())
        const fingertip = pos('middle_03'),
          knuckle = pos('middle_01')
        if (kind === 'scooter') {
          assert.ok(Math.abs(pos('foot').y - 0.232) < 0.006, 'shoe on deck')
          assert.ok(
            knuckle.y > 1.15 && fingertip.y < 1.144 && Math.abs(fingertip.z - 0.395) < 0.04,
            'close around grip',
          )
        } else {
          assert.ok(Math.abs(pos('foot').y - 0.08) < 0.008 && pos('calf').z > 0.32, 'seated legs')
          assert.ok(fingertip.y > 0.683 && fingertip.y < 0.724 && knuckle.y > fingertip.y, 'hands at lap')
        }
      }
      if (kind === 'scooter') {
        const wheel = root.getObjectByName('Electric scooter').children[1]
        assert.ok(Math.abs(wheel.rotation.x - 0.14 / 0.122) < 0.0001)
      }
    }
  const { loadWorld } = await server.ssrLoadModule('/src/world.ts')
  globalThis.fetch = async (path) => new Response(await fs.readFile('public' + path))
  await loadWorld()
  const { footTraffic } = await server.ssrLoadModule('/src/footTraffic.ts')
  const { walkable } = await server.ssrLoadModule('/src/site.ts')
  const { squirrels } = await server.ssrLoadModule('/src/squirrels.ts')
  const nearby = footTraffic()
  for (const [x, z] of [
    [-17, 0],
    [134, -33],
    [90, -158],
    [211, -145],
    [650, -550],
    [845, -441],
    [76, -1420],
    [52, 90],
    [640, -215],
    [-165, 0],
    [-659, -32],
    [1040, -1580],
    [50, 0],
  ]) {
    const routes = nearby(x, z, 11)
    if (x === 1040) assert.equal(routes.length, 0, 'no students on race track')
    else assert.ok(routes.length >= 4 && routes.length <= 11, 'nearby walks at ' + [x, z])
    assert.ok(nearby(x, z, 4).length <= 4, 'respect low power')
    assert.equal(nearby(x, z, 0).length, 0, 'return the pool indoors')
  }
  const group = new T.Group()
  const update = squirrels(group, new T.MeshBasicMaterial(), new T.PlaneGeometry())
  const cam = new T.PerspectiveCamera(),
    frustum = new T.Frustum()
  cam.position.set(0, 0, 0)
  const traveled = group.children.map(() => 0)
  const last = group.children.map(() => new T.Vector3())
  for (let i = 0; i < 3600; i++) {
    update(1 / 30, cam, frustum, 5000)
    for (const [j, child] of group.children.entries()) {
      const { x, z } = child.position
      assert.ok(walkable(x, z), 'squirrel ' + j + ' hits obstacle at ' + [x, z])
      if (i > 0) {
        const step = child.position.distanceTo(last[j])
        assert.ok(step < 0.25, 'abrupt movement')
        traveled[j] += step
      }
      last[j].copy(child.position)
    }
  }
  assert.ok(
    traveled.every((d) => d > 15),
    'all squirrels moved',
  )
  update(0, cam, frustum, 5000)
  assert.ok(
    group.children.every((g, j) => g.position.equals(last[j])),
    'reduced motion',
  )
  console.log(
    'Rider contact, study poses, foot traffic limits and ' + group.children.length + ' wildlife paths passed.',
  )
} finally {
  await server.close()
}
