import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { randomSource } from './site'

// The Kirkwood dining aisle. All artwork is drawn locally or photographed
// inside the simulator. Keep the original reference photos out of the build.
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
export const table = new T.Vector3(-1.375, 0.794, -2.18)

export function nicksRoom() {
  const scene = new T.Scene()
  scene.name = 'Nick’s · Front room'
  scene.background = new T.Color(0x180d09)
  const rng = randomSource(423)
  const batches = new Map<T.Material, T.BufferGeometry[]>()
  const mat = (color: number, roughness = 0.62, map: T.Texture | null = null) =>
    new T.MeshStandardMaterial({ color, roughness, map })
  const dark = mat(0x271b1b),
    gold = mat(0xd1964a, 0.29),
    seat = mat(0x2d1b23, 0.37)
  const wood = paint(512, 256, (c) => {
    c.fillStyle = '#ad7a5d'
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 1700; i++) {
      c.strokeStyle = i % 3 ? '#4b261823' : '#ffdfb61e'
      c.lineWidth = rng() * 2
      const y = rng() * 256,
        a = rng() * 800 - 400
      c.beginPath()
      c.moveTo(a, y)
      c.bezierCurveTo(a + 166, y + rng() * 6, a + 230, y - rng() * 9, a + 512, y + rng() * 5)
      c.stroke()
    }
  })
  const red = mat(0xde515f, 0.36, wood),
    walnut = mat(0x774431, 0.41, wood),
    trim = mat(0xce8049, 0.31, wood)
  const paper = paint(1024, 768, (c) => {
    c.fillStyle = '#ffeecb'
    c.fillRect(0, 0, 1024, 768)
    const ads = [
      'BLOOMINGTON',
      'THE DAILY',
      '1927',
      'KIRKWOOD',
      'HUT NEWS',
      'FIVE TITLES',
      'LITTLE 500',
      'THE OLD OAKEN BUCKET',
    ]
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        c.save()
        c.translate(i * 256 + 5, j * 192 + 4)
        c.fillStyle = rng() > 0.77 ? '#7e342d' : '#332923'
        c.font = 'bold 30px Georgia'
        c.fillText(ads[(i + 3 * j) % 8], 3, 27, 237)
        c.fillRect(3, 34, 238, 2)
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 29; b++) c.fillRect(a * 80 + 3, 41 + b * 4.8, 47 + rng() * 27, 1 + rng())
        c.fillRect(5, 42, 70, 73)
        c.fillStyle = '#edca91'
        c.font = 'bold 40px Georgia'
        c.fillText(i % 2 ? 'IU' : 'B', 14, 91)
        c.restore()
      }
  })
  const news = mat(0xfff2df, 0.34, paper)
  const plaster = mat(0xe6cfac)
  const blacks = mat(0x171419)
  const glow = (color: number, power: number) =>
    new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power })
  const hot = glow(0xffd48d, 3.5),
    green = glow(0x44e78c, 1.9),
    scarlet = glow(0xff241a, 2.3)
  const add = (m: T.Material, g: T.BufferGeometry, x: number, y: number, z: number) => {
    if (!batches.has(m)) batches.set(m, [])
    batches.get(m)!.push((g.index ? g.toNonIndexed() : g).translate(x, y, z))
  }
  function box(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    roll = 0,
  ) {
    const g = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d)
    add(m, g.rotateZ(roll), x, y, z)
  }
  function panel(m: T.Material, x: number, y: number, z: number, w: number, h: number, angle = 0) {
    add(m, new T.PlaneGeometry(w, h).rotateY(angle), x, y, z)
  }
  function label(text: string, bg: string, fg: string, emission = 0.4) {
    const map = paint(512, 144, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, 512, 144)
      c.strokeStyle = fg
      c.lineWidth = 4
      c.strokeRect(6, 6, 500, 132)
      c.textAlign = 'center'
      c.fillStyle = fg
      c.font = 'bold 92px Georgia'
      c.fillText(text, 256, 102, 474)
    })
    const m = mat(0xffffff, 0.45, map)
    m.emissive.set(0xffffff)
    m.emissiveMap = map
    m.emissiveIntensity = emission
    return m
  }
  const floorMap = paint(384, 1536, (c) => {
    c.fillStyle = '#4e3e37'
    c.fillRect(0, 0, 384, 1536)
    for (let j = 0; j < 75000; j++) {
      c.fillStyle = j % 3 ? '#160e051b' : '#fce9ce16'
      c.fillRect(rng() * 384, rng() * 1536, 1 + rng() * 3, 1 + rng())
    }
    for (let y = 160; y < 1480; y += 340) {
      const g = c.createRadialGradient(192, y, 1, 192, y, 69)
      g.addColorStop(0, '#efcd825e')
      g.addColorStop(1, '#f8df9200')
      c.fillStyle = g
      c.fillRect(120, y - 70, 144, 140)
    }
    c.fillStyle = '#efddbc'
    c.textAlign = 'center'
    c.font = 'bold italic 27px Georgia'
    c.fillText('Nick’s', 192, 1396)
  })
  add(mat(0xffffff, 0.32, floorMap), new T.PlaneGeometry(5.6, 21).rotateX(-Math.PI / 2), 0, 0, -9.5)
  const photos = [2, 9, 13, 6, 8, 23].map((id) => {
    const t = new T.TextureLoader().load('/nicks/print' + id + '.jpg')
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return mat(0xffe0b4, 0.41, t)
  })
  const indiana = label('INDIANA', '#951424', '#fff0b1', 1.25)
  const back = label('Nick’s English Hut', '#fff0cb', '#922020', 0.58)
  const exit = label('EXIT', '#921622', '#fff5ee', 1.25)
  for (const s of [-1, 1]) {
    box(walnut, s * 2.8, 1.61, -9.5, 0.15, 3.25, 21)
    box(plaster, s * 1.4, 3.66, -9.5, 3.17, 0.125, 21, 0, -s * 0.466)
    for (const y of [0.18, 1.32, 2.55, 2.91]) box(trim, s * 2.69, y, -9.5, 0.09, 0.08, 21)
    for (let i = 0; i < 15; i++) {
      const z = 0.67 - i * 1.438
      box(dark, s * 1.4, 3.54, z, 3.19, 0.16, 0.17, 0.008, -s * 0.466)
      box(dark, s * 2.629, 1.5, z, 0.16, 3, 0.17)
      if (i === 14) continue
      const a = (-s * Math.PI) / 2
      for (let j = 0; j < 2; j++) {
        const y = 1.83 + j * 0.76,
          w = j ? 1.04 : 1.17,
          h = j ? 0.48 : 0.82
        box(blacks, s * 2.677, y, z - 0.715, 0.085, h + 0.08, w + 0.08)
        box(gold, s * 2.625, y, z - 0.715, 0.013, h + 0.012, w + 0.012)
        panel(
          j && i % 3 === 0 ? indiana : photos[(i * 5 + j + (s === 1 ? 3 : 0)) % 6],
          s * 2.61,
          y,
          z - 0.715,
          w,
          h,
          a,
        )
      }
      add(hot, new T.CylinderGeometry(0.071, 0.092, 0.32, 12), s * 2.52, 2.6, z)
      for (const y of [2.425, 2.78])
        add(dark, new T.CylinderGeometry(0.116, 0.116, 0.042, 16), s * 2.52, y, z)
      for (const dz of [-0.067, 0, 0.067]) box(dark, s * 2.43, 2.6, z + dz, 0.017, 0.35, 0.014)
    }
    for (let i = 0; i < 6; i++) {
      const z = table.z - 2.065 * i
      // Twin high-backed booths with inset vinyl pads and a hardwood cap.
      for (const d of [-1, 1]) {
        box(red, s * 1.58, 0.664, z + d * 0.96, 1.84, 1.33, 0.139, 0.029)
        box(trim, s * 1.58, 1.342, z + d * 0.96, 1.855, 0.051, 0.157, 0.015)
        box(red, s * 1.58, 0.205, z + d * 0.707, 1.77, 0.41, 0.428, 0.022)
        box(seat, s * 1.58, 0.451, z + d * 0.707, 1.779, 0.109, 0.453, 0.048)
        box(red, s * 1.58, 0.812, z + d * 0.864, 1.77, 0.623, 0.078, 0.035)
      }
      box(dark, s * 1.677, 0.388, z, 0.124, 0.776, 0.218)
      box(trim, s * 1.677, 0.749, z, 1.687, 0.078, 0.832, 0.028)
      add(news, new T.PlaneGeometry(1.66, 0.805).rotateX(-Math.PI / 2), s * 1.677, 0.794, z)
      const x = s * 2.18
      add(gold, new T.CylinderGeometry(0.044, 0.085, 0.032, 24), x, 0.81, z)
      add(gold, new T.CylinderGeometry(0.012, 0.019, 0.605, 12), x, 1.115, z)
      add((i + s) % 3 ? green : scarlet, new T.CylinderGeometry(0.056, 0.144, 0.17, 24), x, 1.44, z)
      add(hot, new T.SphereGeometry(0.05, 16, 10), x, 1.376, z)
      box(dark, x, 0.865, z - 0.24, 0.147, 0.15, 0.098, 0.015)
      box(plaster, x, 0.905, z - 0.186, 0.116, 0.058, 0.02)
      for (const d of [-1, 1]) {
        add(
          d === -1 ? red : gold,
          new T.CylinderGeometry(0.021, 0.033, 0.153, 16),
          x + d * 0.052,
          0.871,
          z + 0.212,
        )
        add(hot, new T.CylinderGeometry(0.004, 0.017, 0.046, 10), x + d * 0.052, 0.969, z + 0.212)
      }
    }
    // Front windows and the narrow door to Kirkwood.
    box(walnut, s * 1.72, 1.53, 0.82, 2.26, 3.1, 0.16)
    panel(photos[3], s * 1.708, 1.54, 0.71, 1.932, 1.66, Math.PI)
    for (const x of [1.045, 1.72, 2.396]) box(dark, s * x, 1.55, 0.688, 0.044, 1.7, 0.068)
    box(dark, s * 1.72, 2.068, 0.68, 2, 0.065, 0.069)
  }
  box(walnut, 0, 1.52, 0.89, 1.23, 3, 0.18)
  panel(exit, 0, 2.53, 0.78, 0.54, 0.219, Math.PI)
  box(gold, 0.37, 1, 0.747, 0.065, 0.38, 0.075)
  box(dark, 0, 4.17, -9.5, 0.13, 0.2, 21)
  for (const z of [-1.46, -5.77, -10.08, -14.39, -18.7]) {
    box(dark, 0, 3.926, z, 0.032, 0.54, 0.032)
    add(indiana, new T.CylinderGeometry(0.362, 0.362, 0.213, 64, 1, true, -1.85, 3.7), 0, 3.53, z)
    add(hot, new T.CylinderGeometry(0.357, 0.357, 0.031, 32), 0, 3.401, z)
    for (const h of [3.41, 3.65])
      add(gold, new T.TorusGeometry(0.366, 0.015, 8, 36).rotateX(Math.PI / 2), 0, h, z)
    const lamp = new T.PointLight(0xffdfb5, 8.3, 6.9, 1.8)
    lamp.position.set(0, 3.23, z)
    scene.add(lamp)
  }
  // End wall, game on TV, brass-trimmed back bar and signed panel.
  box(walnut, 0, 2.05, -19.97, 5.62, 4.43, 0.16)
  box(walnut, -0.96, 1.53, -14, 3.5, 3.1, 0.19)
  box(dark, 0, 2.575, -13.866, 1.99, 1.21, 0.1)
  panel(photos[1], 0, 2.575, -13.802, 1.894, 1.132)
  panel(back, -0.86, 1.68, -13.875, 2.84, 0.529)
  panel(label('WALL OF FAME', '#432719', '#ffe7a0'), -1.208, 1.12, -13.879, 1.86, 0.375)
  const signed = paint(512, 192, (c) => {
    c.fillStyle = '#e7ce9d'
    c.fillRect(0, 0, 512, 192)
    for (let j = 0; j < 138; j++) {
      c.save()
      c.translate(rng() * 490, rng() * 186)
      c.rotate(rng() - 0.58)
      c.fillStyle = j % 4 ? '#2e1517' : '#6f0e21'
      c.font = 'italic 11px cursive'
      c.fillText(
        ['Go Big Red', 'Hoosiers', 'B-town', 'Class of ’89', 'Hoo Hoo Hoo', 'Little 500'][j % 6],
        0,
        0,
      )
      c.restore()
    }
  })
  panel(mat(0xffffff, 0.71, signed), -0.932, 0.45, -13.875, 2.421, 0.824)
  box(red, -1.46, 0.529, -16.91, 2.42, 1.05, 3.79)
  box(trim, -1.42, 1.09, -16.91, 2.65, 0.09, 3.86, 0.02)
  for (let j = 0; j < 5; j++) {
    add(seat, new T.CylinderGeometry(0.187, 0.187, 0.105, 18), 0.287, 0.74, -15.45 - 0.69 * j)
    add(gold, new T.CylinderGeometry(0.04, 0.067, 0.712, 12), 0.287, 0.35, -15.45 - 0.69 * j)
  }
  for (const y of [1.39, 1.92, 2.45]) {
    box(trim, -2.369, y, -17.13, 0.49, 0.069, 4.58)
    for (let k = 0; k < 35; k++) {
      const z = -19.29 + 0.126 * k
      add(
        [green, red, walnut, trim][k % 4],
        new T.CylinderGeometry(0.039, 0.054, 0.224, 10),
        -2.28,
        y + 0.151,
        z,
      )
      add(gold, new T.CylinderGeometry(0.015, 0.028, 0.099, 8), -2.28, y + 0.31, z)
    }
  }
  panel(indiana, 0.78, 2.34, -19.875, 2.37, 0.653)
  for (const [m, parts] of batches) scene.add(new T.Mesh(mergeGeometries(parts), m))
  scene.add(new T.HemisphereLight(0xffeee5, 0xc2a294, 1.19))
  const lamp = new T.PointLight(0xffecc1, 1.55, 2.12)
  lamp.position.copy(table).add(new T.Vector3(-0.34, 0.78, 0.25))
  scene.add(lamp)
  return {
    scene,
    allowed: (x: number, z: number) => {
      if (Math.abs(x) > 2.292 || z > 0.43 || z < -19.39) return false
      if (z < -0.805 && z > -13.01) return Math.abs(x) < 0.505
      if (z <= -13.55 && z > -14.47) return x > 1.278
      if (z <= -14.47 && z > -19.13) return x > 0.78
      return true
    },
  }
}
