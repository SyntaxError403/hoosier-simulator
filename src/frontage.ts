import * as T from 'three/webgpu'
import type { Building } from './world'
import { phone } from './resources'

// Windows, signage, masonry, shade cloth and woodwork are batched by tile.
// Sharing the wall coordinate system keeps them aligned to angled corners.
import type { Faces as Batch } from './districts'
type Project = (a: number, h: number, depth: number, u?: number, v?: number) => number[]
type Band = (
  mesh: Batch,
  a: number,
  w: number,
  y: number,
  h: number,
  t: number,
  d: number,
  tone: number,
) => void

// One small atlas per occupied district, built only when a named entrance is drawn.
export function streetSigns(buildings: Building[], sheet: Batch) {
  let canvas: HTMLCanvasElement | undefined,
    row = 0
  const rows = buildings.filter((b) => b.front?.[6]).length
  const w = phone ? 224 : 384,
    h = phone ? 40 : 64
  function draw(
    q: Project,
    name: string,
    x: number,
    y: number,
    d: number,
    width: number,
    height: number,
    bg: string,
  ) {
    if (!name || row >= rows) return
    if (!canvas) {
      canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = rows * h
    }
    const c = canvas.getContext('2d')!
    c.fillStyle = bg
    c.fillRect(0, h * row, w, h)
    c.fillStyle = '#fff4db'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold ' + Math.round(h * 0.64) + 'px Georgia, serif'
    c.fillText(name, w / 2, h * (row + 0.53), w - 26)
    const lo = 1 - (row + 0.965) / rows,
      hi = 1 - (row + 0.035) / rows
    const a = x - width / 2,
      b = x + width / 2
    sheet.quad(
      q(a, y, d, 0.009, lo),
      q(b, y, d, 0.991, lo),
      q(b, y + height, d, 0.991, hi),
      q(a, y + height, d, 0.009, hi),
      1,
    )
    row++
  }
  function material() {
    if (!canvas) return
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return new T.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: 0x8e8e8e,
      roughness: 0.82,
      side: T.DoubleSide,
    })
  }
  return {
    draw,
    material,
    dispose() {
      if (canvas) canvas.width = canvas.height = 0
    },
  }
}

const paint = [0x334b43, 0x392d31, 0x204164, 0x754033, 0x5b3925, 0x30383f, 0x4c5052]
const fabric = [0x275449, 0x823239, 0x243b5b, 0x985332, 0x535139, 0x24424a, 0x6a293e]

const downtownSigns = [
  { area: [-810, -748, -18, -7], name: 'The Tap', color: '#193e4a' },
  { area: [-804, -785, -52, -20], name: 'Crazy Horse', color: '#6b2227' },
  { area: [-764, -759, -29, -18], name: 'ALLEY BAR', color: '#36211d' },
  { area: [-749, -731, -52, -13], name: 'Fountain Square', color: '#263948' },
  { area: [-733, -708, -31, -12], name: 'Bloomington', color: '#394434' },
  { area: [-708, -678, -39, -12], name: 'Kirkwood', color: '#283f4d' },
  { area: [-681, -652, -31, -12], name: 'Downtown', color: '#612c2d' },
  { area: [-654, -628, -31, -12], name: 'College Square', color: '#34463c' },
  { area: [-630, -607, -32, -12], name: 'City Shops', color: '#514038' },
  { area: [-806, -756, -69, -53], name: 'The Bishop', color: '#384651' },
  { area: [-753, -728, -68, -54], name: 'Farm', color: '#314e3d' },
  { area: [-724, -694, -67, -52], name: 'Village Deli', color: '#854129' },
  { area: [-688, -657, -68, -53], name: 'Btown Diner', color: '#304856' },
]

function mappedStoreSign(q: Project, wood: Batch, sign: ReturnType<typeof streetSigns>,
  b: Building, len: number, eave: number, seed: number) {
  const [x, z] = b.p.reduce((a, p) => [a[0] + p[0] / b.p.length, a[1] + p[1] / b.p.length], [0, 0])
  const found = downtownSigns.find(item => x >= item.area[0] && x <= item.area[1] && z >= item.area[2] && z <= item.area[3])
  const name = found?.name ?? b.front?.[6]
  if (!name || len < 3.2) return
  const width = Math.min(len - 0.28, Math.max(1.5, name.length * 0.2))
  const center = len * (0.44 + (seed % 13) / 100)
  const y = Math.max(eave - 1.05, 3.2)
  const bg = found?.color ?? '#' + paint[seed % paint.length].toString(16).padStart(6, '0')
  wood.quad(q(center-width/2,y,0.31),q(center+width/2,y,0.31),q(center+width/2,y+.43,0.31),q(center-width/2,y+.43,0.31),.92)
  sign.draw(q,name,center,y+.215,.329,width-.12,.32,bg)
}

// A fixed choice per parcel, independent of stream order, quality or lighting.
export function variant(b: Building) {
  return Math.abs(Math.imul(Math.round(b.p[0][0] * 100), 7919) ^ Math.imul(Math.round(b.p[0][1] * 100), 4153))
}
export function streetWall(
  q: Project,
  strip: Band,
  wood: Batch,
  trim: Batch,
  sign: ReturnType<typeof streetSigns>,
  b: Building,
  len: number,
  ground: number,
  eave: number,
  style: number,
  seed: number,
) {
  if (b.front?.[6] || (b.p.some(([x,z])=>x > -820 && x < -590 && z > -85 && z < -4) && seed % 4 === 0))
    mappedStoreSign(q,wood,sign,b,len,eave,seed)
  const accent = seed % paint.length,
    room = b.front?.[5] !== 0
  function part(
    color: number,
    x: number,
    y: number,
    d: number,
    w: number,
    h: number,
    thickness = 0,
    tone = 1,
  ) {
    wood.pigment.setHex(color)
    strip(wood, x - w / 2, w, y, h, thickness, d, tone)
  }
  const light = 0xece1cd,
    iron = 0x34383b,
    coal = paint[accent],
    shade = fabric[accent]
  // Shadow line and a projecting metal drip edge above the window heads.
  part(iron, len / 2, eave - 0.343, 0.112, len, 0.086)
  part(style === 1 ? light : coal, len / 2, eave - 0.075, 0.239, len + 0.11, 0.104, 0.17)
  if (len > 5.5) {
    for (const x of [0.175, len - 0.175]) {
      part(style === 3 ? 0xb9a586 : coal, x, ground + 0.14, 0.173, 0.101, eave - ground - 0.51, 0.095)
      part(iron, x, ground + 0.27, 0.18, 0.141, 0.118)
    }
  }
  function fixture(x: number, y: number, depth = 0.205) {
    part(iron, x, y, depth, 0.18, 0.44, 0.147)
    part(0xffdda0, x, y + 0.071, depth + 0.015, 0.126, 0.266)
  }
  function lettering(text: string, x: number, y: number, d: number, w: number, h: number) {
    if (!text) return
    const span = Math.min(w, Math.max(1.18, text.length * 0.193))
    const base = '#' + coal.toString(16).padStart(6, '0')
    x = Math.max(span / 2 + 0.08, Math.min(len - span / 2 - 0.08, x))
    part(0xb59a72, x, y - 0.04, d, span + 0.08, h + 0.08, 0.063)
    sign.draw(q, text, x, y, d + 0.014, span, h, base)
  }
  function canopy(a: number, w: number, y: number, d: number) {
    const depth = room ? d : 0.32
    wood.pigment.setHex(shade)
    const h = Math.min(0.41, depth * 0.55)
    wood.quad(q(a, y, depth), q(a + w, y, depth), q(a + w, y + h, 0.08), q(a, y + h, 0.08), 1)
    for (const u of [a, a + w]) wood.triangle(q(u, y, depth), q(u, y, 0.08), q(u, y + h, 0.08), 0.78)
    part(shade, a + w / 2, y - 0.185, depth, w, 0.2, 0, 0.88)
    part(light, a + w / 2, y - 0.16, depth + 0.012, w, 0.025)
    if (seed % 3 === 0 && style === 2) {
      const n = Math.ceil(w / 0.67)
      for (let i = 0; i < n; i++) {
        const p = a + ((i + 0.25) * w) / n,
          t = p + (0.32 * w) / n
        wood.quad(
          q(p, y + 0.013, depth),
          q(t, y + 0.013, depth),
          q(t, y + h + 0.013, 0.08),
          q(p, y + h + 0.013, 0.08),
          0.93,
        )
      }
    }
  }
  function garage(x: number, y: number) {
    const w = Math.min(len - 0.41, 3.34),
      h = Math.min(eave - y - 0.49, 2.49)
    if (w < 0.8 || h < 0.64) return
    part(iron, x, y, 0.094, w, h, 0.083)
    for (let j = 0; j < 6; j++)
      part(light, x, y + 0.018 + (h * j) / 6, 0.124, w - 0.125, h / 6 - 0.041, 0, 0.77 + j * 0.03)
    for (const u of [-0.29, 0, 0.29]) part(coal, x + u * w, y + h * 0.71, 0.143, w * 0.247, h * 0.105)
    part(iron, x, y + h, 0.2, w + 0.16, 0.14, 0.19)
  }
  function bay(x: number, y: number, w: number, h: number, k: number, door: boolean) {
    if (door) {
      const top = y + h,
        span = Math.min(len - 0.38, w + 1.13, 2 * Math.min(x, len - x) - 0.1)
      const label = b.front?.[6] ?? ''
      if (style === 1) {
        // Timber porch with a real pitched pediment, soffit and fascia.
        const depth = room ? 1.02 : 0.36,
          rise = Math.min(0.78, eave - top - 0.39),
          u = x - span / 2,
          v = x + span / 2
        part(coal, x, y + 0.16, 0.128, w - 0.046, h * 0.48, 0.048)
        part(light, x, y + 0.23, 0.141, w * 0.68, h * 0.057)
        part(coal, x, top + 0.08, depth, span, 0.152, depth - 0.02)
        if (rise > 0.19) {
          wood.pigment.setHex(light)
          wood.triangle(
            q(u, top + 0.22, depth),
            q(v, top + 0.22, depth),
            q(x, top + 0.22 + rise, depth),
            0.87,
          )
          for (const t of [u, v]) {
            wood.pigment.setHex(coal)
            wood.quad(
              q(t, top + 0.24, 0.04),
              q(t, top + 0.24, depth + 0.12),
              q(x, top + 0.24 + rise, depth + 0.12),
              q(x, top + 0.24 + rise, 0.04),
              1,
            )
          }
        }
        for (const t of [u + 0.13, v - 0.13]) {
          part(light, t, y, depth - 0.07, 0.128, h + 0.11, 0.13)
          part(0xa29680, t, y, depth - 0.018, 0.211, 0.34, 0.201)
        }
        fixture(u + 0.04, y + 1.36)
      } else if (style === 2) {
        if (top + 0.87 < eave) lettering(label, x, top + 0.35, 0.398, Math.min(6.1, len - 0.33), 0.463)
        else lettering(label, x, top - 0.601, 0.302, Math.min(4.1, len - 0.46), 0.37)
        for (const s of [-1, 1]) fixture(x + s * (w / 2 + 0.26), y + 1.59)
      } else {
        const lip = style === 3 ? 0.94 : 0.73
        part(iron, x, top + 0.132, lip, span, 0.133, lip - 0.03)
        for (const s of [-1, 1]) {
          const u = x + s * (w / 2 + 0.25)
          strip(trim, u - 0.111, 0.222, y, h + 0.21, 0.33, 0.36, 0.97)
          fixture(u, y + 1.32, 0.466)
        }
        // A wide nameplate spans both projecting stone pilasters (0.36 m).
        lettering(label, x, top - 0.57, 0.404, Math.min(4.86, len - 0.45), 0.42)
      }
      return
    }
    if (style === 1) {
      if (w > 1.02 && seed % 4 !== 1) {
        for (const s of [-1, 1]) {
          const u = x + s * (w / 2 + 0.194)
          part(coal, u, y, 0.113, 0.306, h, 0.077)
          if (!phone && k < 2)
            for (const t of [0.12, 0.5, 0.84]) part(iron, u, y + h * t, 0.129, 0.246, 0.043)
        }
      }
    } else if (style === 2 && k === 0) {
      canopy(x - w * 0.5 - 0.074, w + 0.148, y + h - 0.035, 1.04)
      part(iron, x, y - 0.097, 0.174, w + 0.185, 0.109, 0.08)
      if (w > 1.65) part(coal, x, y, 0.118, 0.073, h)
    } else if (style === 4 && k > 0 && k < 5 && y - ground > 2.92 && w > 1.12) {
      const d = room ? 0.563 : 0.255
      strip(trim, x - w * 0.55, w * 1.1, y - 0.21, 0.15, d, d, 0.85)
      part(iron, x, y + 0.64, d, w * 1.09, 0.075, 0.056)
      const n = phone ? 4 : 7
      for (let i = 0; i <= n; i++) part(iron, x + (i / n - 0.5) * w, y - 0.1, d, 0.042, 0.776)
    } else if (style === 3) {
      for (const s of [-1, 1])
        strip(trim, x + s * (w * 0.5 + 0.052) - 0.054, 0.108, y - 0.086, h + 0.179, 0.121, 0.134, 0.885)
      if (k === 0) part(coal, x, y + h * 0.756, 0.132, w, 0.068)
    } else if (style === 5) part(iron, x, y + h * 0.63, 0.091, w, 0.094)
  }
  return { bay, garage }
}
