// AeroBib (IU startup) race bibs, after the brand's reference bib: white
// fabric panel, two-row checkered bands top and bottom, the round Aero/Bib
// badge over the top-left of the band, and a tall heavy italic number with a
// coloured keyline. Every cyclist gets a unique number and colourway; the
// layout never changes.

// [checker, number keyline, "Aero" lettering]. The first is the reference.
const colorways = [
  ['#111214', '#4a98e6', '#4a98e6'],
  ['#9d1227', '#e0394f', '#e0394f'],
  ['#14306b', '#e9ad1f', '#e9ad1f'],
  ['#111214', '#21b38f', '#21b38f'],
  ['#4b1e78', '#ee7429', '#ee7429'],
  ['#0f5c4b', '#f2c94c', '#f2c94c'],
  ['#111214', '#e8344e', '#e8344e'],
  ['#1d5fbf', '#6fb4ff', '#6fb4ff'],
] as const

export type BibStyle = { number: number; checker: string; accent: string; aero: string }

// 117 first, after the reference bib, then distinct three-digit numbers
// (263 is coprime with 899, so the first 899 riders never repeat).
export function bibNumber(i: number) {
  return i === 0 ? 117 : 101 + ((116 + i * 263) % 899)
}

export function bibStyle(i: number): BibStyle {
  const [checker, accent, aero] = colorways[i % colorways.length]
  return { number: bibNumber(i), checker, accent, aero }
}

function rounded(ctx: CanvasRenderingContext2D, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.arcTo(w, 0, w, h, r)
  ctx.arcTo(w, h, 0, h, r)
  ctx.arcTo(0, h, 0, 0, r)
  ctx.arcTo(0, 0, w, 0, r)
  ctx.closePath()
}

function checkers(ctx: CanvasRenderingContext2D, color: string, w: number, y: number, h: number, phase: number) {
  const cell = h / 2,
    count = Math.round(w / cell),
    step = w / count
  ctx.fillStyle = color
  for (let row = 0; row < 2; row++)
    for (let k = 0; k < count; k++)
      if ((k + row + phase) % 2) ctx.fillRect(k * step, y + row * cell, step + 0.3, cell + 0.3)
}

// Draws a w×h bib with its top-left corner at the current origin.
export function drawAeroBib(ctx: CanvasRenderingContext2D, w: number, h: number, style: BibStyle) {
  ctx.save()
  // Dark rim, then the white fabric panel.
  ctx.fillStyle = '#2a2d33'
  rounded(ctx, w, h, h * 0.085)
  ctx.fill()
  const rim = h * 0.016
  ctx.save()
  ctx.translate(rim, rim)
  const iw = w - rim * 2,
    ih = h - rim * 2
  rounded(ctx, iw, ih, h * 0.075)
  ctx.clip()
  ctx.fillStyle = '#f6f6f3'
  ctx.fillRect(0, 0, iw, ih)
  // Woven texture and a soft fold.
  ctx.fillStyle = '#0000000b'
  for (let y = 0; y < ih; y += h * 0.022) ctx.fillRect(0, y, iw, h * 0.007)
  for (let x = 0; x < iw; x += h * 0.022) ctx.fillRect(x, 0, h * 0.007, ih)
  const fold = ctx.createLinearGradient(0, ih * 0.55, iw, ih * 0.75)
  fold.addColorStop(0, '#00000000')
  fold.addColorStop(0.5, '#00000012')
  fold.addColorStop(1, '#00000000')
  ctx.fillStyle = fold
  ctx.fillRect(0, 0, iw, ih)
  const band = ih * 0.155
  checkers(ctx, style.checker, iw, ih * 0.035, band, 1)
  checkers(ctx, style.checker, iw, ih - band - ih * 0.035, band, 0)
  ctx.restore()

  // Number: tall, heavy, italic; dark fill inside a thick coloured keyline.
  ctx.save()
  ctx.translate(w * 0.6, h * 0.53)
  ctx.transform(0.86, 0, -0.17, 1, 0, 0)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `bold ${h * 0.58}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  ctx.lineJoin = 'round'
  const text = String(style.number)
  const fit = (w * 0.64) / 0.86
  ctx.lineWidth = h * 0.05
  ctx.strokeStyle = style.accent
  ctx.strokeText(text, 0, 0, fit)
  ctx.fillStyle = '#121316'
  ctx.fillText(text, 0, 0, fit)
  ctx.restore()

  // Badge: black disc with a white ring, overlapping the top-left band.
  const r = h * 0.19
  ctx.save()
  ctx.translate(h * 0.27, h * 0.25)
  ctx.fillStyle = '#f6f6f3'
  ctx.beginPath()
  ctx.arc(0, 0, r * 1.13, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#121316'
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.transform(1, 0, -0.24, 1, 0, 0)
  ctx.font = `bold ${r * 0.6}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  ctx.fillStyle = style.aero
  ctx.fillText('Aero', 0, -r * 0.24, r * 1.6)
  ctx.fillStyle = '#f6f6f3'
  ctx.fillText('Bib', r * 0.06, r * 0.36, r * 1.2)
  ctx.restore()
  ctx.restore()
}
