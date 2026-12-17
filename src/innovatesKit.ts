import * as T from 'three/webgpu'
import { vec3 } from 'three/tsl'
import { add, material, type Mat } from './builder'
import { randomSource } from './site'

// Floor-local footprints, in metres, before adding the walker's clearance.
export type Block = [number, number, number, number]

export const black = material(0x292a30, '', 0.55, 0.32)
export const paint = material(0xeeeae2)
export const led = material(0xfffbef)
led.emissiveNode = vec3(3.5, 3.41, 3.17)
export const glass = material(0x9abacd, '', 0.13, 0.07)
glass.side = T.DoubleSide
glass.transparent = true
glass.opacity = 0.135
glass.depthWrite = false
glass.forceSinglePass = true

// Alternate the pile direction every 60 cm, with fine loops, backing threads,
// and an irregular overcheck. Texture coordinates are continuous at cutouts.
function surface(mat: Mat, kind: 'oak' | 'runner' | 'carpet') {
  if (mat.map) return
  const n = 512
  const rng = randomSource(517)
  const texel = new Uint8Array(n * n * 4)
  const values = Array.from({ length: n }, () => rng() - 0.5)
  const wood = kind === 'oak'
  const base = wood ? [202, 166, 124] : kind === 'runner' ? [156, 29, 50] : [82, 81, 83]
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const stripe = Math.floor(j / 32)
      let shade: number
      if (wood) {
        const seam = (i + Math.round(values[stripe] * 390) + 512) % 512
        const grain = Math.round(
          j * 1.1 + 4 * Math.sin((i * Math.PI) / 256 + values[stripe] * 5) + 1.7 * Math.sin(i * 0.037),
        )
        shade = 1 + values[stripe] * 0.14 + values[(grain + n) % n] * 0.094 + (rng() - 0.5) * 0.058
        if (j % 32 === 0 || seam === 0) shade *= 0.73
      } else {
        const turn = (i >> 7) ^ (j >> 7),
          x = turn % 2 ? i : j,
          y = turn % 2 ? j : i
        const band = (s: number) =>
          Number(s % 64 < 15) * 0.07 + Number(s % 32 < 3) * 0.055 + Number(s % 64 === 22) * 0.13
        const weave = (rng() - 0.5) * 0.37 + values[y] * 0.14 + values[x] * 0.21
        shade = 1 + weave + values[turn] * 0.09 + (kind === 'runner' ? 0 : band(x) + band(y) * 0.45)
        if (i % 128 === 0 || j % 128 === 0) shade *= 0.85
      }
      const k = (j * n + i) * 4
      for (let c = 0; c < 3; c++) texel[k + c] = Math.min(255, base[c] * shade)
      texel[k + 3] = 255
    }
  const tex = new T.DataTexture(texel, n, n)
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 8
  tex.needsUpdate = true
  mat.map = tex
}
export const oak = material(0xffffff, '', 0.66),
  runner = material(0xffffff, '', 0.99),
  carpet = material(0xffffff, '', 0.99)

// Keep the interior code with the game, but only weave the textures on entry.
export function prepareSurfaces() {
  surface(oak, 'oak')
  surface(runner, 'runner')
  surface(carpet, 'carpet')
}

export function floorPatch(mat: Mat, x0: number, x1: number, z0: number, z1: number, h = 0.008) {
  const geo = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2)
  geo.translate((x0 + x1) / 2, h, (z0 + z1) / 2)
  const { position, uv } = geo.attributes
  for (let i = 0; i < 4; i++) uv.setXY(i, position.getX(i) / 2.4, position.getZ(i) / 2.4)
  add(geo, mat, [0, 0, 0], 1, 1, false)
}
