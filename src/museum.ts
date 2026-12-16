import * as T from 'three/webgpu'
import { texture, vec3 } from 'three/tsl'
import { m, material, add, box, rail, type Point, type Mat } from './builder'
import { level, randomSource } from './site'
import { lettering } from './lettering'
import { arcX, arcZ, totemX, totemZ } from './museumSite'

type Corner = [number, number]
const pi = Math.PI
// Painted aluminium, 252 x 237 x 164 inches. Form a tapered, twisted
// ribbon open at the base. Give its two skins independent edge normals.
// https://publicart.collections.iu.edu/objects/7169/indiana-arc
function indianaArc(root: T.Group) {
  const segments = 192,
    vertices: number[] = [],
    indices: number[] = []
  // A closed triangular section turns over along the sweep. Separate the
  // shared seams so a sharp fold catches light along the rim.
  function profile(i: number, k: number) {
    const t = i / segments,
      angle = 0.064 + t * (2 * pi - 0.128),
      b = Math.cos(angle * 0.5)
    const opening = angle + 0.033 * b
    const r = [3.15, 1.71, 2.055 + 1.095 * Math.abs(b) ** 5][k]
    const z = [2.06 * b, 1.49 * b, -1.49 * Math.sin(angle * 0.5) + 0.18 * b][k]
    const a = k === 1 ? opening : angle
    return [Math.sin(a) * r, -Math.cos(a) * r, z]
  }
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i <= segments; i++) {
      const j = vertices.length / 3
      vertices.push(...profile(i, k), ...profile(i, (k + 1) % 3))
      if (i < segments) indices.push(j, j + 2, j + 1, j + 1, j + 2, j + 3)
    }
  }
  for (const i of [0, segments]) {
    const j = vertices.length / 3
    for (let k = 0; k < 3; k++) vertices.push(...profile(i, k))
    indices.push(j, j + 1, j + 2)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(indices)
  g.computeBoundingBox()
  const size = g.boundingBox!.getSize(new T.Vector3())
  g.center().scale(6.0198 / size.x, 6.4008 / size.y, 4.1656 / size.z)
  g.computeVertexNormals()
  const paint = new T.MeshStandardMaterial({
    color: 0xc4182f,
    roughness: 0.433,
    metalness: 0.28,
    side: T.DoubleSide,
  })
  const art = new T.Mesh(g, paint)
  art.name = 'Indiana Arc · Charles Owen Perry, 1995'
  const floor = level(arcX, arcZ)
  art.position.set(arcX, floor + 3.27, arcZ)
  art.rotation.y = -0.83
  art.receiveShadow = art.castShadow = true
  root.add(art)
  const base = material(0x57504b, 'concrete', 0.9, 0, 0.36)
  box(base, arcX, floor - 0.041, arcZ, 1.21, 0.27, 4.49, 0.022, 1, -0.83)
}

export function museum(root: T.Group) {
  root.name = 'Eskenazi Museum of Art · BL153'
  const rng = randomSource(153),
    print = lettering(3)
  const cement = material(0xfff6e4, 'limestone', 0.94, 0, 0.052)
  cement.colorNode = texture(cement.map!)
    .rgb.mul(0.235)
    .add(vec3(0.345, 0.297, 0.236))
  const cut = material(0xa49076, 'concrete', 0.97, 0, 0.22)
  const frames = material(0x282729, '', 0.39, 0.51)
  const silver = material(0xa7aaa6, '', 0.43, 0.67)
  const gray = material(0x676461, 'concrete', 0.92, 0, 0.21)
  const panes = material(0x375269, '', 0.235, 0.46)
  const black = material(0x242018, '', 0.84)
  const corner: Corner = [563.38, -261.33],
    nw: Corner = [563.42, -329.85],
    end: Corner = [589.37, -276.23],
    inner: Corner = [583.15, -265.1],
    tip: Corner = [622.73, -242.25],
    east: Corner = [622.72, -287.92]
  function wall(a: Corner, b: Corner, top: number, rows: number, details = '') {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz)
    const u = dx / length,
      v = dz / length,
      angle = Math.atan2(-v, u)
    const local = (x: number, y: number, d: number): Point => [a[0] + x * u - d * v, y, a[1] + x * v + d * u]
    const panel = (mat: Mat, x: number, y: number, d: number, w: number, h: number, t: number, tint = 1) =>
      box(mat, ...local(x, y, d), w, h, t, 0, tint, angle, 3.7)
    const start = 6.68,
      dy = (top - start) / rows,
      n = Math.round(length / 3.76),
      w = length / n
    panel(cut, length * 0.5, (top + 4.4) / 2, -0.221, length, top - 4.4, 0.303)
    panel(cement, length * 0.5, start - 0.68, -0.078, length, 1.335, 0.137)
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * w,
          y = start + dy * (0.5 + j)
        const window =
          (details === 'south' && i === 2 && j >= rows - 4 && j < rows - 2) ||
          (details === 'west' && ((i === n - 3 && j >= 4 && j < 6) || (i === n - 6 && j >= 7 && j < 9))) ||
          (details === 'east' && j >= 2 && j < 5 && i >= 5 && i <= 10)
        if (window) {
          panel(frames, x, y, -0.038, w - 0.015, dy - 0.01, 0.092)
          panel(panes, x, y, 0.016, w - 0.102, dy - 0.084, 0.025, 0.73 + rng() * 0.42)
          panel(frames, x, y, 0.043, 0.055, dy, 0.063)
          panel(silver, x, y - 0.5 * dy + 0.018, 0.036, w, 0.04, 0.095)
        } else {
          panel(cement, x, y, -0.015, w - 0.022, dy - 0.031, 0.123, 0.86 + 0.099 * rng())
        }
      }
    panel(cement, length * 0.5, top + 0.089, -0.08, length + 0.025, 0.16, 0.285)
    panel(silver, length * 0.5, top + 0.184, -0.082, length + 0.047, 0.035, 0.319)
    if (details === 'south') {
      print(
        'ESKENAZI MUSEUM OF ART',
        ...local(9.1, 9.53, 0.059),
        9.86,
        0.6,
        angle,
        '#c5b698',
        '#382f26',
        '500 81px Georgia',
      )
    }
    if (details === 'west')
      for (const x of [length - 5.7, length - 25.5, length - 47.3]) {
        panel(frames, x, 8.82, 0.082, 1.13, 3.38, 0.104)
        panel(panes, x, 8.82, 0.15, 0.968, 3.21, 0.033)
        panel(frames, x, 8.44, 0.197, 0.97, 0.08, 0.06)
      }
    return { local, panel }
  }
  // Level parapets follow the historic roof returns in the game's vertical datum.
  wall(nw, corner, 26.3, 11, 'west')
  wall(corner, end, 26.3, 11, 'south')
  wall(inner, tip, 24.09, 10, 'east')
  wall(tip, east, 24.09, 10)
  wall(east, [616.55, -284.42], 24.09, 10)
  wall([616.55, -284.42], [610.12, -287.98], 24.09, 10)
  wall([610.12, -287.98], [622.78, -295.55], 27.78, 12)
  wall([622.78, -295.55], [610.94, -302.34], 27.78, 12)
  wall([610.94, -302.34], [610.92, -329.83], 14.1, 4)
  wall([610.92, -329.83], nw, 14.1, 4)
  wall([622.78, -295.55], nw, 27.78, 12)
  function roof(path: Corner[], y: number, mat: Mat) {
    const shape = new T.Shape(path.map(([u, v]) => new T.Vector2(u, -v)))
    add(new T.ShapeGeometry(shape).rotateX(-pi / 2), mat, [0, y, 0], 1, 4)
  }
  roof([nw, corner, end, [589.37, -294.9]], 26.23, gray)
  roof([inner, tip, east, [616.55, -284.42], [589.37, -268.62]], 24.03, gray)
  roof([nw, [610.92, -329.83], [610.94, -302.34]], 14, gray)
  roof([nw, [622.78, -295.55], [610.12, -287.98], [589.37, -294.9]], 27.72, gray)
  // Recessed black aluminum curtain wall with a pair of glazed doors.
  const ax = 589.13
  for (let i = 0; i < 8; i++) {
    const z = -276.23 + (i + 0.5) * 0.954
    box(frames, ax - 0.056, 16.7, z - 0.477, 0.14, 19.58, 0.049)
    for (let j = 0; j < 10; j++) {
      const y = 7.86 + 1.957 * j
      box(panes, ax, y, z, 0.048, 1.91, 0.926, 0.008, 0.56 + 0.37 * rng())
      box(frames, ax - 0.049, y + 0.96, z, 0.138, 0.045, 0.956)
    }
    if (i >= 2 && i <= 5) {
      box(frames, ax - 0.14, 8.32, z, 0.14, 2.81, 0.932)
      box(panes, ax - 0.233, 8.36, z, 0.051, 2.55, 0.816)
      rail(silver, [ax - 0.302, 7.68, z + 0.319], [ax - 0.302, 8.241, z + 0.319], 0.022)
    }
  }
  box(frames, ax - 0.46, 9.98, -272.41, 1.09, 0.12, 5.03)
  box(cement, ax - 0.591, 7.008, -272.41, 1.62, 0.115, 5.09)
  // Triangular skylight with a lattice converging on the central ridge.
  const a: Point = [589.37, 26.47, -294.9],
    b: Point = [589.37, 24.28, -265.47],
    c: Point = [616.55, 24.28, -284.42]
  const lerp = (a: Point, b: Point, f: number): Point => [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ]
  const peak: Point = [599.18, 36.9, -284.74]
  for (const [l, r] of [
    [a, b],
    [b, c],
    [c, a],
  ]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute([...l, ...r, ...peak], 3))
    g.computeVertexNormals()
    const roof = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ color: 0x53718a, metalness: 0.48, roughness: 0.19, side: T.DoubleSide }),
    )
    roof.castShadow = true
    root.add(roof)
    for (let j = 0; j < 13; j++) {
      rail(silver, lerp(l, r, j / 13), lerp(l, peak, j / 13), 0.042)
      rail(silver, lerp(l, r, j / 13), lerp(r, peak, 1 - j / 13), 0.042)
      rail(silver, lerp(l, peak, j / 13), lerp(r, peak, j / 13), 0.042)
    }
  }
  for (let i = 0; i < 11; i++) {
    box(gray, 601 + i * 1.55, 24.47, -265.61, 1.47, 0.91, 1.63)
    add(new T.CylinderGeometry(0.54, 0.54, 0.063, 18), black, [601 + i * 1.55, 24.95, -265.61])
  }
  indianaArc(root)
  // Robert Shakespeare's Light Totem, on the lawn west of the Arc.
  const y = level(totemX, totemZ)
  const truss = (i: number, h: number): Point => [
    totemX + (i % 4 === 0 || i % 4 === 3 ? -0.32 : 0.32),
    y + h,
    totemZ + (i % 4 < 2 ? -0.32 : 0.32),
  ]
  box(cut, totemX, y + 0.034, totemZ, 1.063, 0.17, 1.063)
  for (let i = 0; i < 4; i++) {
    rail(silver, truss(i, 0.13), truss(i, 21.4), 0.043)
    for (let j = 0; j < 30; j++) {
      const h = 0.15 + j * 0.705
      rail(silver, truss(i, h), truss(i + 1, h), 0.014)
      rail(silver, truss(i, h + (j % 2) * 0.705), truss(i + 1, h + (1 - (j % 2)) * 0.705), 0.019)
    }
  }
  for (let j = 0; j <= 6; j++) {
    const h = 0.54 + j * 3.41
    box(frames, totemX, y + h, totemZ, 0.39, 0.23, 0.46)
    box(m.lamp, totemX, y + h, totemZ - 0.258, 0.34, 0.164, 0.042)
  }
  for (const [x, z] of [
    [552.7, -239.4],
    [585.95, -239.44],
    [607.31, -232.09],
  ]) {
    const base = level(x, z)
    rail(frames, [x, base, z], [x, base + 5.8, z], 0.082, 0.059, 14)
    for (const [h, r, t, mat] of [
      [0.18, 0.153, 0.47, frames],
      [5.61, 0.44, 0.124, m.lamp],
      [5.75, 0.51, 0.17, frames],
    ] as const)
      add(new T.CylinderGeometry(r, r * 0.88, t, 24), mat, [x, base + h, z])
    rail(frames, [x, base + 5.13, z], [x + 1.02, base + 5.13, z], 0.022)
    box(m.red, x + 0.54, base + 4.166, z, 0.84, 1.88, 0.022)
    print('ART', x + 0.54, base + 4.176, z + 0.02, 0.808, 0.342, 0, '#8d192e', '#fff2df', 'bold 92px Georgia')
  }
}
