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

// The city footprint combines the ten historic storefronts. Divide its
// four north-facing runs at the surveyed setbacks, east to west.
export function fountainSquare(
  q: Project,
  strip: Band,
  wood: Batch,
  windows: Batch,
  brick: Batch,
  limestone: Batch,
  sign: ReturnType<typeof streetSigns>,
  len: number,
  ground: number,
  roof: number,
) {
  const count = len > 35 ? 5 : len > 18 ? 3 : 1
  const main = len > 13 && len < 15
  const width = len / count
  const stone = 0xe3d1ad,
    green = 0x18463d,
    brass = 0xd6ae6c
  function part(color: number, x: number, y: number, w: number, h: number, depth: number, thickness = 0) {
    wood.pigment.setHex(color)
    strip(wood, x - w / 2, w, y, h, thickness, depth, 1)
  }
  function glass(x: number, y: number, w: number, h: number, d: number, u: number, v: number) {
    const a = x - w / 2,
      b = x + w / 2
    windows.quad(
      q(a, y, d, u, v),
      q(b, y, d, u + 0.248, v),
      q(b, y + h, d, u + 0.248, v + 0.496),
      q(a, y + h, d, u, v + .496),
      .89 + .09 * Math.sin(x*7+y*18),
    )
  }
  for (let bay = 0; bay < count; bay++) {
    const x = width * (bay + 0.5)
    const cornice = roof + (main ? 1.04 : (bay % 3) * 0.27)
    const accent = main ? green : [0x4b302a, green, 0x5b2730][bay % 3]
    const wall = main ? limestone : brick
    const previous = wall.pigment.getHex()
    wall.pigment.setHex(main ? 0xffe8cd : [0xf2c8a8, 0xc3a99a, 0xffdcc1][bay % 3])
    strip(wall, x-width/2, width, ground-.35, cornice-ground+.35,.08,.04,1)
    wall.pigment.setHex(previous)
    for (const side of [-1, 1])
      part(stone, x + side * (width / 2 - 0.14), ground - 0.3, 0.28, cornice - ground + 0.3, 0.21, 0.18)
    part(accent, x, cornice - 0.62, width, 0.55, 0.23, 0.18)
    part(stone, x, cornice - 0.08, width, 0.16, 0.44, 0.42)
    for (let j = 0; j < width * 2 - 1; j++)
      part(brass, x - width / 2 + 0.36 + j * 0.5, cornice - 0.43, 0.18, 0.28, 0.32, 0.1)
    const columns = main ? 5 : 3
    for (let j = 0; j < columns; j++) {
      const u = x + width * ((j + 0.5) / columns - 0.5)
      const w = Math.min(1.62, (width / columns) * 0.64)
      for (let floor = 0; floor < 2; floor++) {
        const y = ground + 5.1 + floor * 3.78
        part(stone, u, y - 0.12, w + 0.29, 2.86, 0.14, 0.1)
        part(accent, u, y, w, 2.58, 0.16)
        glass(u, y + 0.08, w - 0.16, 2.42, 0.17, 0.001 + 0.25 * ((j + bay + floor) % 3), 0.502)
        part(stone, u, y - 0.17, w + 0.47, 0.16, 0.32, 0.22)
        part(stone, u, y + 2.65, w + 0.48, 0.18, 0.31, 0.22)
        part(accent, u, y, 0.069, 2.58, 0.19)
        part(accent, u, y + 1.45, w, 0.097, 0.19)
      }
    }
    part(accent, x, ground - 0.3, width - 0.54, 4.45, 0.22, 0.14)
    const panes = main ? 8 : 4
    const span = (width - 0.86) / panes
    for (let j = 0; j < panes; j++) {
      const u = x + span * (j - (panes - 1) / 2)
      const door = main && (j === 3 || j === 4)
      glass(
        u,
        ground + (door ? 0.08 : 0.45),
        span - 0.095,
        door ? 2.68 : 2.31,
        0.25,
        door ? 0.751 : 0.001 + 0.25 * (j % 3),
        0.002,
      )
      part(0x839598, u, ground + 2.86, span - 0.095, 0.45, 0.25)
      if (door) part(brass, u, ground + 1, 0.064, 0.68, 0.34, 0.09)
    }
    part(brass, x, ground + 3.43, width - 0.47, 0.1, 0.38, 0.15)
    part(accent, x, ground + 4.12, width - 0.35, 0.24, main ? 1.85 : 0.82, main ? 1.7 : 0.68)
    if (main) {
      part(brass, x, ground + 3.35, 9, 0.84, 1.9, 1.65)
      sign.draw(q, 'FOUNTAIN SQUARE', x, ground + 3.77, 1.92, 8.86, 0.73, '#193e35')
    }
  }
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
  // Reserve one atlas row per surveyed label. Door lettering below owns it.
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
          if (style === 3) {
            strip(trim, u - 0.16, 0.32, y, 0.29, 0.41, 0.43, 0.82)
            strip(trim, u - 0.157, 0.314, top - 0.12, 0.18, 0.4, 0.42, 1)
          }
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
      if (w > 1.32 && k < 4) {
        part(iron, x, y, 0.093, 0.046, h)
        part(iron, x, y + h * 0.52, 0.094, w, 0.053)
      }
    } else if (style === 5) part(iron, x, y + h * 0.63, 0.091, w, 0.094)
  }
  return { bay, garage }
}

// Matches use the first surveyed vertex, before contour winding is corrected.
// See the Showers 601 N Morton listing and IU Trades District aerial pp. 9–10.
export function mortonBuilding([x, z]: number[]) {
  switch (x + ',' + z) {
    case '-832.39,-590.18':
      return 'showers'
    case '-831.17,-650.01':
      return 'court'
    case '-802.35,-586.51':
      return 'village'
    case '-808.65,-693.71':
      return 'horizons'
    case '-777.5,-704.09':
      return 'north'
    case '-868.03,-712.93':
    case '-832.32,-673.53':
      return 'workshop'
    case '-868.54,-560.03':
      return 'solution'
  }
}
export function mortonWall(
  site: NonNullable<ReturnType<typeof mortonBuilding>>,
  q: Project,
  strip: Band,
  wood: Batch,
  trim: Batch,
  windows: Batch,
  brick: Batch,
  len: number,
  ground: number,
  top: number,
  street: number,
  entry: boolean,
) {
  const historic = site === 'showers',
    industrial = site === 'workshop',
    village = site === 'village',
    apartment = village || site === 'horizons' || site === 'north',
    dark = 0x332d2b,
    cream = 0xf2e7d2
  const old = wood.pigment.clone(),
    previous = windows.pigment.clone()
  const band = (color: number, a: number, w: number, y: number, h: number, d: number, t = 0.05) => {
    wood.pigment.setHex(color)
    strip(wood, a, w, y, h, t, d, 1)
  }
  const floors = historic || site === 'court' ? 3 : industrial ? 1 : site === 'solution' ? 2 : village ? 5 : 4
  const step = (top - ground - 0.39) / floors
  const n = Math.max(
      1,
      Math.round(len / (historic ? 3.18 : industrial ? 5 : site === 'court' ? 4.06 : 3.39)),
    ),
    span = len / n
  const bar = historic ? 0x413732 : industrial ? 0x18232a : 0xe6dfd2
  strip(trim, 0, len, top - 0.37, 0.34, 0.22, 0.19, 0.95)
  strip(trim, 0, len, street - 1, 1.43, 0.08, 0.066, 0.71)
  if (historic) {
    strip(trim, 0, len, ground + step - 0.37, 0.17, 0.19, 0.15, 0.97)
    for (let k = 0; k < 3; k++) {
      const inset = k * len * 0.162
      strip(brick, inset, len - 2 * inset, top - 0.04 + k * 0.246, 0.26, 0.27, 0.06, 1)
      strip(trim, inset, len - 2 * inset, top + 0.18 + k * 0.246, 0.062, 0.33, 0.094, 0.8)
    }
  } else if (industrial) {
    band(dark, 0, len, top - 0.74, 0.69, 0.26, 0.3)
  } else if (apartment) {
    band(cream, 0, len, ground + step, 0.15, 0.168, 0.18)
    if (len > 4) strip(trim, 0.08, len - 0.16, top - 0.02, 0.24, 0.29, 0.18, 1)
  }
  if (len > 1.62)
    for (let j = 0; j < n; j++) {
      const centre = (j + 0.5) * span,
        door = entry && j === Math.floor(n / 2)
      const balcony = apartment && (len < 5.6 ? len > 3.6 && len < 4.27 : j % 4 === 1)
      if (site === 'court' && j % 4 === 2) {
        band(0x573e39, j * span + 0.11, span - 0.22, ground + 0.53, top - ground - 0.9, 0.059)
        band(cream, j * span + 0.03, span - 0.06, top - 0.36, 0.514, 0.275, 0.24)
      }
      if (village && len > 3.6 && len < 4.3) {
        band(0x8c5a45, 0.075, len - 0.15, ground + 0.41, top - ground - 0.49, 0.064)
        strip(trim, 0, len, top - 0.125, 0.485, 0.238, 0.22, 1)
      }
      if (historic || industrial) {
        strip(brick, j * span + 0.03, 0.34, street - 0.26, top - street - 0.11, 0.202, 0.18, 0.85)
        strip(trim, j * span + 0.008, 0.4, top - 0.66, 0.266, 0.23, 0.21, 0.81)
      }
      if (apartment && !balcony && (!village || j % 3 === 1)) {
        band(
          village ? 0xbe9369 : 0xcfb188,
          centre - span * 0.398,
          span * 0.796,
          ground + 0.28,
          top - ground - 0.7,
          0.041,
        )
        for (const s of [-1, 1])
          band(cream, centre + s * span * 0.399 - 0.053, 0.106, ground + 0.26, top - ground - 0.65, 0.127)
      }
      if (site === 'court' && j % 3 === 0)
        band(0x693d31, j * span, 0.37, street, top - street - 0.37, 0.168, 0.15)
      for (let k = 0; k < floors; k++) {
        const entrance = door && k === 0,
          shop = village && !k
        const w = Math.min(
          span * 0.82,
          entrance
            ? 1.83
            : historic
              ? 1.79
              : industrial
                ? 3.62
                : balcony
                  ? 2.07
                  : site === 'court'
                    ? 2.38
                    : shop
                      ? 2.6
                      : 1.85,
        )
        const a = centre - w / 2,
          y = entrance
            ? street + 0.015
            : ground + k * step + (shop ? 0.34 : historic && k === 0 ? 1.07 : 0.746)
        const h = entrance ? 2.53 : historic && k === 0 ? 1.16 : industrial ? 2.61 : shop ? 2.32 : step * 0.61
        if (y + h > top - 0.38) continue
        band(bar, a - 0.083, w + 0.166, y - 0.074, h + 0.148, 0.113, 0.1)
        const u = (entrance ? 3 : (j * 2 + k) % 3) * 0.25 + 0.002
        windows.pigment.setHex(historic ? 0xb5d3bd : site === 'court' ? 0xe1d7be : 0xdbe9f2)
        windows.quad(
          q(a, y, 0.124, u, 0.004),
          q(a + w, y, 0.124, u + 0.246, 0.004),
          q(a + w, y + h, 0.124, u + 0.246, 0.495),
          q(a, y + h, 0.124, u, 0.495),
          0.87 + ((k + j) % 3) * 0.128,
        )
        const div = historic || industrial ? 3 : 2
        for (let r = 1; r < div; r++) band(bar, a + (w * r) / div - 0.021, 0.042, y, h, 0.142, 0)
        for (let r = 1; r < (historic ? 4 : 2); r++)
          band(bar, a, w, y + (h * r) / (historic ? 4 : 2), 0.043, 0.146, 0)
        strip(trim, a - 0.124, w + 0.248, y - 0.136, 0.102, 0.175, 0.18, 0.91)
        if (site === 'court' && k === 0 && j % 4 === 2) {
          band(0x393d42, a - 0.26, w + 0.52, y + h + 0.19, 0.153, 0.72, 0.67)
        }
        if (entrance || shop) {
          const y0 = y + h + 0.145
          band(historic ? 0x9a8d78 : 0x396753, a - 0.18, w + 0.36, y0, 0.16, 0.673, 0.65)
          if (shop || historic) {
            wood.pigment.setHex(historic ? 0x635449 : 0x4d856e)
            wood.quad(
              q(a - 0.18, y0 + 0.15, 0.676),
              q(a + w + 0.18, y0 + 0.15, 0.676),
              q(a + w + 0.18, y0 + 0.64, 0.05),
              q(a - 0.18, y0 + 0.64, 0.05),
              1,
            )
          }
        } else if (balcony && k) {
          const wide = w + 0.425,
            y0 = ground + k * step + 0.065
          strip(trim, centre - wide / 2, wide, y0, 0.139, 0.968, 0.983, 0.78)
          for (const v of [0.32, 1.07]) band(dark, centre - wide / 2, wide, y0 + v, 0.048, 0.94)
          for (let r = 0; r <= 12; r++)
            band(dark, centre - wide / 2 + (r * wide) / 12, 0.026, y0 + 0.14, 0.96, 0.93, 0.03)
          for (const s of [-1, 1]) band(dark, centre + (s * wide) / 2, 0.042, y0 + 1.064, 0.048, 0.95, 0.89)
        }
      }
    }
  wood.pigment.copy(old)
  windows.pigment.copy(previous)
}
