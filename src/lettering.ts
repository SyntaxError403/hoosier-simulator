import * as T from 'three/webgpu'
import { add, material, type Mat } from './builder'
import { materialColor } from 'three/tsl'

// Keep the original pixel density, allocating more rows only when needed.
export function lettering(rows = 4) {
  const h = 128
  const pageHeight = rows * h
  function page() {
    const canvas = document.createElement('canvas')
    canvas.width = 2048
    canvas.height = pageHeight
    const ctx = canvas.getContext('2d')!
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 8
    const art = material(0xffffff)
    art.map = tex
    art.emissiveNode = materialColor.rgb.mul(0.18)
    return { ctx, art, tex }
  }
  let { ctx, art, tex } = page()
  const cache = new Map<string, [number, number, number, Mat]>()
  let u = 0,
    v = 0
  return function print(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    height: number,
    yaw: number,
    bg = '#8b1023',
    fg = '#fff9eb',
    font = 'bold 86px Arial',
  ) {
    const id = text + bg + fg + font
    let rect = cache.get(id)
    if (!rect) {
      ctx.font = font
      const width = Math.min(2048, Math.ceil(ctx.measureText(text).width + 62))
      if (u + width > 2048) {
        u = 0
        v += h
      }
      if (v >= pageHeight) {
        const next = page()
        ctx = next.ctx
        art = next.art
        tex = next.tex
        ctx.font = font
        v = 0
      }
      ctx.fillStyle = bg
      ctx.fillRect(u, v, width, h)
      ctx.fillStyle = fg
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, u + width / 2, v + 68, width - 42)
      rect = [u, v, width, art]
      cache.set(id, rect)
      u += width
      tex.needsUpdate = true
    }
    const [a, b, l, ink] = rect
    const g = new T.PlaneGeometry(w, height).rotateY(yaw)
    const uv = g.attributes.uv
    for (let i = 0; i < 4; i++)
      uv.setXY(i, (a + 4 + uv.getX(i) * (l - 8)) / 2048, 1 - (b + 4 + (1 - uv.getY(i)) * (h - 8)) / pageHeight)
    add(g, ink, [x, y, z], 1, 1, false)
  }
}
