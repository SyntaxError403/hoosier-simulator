import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { add, box, material, rail, m } from './builder'
import { randomSource } from './site'
import { onScoreboardFloor } from './scoreboardRoom'
import { onLibraryFloor } from './dunnkirkLibrary'
import { pubX, pubZ, onDeck } from './pubSite'

export function pubHall(parent: T.Group) {
  const walnut = material(0x78351d, 'bark', 0.63, 0, 0.12)
  const ink = material(0x241f22)
  const lamp = material(0xffc17e)
  lamp.emissiveNode = materialColor.rgb.mul(4)
  const amber = material(0xb88746, 'concrete', 0.38, 0.4, 0.06)
  const plaster = material(0x78554b, 'concrete', 0.9, 0, 0.14)
  plaster.emissiveNode = materialColor.rgb.mul(0.39)
  box(walnut, 23.68, 3.56, -18.092, 2.1, 0.019, 9.34)
  box(ink, 23.68, 6.044, -18.092, 2.1, 0.081, 9.34)
  box(plaster, 23.68, 4.761, -22.754, 2.1, 2.46, 0.111)
  for (const [a, b] of [
    [-22.8, -15.6],
    [-13.3, -13.25],
  ]) {
    box(plaster, 24.556, 4.773, (a + b) * 0.5, 0.121, 2.49, b - a)
    box(walnut, 24.47, 4.021, (a + b) * 0.5, 0.048, 0.956, b - a)
    for (const h of [3.664, 4.538]) box(amber, 24.44, h, (a + b) * 0.5, 0.051, 0.03, b - a)
  }
  for (const [a, b] of [
    [-22.8, -17.6],
    [-16, -13.54],
  ]) {
    box(walnut, 22.68, 4.791, (a + b) * 0.5, 0.086, 2.5, b - a)
  }
  for (const a of [-14.672, -16.8, -19.84, -22.1]) {
    rail(ink, [23.61, 5.93, a], [23.61, 6, a], 0.14)
    rail(lamp, [23.61, 5.924, a], [23.61, 5.932, a], 0.112)
  }
  for (const z of [-15.6, -13.3]) {
    box(ink, 24.63, 4.78, z, 0.333, 2.49, 0.081)
  }
  // Three matching sections, only the middle one slides. Instancing the
  // book spines keeps the moving section separate from the static ray index.
  const leaf = new T.Group()
  leaf.name = 'The Library · moving shelf'
  const rand = randomSource(430)
  for (let i = -1; i <= 1; i++) {
    const panel = i === 0 ? leaf : new T.Group()
    parent.add(panel)
    panel.position.set(22.741, 3.563, -16.8 + i * 1.62)
    const pieces: { c: number; x: number; y: number; z: number; w: number; h: number; d: number }[] = []
    const block = (c: number, x: number, y: number, z: number, w: number, h: number, d: number) =>
      pieces.push({ c, x, y, z, w, h, d })
    block(0x421c12, 0, 1.176, 0, 0.091, 2.352, 1.619)
    for (const s of [-1, 1]) block(0x5d311e, 0.091, 1.176, s * 0.785, 0.239, 2.352, 0.049)
    for (let row = 0; row <= 6; row++) {
      const y = 0.08 + row * 0.369
      block(0x6e402b, 0.092, y, 0, 0.239, 0.044, 1.536)
      block(0xac7643, 0.217, y, 0, 0.01, 0.009, 1.526)
      if (row === 6) break
      for (let z = -0.738; z < 0.706;) {
        const handle = i === 0 && row === 3 && Math.abs(z + 0.42) < 0.04
        const color = handle
          ? 0xc4964b
          : [0x983625, 0x153d39, 0x3e201c, 0x30333e, 0x875336, 0x701927, 0x3e4a29][Math.floor(7 * rand())]
        const d = 0.031 + rand() * 0.051,
          h = 0.213 + rand() * 0.104,
          x = handle ? 0.304 : 0.158 + 0.039 * rand(),
          u = z + d / 2
        block(color, (x + 0.05) * 0.5, y + 0.023 + h / 2, u, x - 0.05, h, d - 0.002)
        for (const v of [0.053, h - 0.02]) block(0xddad61, x + 0.002, y + v, u, 0.004, 0.006, d - 0.003)
        z += d
      }
    }
    const mesh = new T.InstancedMesh(
      new T.BoxGeometry(),
      new T.MeshStandardMaterial({ roughness: 0.67, envMapIntensity: 0.72 }),
      pieces.length,
    )
    const matrix = new T.Matrix4()
    pieces.forEach(({ x, y, z, w, h, d, c }, k) => {
      mesh.setMatrixAt(k, matrix.makeScale(w, h, d).setPosition(x, y, z))
      mesh.setColorAt(k, new T.Color(c))
    })
    mesh.receiveShadow = true
    panel.add(mesh)
  }
  // The wall behind the track hides the pocket at the far end.
  box(ink, 22.763, 5.954, -16.8, 0.322, 0.084, 4.88)
  for (const v of [-21.38, -14.17]) box(walnut, 22.78, 4.751, v, 0.196, 2.372, v < -20 ? 2.41 : 1.005)
  let open = false,
    fraction = 0
  function near(x: number, z: number) {
    return Math.abs(pubZ - z + 16.8) < 1.09 && Math.abs(pubX - x - 22.8) < 1.66
  }
  return {
    prompt(x: number, z: number) {
      if (!near(x, z)) return ''
      if (open && Math.abs(pubX - x - 22.91) < 0.52) return 'Pass through'
      return open ? 'Close the shelf · E' : 'Pull the brass book · E'
    },
    toggle(x: number, z: number) {
      if (!near(x, z)) return false
      if (!open || Math.abs(pubX - x - 22.91) >= 0.52) open = !open
      return true
    },
    tick(dt: number, snap: boolean) {
      fraction = snap ? Number(open) : T.MathUtils.clamp(fraction + (open ? 1 : -1) * dt * 1.47, 0, 1)
      const f = fraction * fraction * (3 - 2 * fraction)
      // Lift the leaf out of its frame before sliding parallel to the others.
      leaf.position.x = 22.741 + 0.287 * Math.min(1, f * 6)
      leaf.position.z = -16.8 - 1.636 * Math.max(0, (f - 0.17) / 0.83)
    },
    allowed(u: number, v: number) {
      const x = pubX - u,
        z = pubZ - v
      if (x >= 24.55) return onScoreboardFloor(x, z)
      if (z < -13.25 && x > 14.7) {
        if (x <= 22.65) return onLibraryFloor(x, z)
        if (x < 23.31 && z > -17.36 && z < -16.24) return open && fraction > 0.933
        if (x < 23.31 || z < -22.33 || z > -13.84) return false
        if (x > 24.16) return z > -15.39 && z < -13.51
        return true
      }
      if (x > 24.14 && z > -7.64 && z < -5.61) return true
      return onDeck(u, v)
    },
  }
}
