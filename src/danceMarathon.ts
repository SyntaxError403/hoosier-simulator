import * as T from 'three/webgpu'
import { printedCard } from './campusPeople'
import { parts } from './streetParts'

// Central courts of the Tennis Center, staged for IUDM. The stage layout
// and lighting are illustrative. https://www.iudm.org/marathon
export function danceMarathon(root: T.Group) {
  root.name = 'IU Dance Marathon'
  root.position.set(397, 4.38, -1814)
  root.rotation.y = Math.PI
  const solid = parts(root, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }))
  const steel = parts(
    root,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.48 }),
  )
  const coal = 0x201f2b,
    curtain = 0x272035,
    silver = 0xaaaaaf,
    red = 0x9b1434
  const { box } = solid
  const neon = parts(root, new T.MeshStandardMaterial({ vertexColors: true, emissive: 0x48223f }))
  function card(
    lines: string[],
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    ink = '#fff8e6',
    yaw = 0,
  ) {
    const panel = printedCard(w, h, lines, bg, ink)
    panel.rotation.y = yaw
    panel.position.set(x, y, z)
    root.add(panel)
    return panel
  }
  // Low sports building, metal roof, long horizontal glazing and north doors.
  box(0x605e66, -2, 9.87, 0, 139.42, 0.35, 37.4)
  box(0xaa896c, -2, 3.96, -18.64, 139, 11.65, 0.51)
  for (const s of [-1, 1]) {
    const w = 66.8 - s * 2
    const mid = s * (2.6 + w / 2)
    box(0xa4856e, mid, 3.75, 18.37, w, 11.9, 0.46)
    box(0xc6b894, mid, 6.85, 18.7, w, 1.86, 0.13)
    box(0x344658, mid, 4.89, 18.7, w, 1.76, 0.14)
    for (let i = 0; i < 32; i++) box(0xadaa9d, s * (2.7 + i * 2), 4.89, 18.8, 0.066, 1.76, 0.15)
    box(0x968072, s * 69 - 2, 3.9, 0, 0.49, 11.8, 37.2)
    box(curtain, s * 24, 4.9, 0, 0.26, 10, 37)
    box(0x203249, s * 46 - 2, 4.1, 0, 44, 10.7, 36)
    steel.box(silver, s * 2.63, 2, 19, 0.135, 4.5, 0.2)
    for (let i = -17; i < 18; i++) box(i % 2 ? 0x34284b : curtain, 23.65 * s, 4.41, i, 0.2, 9, 0.956)
    for (let i = -1; i <= 1; i++)
      card(
        [i === 0 ? 'IUDM' : 'RILEY', i === 0 ? '36 HOURS' : 'FOR THE KIDS'],
        s * 23.44,
        5.3,
        11 * i,
        6,
        2.5,
        i === 0 ? '#115f93' : '#a31135',
        '#fff6cc',
        (-s * Math.PI) / 2,
      )
  }
  box(coal, 0, 6.4, 18.51, 5.55, 6.9, 0.6)
  box(red, 0, 3.88, 19, 10, 0.32, 3.36)
  card(['INDIANA TENNIS CENTER'], 0, 4.79, 18.98, 10.77, 1.05, '#890f27')
  card(['IU DANCE MARATHON'], 0, 3.43, 20.71, 8.34, 0.7, '#164779')
  card(['EXIT'], 0, 3.31, 17.98, 1.45, 0.6, '#11734e', '#ffffff', Math.PI)
  // Court surface, tape lines and stage wash. Colour is baked to a single
  // canvas so the washes don't add a light pass to the rest of campus.
  const sheet = document.createElement('canvas')
  sheet.width = 1536
  sheet.height = 1152
  const ctx = sheet.getContext('2d')!
  ctx.fillStyle = '#29424c'
  ctx.fillRect(0, 0, 1536, 1152)
  ctx.lineWidth = 3
  for (let k = 0; k < 3; k++) {
    const a = k * 512
    ctx.fillStyle = '#243355'
    ctx.fillRect(a + 74, 174, 364, 804)
    ctx.strokeStyle = '#8291a1'
    for (const pad of [74, 127]) ctx.strokeRect(a + pad, 174, 512 - 2 * pad, 804)
    ctx.strokeRect(a + 127, 350, 258, 452)
    ctx.strokeRect(a + 127, 350, 129, 452)
  }
  for (let i = 0; i < 12; i++) {
    const x = 170 + (i % 6) * 235,
      y = 320 + Math.floor(i / 6) * 502
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 285)
    glow.addColorStop(0, i % 2 ? '#f03cabc9' : '#1aa7f4d4')
    glow.addColorStop(1, '#46308100')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 1536, 1152)
  }
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const floor = new T.Mesh(
    new T.PlaneGeometry(48, 36.98).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({ map, roughness: 0.62, emissiveMap: map, emissive: 0x919191 }),
  )
  floor.position.y = 0.003
  floor.receiveShadow = true
  root.add(floor)
  box(coal, 0, 0.555, -14.36, 20, 1.11, 7.44)
  steel.box(silver, 0, 1.123, -14.36, 20, 0.054, 7.44)
  box(0x161221, 0, 4.94, -17.68, 47.6, 9.88, 0.27)
  for (let i = -32; i <= 32; i++) box(i % 2 ? 0x3d2743 : 0x382648, i * 0.71, 4.93, -17.4, 0.65, 9.84, 0.24)
  const palette = [0xfd406c, 0xf27db1, 0x58d7ed, 0xffc649]
  for (let i = -6; i <= 6; i++) {
    const z = i * 2.84
    steel.box(0x394458, 0, 9.43, z, 48, 0.54, 0.21)
    if (i % 2) continue
    for (const y of [8.24, 8.73]) steel.rail([-23.8, y, z], [23.8, y, z], 0.066, silver)
    for (let j = -23; j < 24; j++) steel.rail([j, 8.24, z], [j + 0.97, 8.73, z], 0.029, silver)
    for (let k = -6; k <= 6; k++) {
      const u = k * 3.43
      steel.box(coal, u, 8.03, z, 0.32, 0.45, 0.37)
      neon.box(palette[(i + k + 12) % 4], u, 7.797, z, 0.279, 0.033, 0.3)
    }
  }
  const halo = new T.MeshBasicMaterial({
    color: 0x63c4ff,
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const beams: T.Mesh[] = []
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      box(0x1c1926, s * 9.63, 1.5 + i * 0.58, -12, 0.89, 0.54, 0.79)
      steel.box(0x32313e, s * 9.63, 1.5 + i * 0.58, -11.583, 0.81, 0.42, 0.04)
    }
    for (let i = 0; i < 4; i++) {
      const mat = halo.clone()
      mat.color.setHex(palette[i])
      const beam = new T.Mesh(new T.ConeGeometry(1.35, 8.5, 22, 1, true).translate(0, -4.25, 0), mat)
      beam.position.set((1.6 + i * 3.44) * s, 8, -10.6)
      root.add(beam)
      beams.push(beam)
      neon.box(palette[i], s * (6.54 + i * 0.65), 4.57, -15.81, 0.177, 6.14, 0.23)
    }
    card(['FOR', 'THE', 'KIDS'], s * 16.84, 4.96, -16.91, 4.21, 6.63, s > 0 ? '#027fac' : '#ba1759')
    card(['RILEY'], s * 6, 0.6, -10.6, 4.09, 0.81, '#ae1738')
  }
  card(['INDIANA UNIVERSITY', 'DANCE MARATHON'], 0, 5, -15.77, 12.17, 4.71, '#1e2970')
  card(['IUDM   •   36 HOURS'], 0, 0.59, -10.59, 6.78, 0.93, '#067ba4')
  const lights = new T.Group()
  root.add(lights)
  for (let j = 0; j < 4; j++) {
    const mat = new T.MeshBasicMaterial({ color: palette[j] })
    const lamps = new T.InstancedMesh(new T.SphereGeometry(0.079, 10, 8), mat, 22)
    for (let n = 0; n < 22; n++)
      lamps.setMatrixAt(n, new T.Matrix4().makeTranslation(-10.8 + n + j * 0.25, 1.45, -10.79))
    lights.add(lamps)
  }
  solid.done()
  steel.done()
  neon.done()
  let time = 0
  return (dt: number) => {
    time += dt
    for (const [i, beam] of beams.entries()) {
      beam.rotation.z = Math.sin(time * 0.72 + i * 1.6) * 0.44
      beam.rotation.x = -0.38 - 0.22 * Math.cos(time * 0.52 + i * 0.78)
    }
    lights.children.forEach((l, i) => (l.scale.y = 1 + 0.046 * Math.sin(time * 6.28 + i * 1.5)))
  }
}
