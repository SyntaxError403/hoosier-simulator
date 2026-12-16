import { landingX, landingZ, rampHeight } from './luddySite'
import * as T from 'three/webgpu'
import { materialColor, positionWorld, vec3, smoothstep } from 'three/tsl'
import { box, add, rail, m, material, type Mat, type Point } from './builder'
import { level } from './site'
import { lettering } from './lettering'
import type { LandmarkSite } from './housingSite'
import type { MapData } from './world'

// BL404 surveyed perimeter. North-east portal and reverse stair detail
// from IU News (24564), Circle Design Group and Indiana Daily Student.
const steel = material(0x53575a, '', 0.36, 0.56)
const mullion = material(0x293642, '', 0.4, 0.58)
const stone = material(0xf6eddf, 'limestone')
stone.emissiveNode = materialColor.rgb.mul(0.24)
const zinc = material(0xaaa9a3, 'concrete', 0.67, 0.35)
const sky = material(0x335671, '', 0.23, 0.42)
const glass = material(0x203344, '', 0.21, 0.5)
sky.envMapIntensity = 1.8
glass.envMapIntensity = 1.4
const blind = material(0x73808a, '', 0.52, 0.18)
const reflection = smoothstep(20, 39, positionWorld.y)
sky.emissiveNode = vec3(0.032, 0.074, 0.117).mul(reflection.mul(0.85).add(0.46))
glass.emissiveNode = vec3(0.027, 0.065, 0.088).mul(reflection.mul(0.75).add(0.32))
const glow = material(0xffe5ae)
glow.emissive.setHex(0xffdc97)
const pi = Math.PI

export function luddySites(buildings: MapData['buildings']): LandmarkSite[] {
  const hall = buildings.find((b) => b.code === 'BL404')
  if (!hall) return []
  return [
    {
      name: 'Luddy Hall',
      codes: ['BL404'],
      view: [340.2, -743.4, 225, 13.8],
      draw: () => {
        const sign = lettering(2)
        const base = 20.38
        const shape = new T.Shape(
          hall.p.map(([x, z], i) => new T.Vector2(i >= 6 && i <= 12 ? Math.min(x, 316.25) : x, -z)),
        )
        const mass = new T.ExtrudeGeometry(shape, { depth: 20.36, bevelEnabled: false })
        add(mass.rotateX(-pi / 2), stone, [0, base - 4.2, 0], 0.93, 3)
        add(new T.ShapeGeometry(shape).rotateX(-pi / 2), zinc, [0, base + 16.19, 0], 1, 4)
        function face(x: number, z: number, a: number) {
          const c = Math.cos(a),
            s = Math.sin(a)
          const point = (u: number, h: number, d: number): Point => [
            x + u * c + d * s,
            base + h,
            z + d * c - u * s,
          ]
          const slab = (
            mat: Mat,
            u: number,
            h: number,
            d: number,
            w: number,
            t: number,
            b: number,
            tint = 1,
          ) => box(mat, ...point(u, h, d), w, t, b, 0, tint, a, 2.5)
          return { point, slab }
        }
        // Stone fins break up the vertical ribbons of recessed, paired lights.
        for (let i = 0; i < hall.p.length; i++) {
          const [x, z] = hall.p[i],
            [u, v] = hall.p[(i + 1) % hall.p.length]
          const length = Math.hypot(u - x, v - z)
          if (length < 5.7 || (x < 286 && z > -702) || i === 7 || i === 11) continue
          const a = Math.atan2(v - z, x - u)
          const { slab } = face((x + u) / 2, (z + v) / 2, a)
          const n = Math.max(2, Math.round(length / 1.88)),
            step = (length - 0.84) / n
          slab(m.cast, 0, -0.38, 0.075, length, 0.42, 0.23)
          slab(zinc, 0, 16.25, 0.047, length, 0.16, 0.25)
          for (let k = 0; k < n; k++) {
            const dx = step * (k - (n - 1) / 2)
            slab(stone, dx - step * 0.5, 7.98, 0.173, 0.39, 16.33, 0.42, 0.9 + 0.04 * (k % 4))
            for (let floor = 0; floor < 4; floor++) {
              const h = 1.91 + floor * 4.031
              const tint = 0.58 + 0.13 * ((k * 3 + floor * 7) % 6)
              slab(mullion, dx, h, 0.025, step - 0.52, 3.27, 0.08)
              slab((k + floor) % 4 === 0 ? sky : glass, dx, h, 0.08, step - 0.802, 3.15, 0.061, tint)
              if ((k * 13 + floor * 5 + i) % 7 === 0) {
                const drop = 0.44 + ((k + floor * 3) % 4) * 0.32
                slab(blind, dx, h + 1.57 - drop / 2, 0.119, step - 0.83, drop, 0.012, tint)
              }
              slab(steel, dx, h + 0.91, 0.131, step - 0.55, 0.048, 0.069)
              slab(stone, dx, h - 1.69, 0.186, step - 0.38, 0.153, 0.4)
              if (floor === 0 && level(x, z) < 19) slab(glass, dx, -1.51, 0.06, step - 0.63, 2.23, 0.105)
            }
          }
        }
        // North and south mechanical penthouses with folded sheet-metal screening.
        for (const [x, z, w, d] of [
          [299, -748, 25, 10],
          [310, -686.3, 40, 9],
        ]) {
          box(zinc, x, base + 17.93, z, w, 3.53, d)
          for (const side of [-1, 1]) {
            for (let j = 0; j < w; j++)
              box(m.white, x + j - w * 0.5 + 0.5, base + 17.94, z + (side * d) / 2, 0.074, 3.54, 0.225)
            for (let j = 0; j < d; j++)
              box(m.white, x + (side * w) / 2, base + 17.94, z + j - d * 0.5 + 0.5, 0.22, 3.54, 0.078)
          }
        }
        function portal(
          x: number,
          z: number,
          yaw: number,
          width: number,
          projection: number,
          reverse = false,
        ) {
          const { slab, point } = face(x, z, yaw)
          const baseY = reverse ? -3.35 : -0.38,
            step = width / 15
          for (let j = 0; j < 15; j++) {
            const u = (j - 7) * step
            const top = 17.63 + u * 0.115
            const recess = projection - (0.26 * (j % 5)) / 5
            slab(
              j < 5 ? glass : j < 10 ? sky : glass,
              u,
              (top + baseY) * 0.5,
              recess,
              step + 0.01,
              top - baseY,
              0.34,
              0.88 + 0.055 * (j % 5),
            )
            slab(zinc, u - step / 2, (top + baseY) * 0.5, recess + 0.19, 0.068, top - baseY, 0.09)
            for (let f = 0; f <= 7; f++) {
              const h = f * 2.03
              slab(steel, u, h, recess + 0.204, step + 0.05, f % 2 === 0 ? 0.114 : 0.041, 0.09)
              if (f % 2 === 1 && (j + f) % 3 === 1)
                slab(glow, u, h + 0.81, recess + 0.2, step * 0.7, 0.026, 0.02)
            }
          }
          for (let i = 0; i <= 3; i++) {
            const u = width * (i / 3 - 0.5),
              top = 18.12 + u * 0.115
            slab(stone, u, (top + baseY) / 2, projection + 0.27, 0.42, top - baseY, 1.13)
            slab(zinc, u, top, projection + 0.27, 0.5, 0.13, 1.24)
          }
          add(
            new T.BoxGeometry(width + 0.61, 0.58, 2.35).rotateZ(0.114).rotateY(yaw),
            stone,
            point(0, 17.94, projection - 0.36),
          )
          slab(steel, 0, 1.51, projection + 0.91, 3.87, 3.51, 0.63)
          for (const k of [-1, 1]) {
            slab(glass, k * 0.81, 1.36, projection + 1.25, 1.49, 2.61, 0.07)
            slab(m.white, k * 1.59, 1.38, projection + 1.32, 0.099, 2.85, 0.13)
            slab(m.brass, k * 0.149, 1.15, projection + 1.39, 0.043, 0.76, 0.06)
          }
          slab(m.white, 0, 3.37, projection + 1.33, 4.12, 0.31, 0.56)
          sign('LUDDY HALL', ...point(0, 3, projection + 1.36), 2.88, 0.38, yaw, '#273137', '#fff8ef')
        }
        portal(316.36, -721.16, pi / 2, 17.45, 0.54)
        portal(284.9, -690.48, -pi / 2, 16.33, 0.52, true)
        portal(337.35, -693.7, pi / 2, 13.8, 0.48, true)
        const west = face(283.3, -690.48, -pi / 2)
        for (let i = 0; i < 19; i++)
          west.slab(stone, 0, -1.67 - i * 0.089, 0.16 + i * 0.298, 4.14, 3.36 - i * 0.178, 0.316)
        for (const s of [-1, 1]) {
          rail(steel, west.point(s * 1.94, 1, 0.18), west.point(s * 1.94, -2.19, 5.52), 0.034)
          for (let i = 0; i < 19; i += 2)
            west.slab(steel, s * 1.94, 0.45 - i * 0.178, 0.18 + i * 0.298, 0.041, 1.05, 0.046)
        }
        const entry = face(landingX, landingZ, pi * 0.75)
        // The two flights of limestone seating flank a sloping walk. Its
        // collision profile also sets the camera and pedestrian foot heights.
        const rise = (d: number) => rampHeight(d) - base
        entry.slab(m.paving, 0, rise(0) - 0.38, 2.99, 4.32, 0.76, 6.02)
        function slope(
          mat: Mat,
          u: number,
          from: number,
          to: number,
          width: number,
          height: number,
          offset: number,
        ) {
          const a = rise(from),
            b = rise(to)
          const geo = new T.BoxGeometry(width, height, Math.hypot(to - from, b - a))
          geo.rotateX(Math.atan2(a - b, to - from)).rotateY(pi * 0.75)
          add(geo, mat, entry.point(u, (a + b - height) * 0.5 + offset, (from + to) * 0.5), 1, 2.5)
        }
        slope(m.paving, 0, 6, 13.5, 4.32, 0.55, 0)
        for (const s of [-1, 1]) {
          const u = s * 1.94
          slope(stone, s * 2.26, 6, 12.52, 0.41, 1, 0.21)
          entry.slab(stone, s * 2.26, rise(6) - 0.18, 5.52, 0.41, 1.07, 0.98)
          for (const h of [0.61, 0.96]) {
            rail(steel, entry.point(u, rise(5) + h, 5), entry.point(u, rise(6) + h, 6), 0.029)
            rail(steel, entry.point(u, rise(6) + h, 6), entry.point(u, rise(12.45) + h, 12.45), 0.029)
          }
          for (let n = 0; n < 7; n++) {
            const d = 5 + n * 1.24
            entry.slab(steel, u, rise(d) + 0.46, d, 0.041, 0.97, 0.046)
          }
          for (let row = 0; row < 3; row++) {
            const d = 7.25 + row * 0.872,
              h = 1.075 - row * 0.37
            for (let section = 0; section < 3; section++) {
              const w = s * (3.11 + section * 1.29)
              entry.slab(m.cast, w, h - 0.88, d, 1.284, 1.56, 0.863, 0.77 + 0.05 * ((row + section) % 4))
              entry.slab(stone, w, h - 0.053, d, 1.287, 0.105, 0.87)
            }
          }
        }
        for (const [x, z] of [
          [325, -736.2],
          [334.6, -727.8],
          [315.4, -739.9],
          [340.5, -706],
        ]) {
          const y = level(x, z)
          rail(m.iron, [x, y, z], [x, y + 5.16, z], 0.069)
          box(m.iron, x, y + 0.33, z, 0.255, 0.67, 0.255, 0.024)
          add(new T.CylinderGeometry(0.27, 0.13, 0.55, 12), glow, [x, y + 5.36, z])
          add(new T.CylinderGeometry(0.11, 0.345, 0.199, 14), m.iron, [x, y + 5.72, z])
          sign(
            'L U D D Y',
            x + 0.3,
            y + 3.57,
            z - 0.3,
            0.79,
            1.26,
            pi * 0.75,
            '#87182a',
            '#fff7dc',
            'bold 48px Georgia',
          )
        }
        const post = face(334, -744, pi * 0.75)
        for (const s of [-1, 1]) post.slab(steel, s * 1.32, 0.72, 0, 0.078, 1.65, 0.081)
        sign('Luddy Hall', ...post.point(0, 1.18, 0.09), 3.22, 0.74, pi * 0.75)
      },
    },
  ]
}
