import * as T from 'three/webgpu'
import { parkLamps } from './arboretumSite'
import { parts } from './streetParts'
import { level, randomSource } from './site'

// Two-sided, stitched banners. Both faces use the same print in reading order.
function prints() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 576
  const c = canvas.getContext('2d')!
  const cream = '#fff6db',
    red = '#98172a',
    dark = '#631423',
    gold = '#e0ac60'
  const rng = randomSource(1530)
  const text = (label: string, y: number, size: number, style = 'bold Georgia', w = 228) => {
    c.font = style.replace(' ', ' ' + size + 'px ')
    c.fillText(label, 128, y, w)
  }
  function trident(x: number, y: number, scale: number) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    c.fill(
      new Path2D(
        'M-24 0 H24 V12 H13 V94 H35 V30 H27 V18 H67 V30 H59 V106 L48 118 H13 V143 H27 V155 H-27 V143 H-13 V118 H-48 L-59 106 V30 H-67 V18 H-27 V30 H-35 V94 H-13 V12 H-24Z',
      ),
    )
    c.restore()
  }
  c.textAlign = 'center'
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(256 * i, 0)
    const ink = i === 1 ? red : cream
    c.fillStyle = i === 1 ? cream : red
    c.fillRect(0, 0, 256, 576)
    c.fillStyle = i === 1 ? '#eedbb2' : dark
    for (let j = 0; j < 6; j++) c.fillRect(11 + 42 * j, 0, 17, 576)
    c.fillStyle = i === 1 ? cream : red
    c.fillRect(0, 62, 256, 449)
    c.fillStyle = ink
    c.strokeStyle = ink
    for (const y of [62, 506]) c.fillRect(0, y, 6 + 250, 7)
    if (i === 0) {
      text('H O M E', 126, 27, 'bold Helvetica')
      trident(128, 171, 1.14)
      text('INDIANA', 426, 46)
      text('UNIVERSITY', 464, 25, 'bold Helvetica')
    } else if (i === 1) {
      text('B L O O M I N G T O N', 113, 18, 'bold Helvetica', 214)
      text('Little', 202, 78, 'italic Georgia')
      text('500', 296, 109, '900 Helvetica')
      // Fixed gear racer with drop bars and a fine spoke pattern.
      for (const x of [67, 189]) {
        c.lineWidth = 6
        c.beginPath()
        c.arc(x, 403, 45, 0, Math.PI * 2)
        c.stroke()
        c.lineWidth = 1
        for (let j = 0; j < 22; j++) {
          const a = (Math.PI * j) / 11
          c.beginPath()
          c.moveTo(x, 403)
          c.lineTo(x + 43 * Math.cos(a), 403 + 43 * Math.sin(a))
          c.stroke()
        }
      }
      c.lineWidth = 6
      c.lineJoin = 'round'
      c.stroke(
        new Path2D(
          'M67 403 L116 406 L171 349 L99 349 Z M116 406 L92 330 M81 330 H106 M189 403 L163 328 L190 328 C207 329 206 349 192 349',
        ),
      )
      text('THE GREATEST WEEKEND', 486, 16, 'bold Helvetica')
    } else {
      trident(128, 95, 0.54)
      text('Welcome', 247, 54, 'italic Georgia')
      text('T O   B – T O W N', 291, 22, 'bold Helvetica')
      for (const x of [47, 209]) {
        c.fillRect(x - 15, 366, 30, 98)
        c.fillRect(x - 18, 364, 36, 8)
        c.fillRect(x - 18, 409, 36, 7)
        c.fill(new Path2D('M' + (x - 18) + ' 364 l18 -22 18 22Z'))
      }
      c.lineWidth = 9
      c.stroke(
        new Path2D(
          'M67 463 V404 H100 V463 M156 463 V404 H189 V463 M68 444 C68 410 98 410 98 444 M157 444 C157 410 188 410 188 444',
        ),
      )
      c.fillRect(13, 462, 230, 6)
    }
    c.fillStyle = gold
    c.fillRect(0, 71, 256, 3)
    c.fillRect(0, 501, 256, 3)
    c.strokeStyle = ink
    c.lineWidth = 1.5
    c.setLineDash([4, 3])
    c.strokeRect(6, 15, 244, 546)
    // A fine weave and very mild roller mottling.
    for (let j = 0; j < 5000; j++) {
      c.fillStyle = j % 2 ? '#fffbde0d' : '#2700090a'
      c.fillRect(rng() * 246 + 4, rng() * 576, 4 + rng() * 5, 1)
    }
    c.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 6
  return new T.MeshStandardMaterial({ map, roughness: 0.94 })
}

export function banners(parent: T.Group) {
  const print = prints()
  const mount = new T.Group()
  const metal = parts(
    mount,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.57, metalness: 0.5 }),
  )
  for (const y of [-0.747, 0.747]) {
    metal.rail([0, y, 0], [0.95, y, 0], 0.018, 0x434542)
    metal.rail([0, y - 0.048, 0], [0, y + 0.048, 0], 0.092, 0x262e2c)
    metal.add(new T.SphereGeometry(0.028, 10, 8).translate(0.952, y, 0), 0xb99a61)
    metal.box(0x31332d, 0.099, y, 0, 0.088, 0.108, 0.073, 0.01)
  }
  metal.done()
  function cloth(style: number) {
    const g = new T.PlaneGeometry(0.729, 1.494, 10, 16)
    const p = g.attributes.position,
      uv = g.attributes.uv
    const target = p.clone()
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      const bulge = Math.sin(v * Math.PI)
      const h = Math.sin(10 * u + v * 2 + style) * 0.012
      p.setXYZ(i, p.getX(i) + 0.524, p.getY(i), bulge * (0.035 + h))
      target.setXYZ(i, p.getX(i), p.getY(i), bulge * (-0.029 - h + 0.018 * Math.sin(5 * u - v * 4)))
      uv.setX(i, (style + 0.012 + 0.976 * u) / 3)
    }
    g.computeVertexNormals()
    g.morphAttributes.position = [target]
    // Reverse winding and mirror UVs so the reverse is printed correctly.
    const back = g.clone(),
      bu = back.attributes.uv,
      idx = back.index!
    for (let i = 0; i < bu.count; i++) bu.setX(i, (style * 2 + 1) / 3 - bu.getX(i))
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i)
      idx.setX(i, idx.getX(i + 1))
      idx.setX(i + 1, a)
    }
    back.computeVertexNormals()
    return [g, back]
  }
  const designs = [0, 1, 2].map(cloth)
  const flags: { root: T.Group; faces: T.Mesh[]; phase: number; bounds: T.Sphere }[] = []
  function attach(x: number, z: number, dir: number, style: number, y = 3.2, angle = 0) {
    const root = mount.clone()
    root.name = 'Street banner · ' + ['Indiana University', 'Little 500', 'Welcome to B–Town'][style]
    root.position.set(x, level(x, z) + y, z)
    root.rotation.y = Math.PI * 0.5 * dir + angle
    const faces = designs[style].map((g) => new T.Mesh(g, print))
    root.add(...faces)
    parent.add(root)
    flags.push({ root, faces, phase: x * 0.38 + z * 0.25, bounds: new T.Sphere(root.position, 1.3) })
  }
  for (let i = 0; i < 6; i++)
    for (const s of [-1, 1]) {
      if (i === 2 && s < 0) continue
      attach(-49 - i * 17, 5 * s, -s, (i + (s < 0 ? 1 : 2)) % 3)
    }
  // Hang on the non-lamp side of the curved gooseneck arms.
  attach(2.32, -7.72, 1, 0, 3.22)
  attach(19.72, -8.14, 1, 1, 3.22)
  attach(26.4, 7.26, -1, 0, 3.22)
  attach(34, -5.57, 1, 0, 3.22)
  attach(39, 7.08, -1, 1, 3.22)
  for (const [i, [x, z]] of parkLamps.entries()) attach(x, z, 1, i % 2, 3.28, 1.08)
  let t = 0
  return (dt: number, camera: T.PerspectiveCamera, frustum: T.Frustum, max: number) => {
    t += dt
    for (const { root, bounds, faces, phase } of flags) {
      root.visible =
        camera.position.distanceToSquared(root.position) < max * max && frustum.intersectsSphere(bounds)
      if (!root.visible) continue
      const wind = 0.5 + 0.29 * Math.sin(t * 1.84 + phase) + 0.18 * Math.cos(t * 3.27 + phase)
      for (const face of faces) face.morphTargetInfluences![0] = wind
    }
  }
}
