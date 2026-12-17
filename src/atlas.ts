import { phone, safeStart } from './resources'

// Draw in the original artwork's logical coordinates so that normalized UVs
// and lettering layout stay unchanged. Allocate only the smaller backing store.
export function atlasContext(canvas: HTMLCanvasElement, width: number, height: number, halveAt = 2048) {
  const scale = (phone || safeStart) && width >= halveAt ? 0.5 : 1
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  return ctx
}
