// AeroBib (IU startup) race bibs: white fabric panel, patterned bands top and
// bottom, the round Aero/Bib badge and a big italic number with a coloured
// keyline. Every cyclist gets their own number and band pattern.

const bands = ['checker', 'stripes', 'chevron', 'dots', 'diamond'] as const
const accents = ['#4a98e6', '#c8243d', '#e9ad1f', '#21a38c', '#ee7429', '#8a5ad8']
const inks = ['#111216', '#111216', '#1b2a4c', '#111216', '#4a1020']

export type BibStyle = { number: number; band: (typeof bands)[number]; accent: string; ink: string }

// 117 first, after the reference bib, then distinct three-digit numbers
// (263 is coprime with 899, so the first 899 riders never repeat).
export function bibNumber(i: number) {
  return i === 0 ? 117 : 101 + ((116 + i * 263) % 899)
}

export function bibStyle(i: number): BibStyle {
  return {
    number: bibNumber(i),
    band: bands[i % bands.length],
    accent: accents[Math.floor(i / bands.length + i) % accents.length],
    ink: inks[(i * 3) % inks.length],
  }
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

function band(ctx: CanvasRenderingContext2D, style: BibStyle, w: number, y: number, h: number) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, y, w, h)
  ctx.clip()
  ctx.fillStyle = style.ink
  const cell = h / 2
  if (style.band === 'checker') {
    for (let row = 0; row < 2; row++)
      for (let x = 0, k = 0; x < w; x += cell, k++) if ((k + row) % 2) ctx.fillRect(x, y + row * cell, cell + 0.3, cell + 0.3)
  } else if (style.band === 'stripes') {
    ctx.fillRect(0, y, w, h * 0.28)
    ctx.fillRect(0, y + h * 0.72, w, h * 0.28)
    ctx.fillStyle = style.accent
    ctx.fillRect(0, y + h * 0.4, w, h * 0.2)
  } else if (style.band === 'chevron') {
    ctx.fillRect(0, y, w, h)
    ctx.fillStyle = '#fbfbf8'
    for (let x = -h; x < w + h; x += h * 0.9) {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + h * 0.35, y)
      ctx.lineTo(x + h * 0.75, y + h / 2)
      ctx.lineTo(x + h * 0.35, y + h)
      ctx.lineTo(x, y + h)
      ctx.lineTo(x + h * 0.4, y + h / 2)
      ctx.fill()
    }
  } else if (style.band === 'dots') {
    ctx.fillRect(0, y, w, h)
    ctx.fillStyle = style.accent
    for (let x = cell / 2, k = 0; x < w; x += cell, k++) {
      ctx.beginPath()
      ctx.arc(x, y + (k % 2 ? h * 0.3 : h * 0.7), cell * 0.28, 0, Math.PI * 2)
      ctx.fill()
    }
  } else {
    ctx.fillRect(0, y, w, h)
    ctx.fillStyle = '#fbfbf8'
    for (let x = 0; x < w + h; x += h) {
      ctx.beginPath()
      ctx.moveTo(x, y + h * 0.12)
      ctx.lineTo(x + h * 0.38, y + h / 2)
      ctx.lineTo(x, y + h * 0.88)
      ctx.lineTo(x - h * 0.38, y + h / 2)
      ctx.fill()
    }
  }
  ctx.restore()
}

// Draws a w×h bib with its top-left corner at the current origin.
export function drawAeroBib(ctx: CanvasRenderingContext2D, w: number, h: number, style: BibStyle) {
  ctx.save()
  ctx.fillStyle = '#20232a'
  rounded(ctx, w, h, h * 0.09)
  ctx.fill()
  ctx.save()
  ctx.translate(h * 0.018, h * 0.018)
  const iw = w - h * 0.036,
    ih = h - h * 0.036
  rounded(ctx, iw, ih, h * 0.08)
  ctx.clip()
  ctx.fillStyle = '#f7f6f1'
  ctx.fillRect(0, 0, iw, ih)
  // A light woven texture.
  ctx.fillStyle = '#00000010'
  for (let y = 0; y < ih; y += h * 0.03) ctx.fillRect(0, y, iw, h * 0.008)
  const bh = ih * 0.14
  band(ctx, style, iw, ih * 0.025, bh)
  band(ctx, style, iw, ih - bh - ih * 0.025, bh)
  ctx.restore()

  // Number: italic, black fill with a thick accent keyline.
  ctx.save()
  ctx.translate(w * 0.56, h * 0.53)
  ctx.transform(1, 0, -0.2, 1, 0, 0)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `bold ${h * 0.62}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  ctx.lineJoin = 'round'
  ctx.lineWidth = h * 0.065
  ctx.strokeStyle = style.accent
  const text = String(style.number)
  ctx.strokeText(text, 0, 0, w * 0.74)
  ctx.fillStyle = style.ink
  ctx.fillText(text, 0, 0, w * 0.74)
  ctx.restore()

  // Badge.
  const r = h * 0.2
  ctx.save()
  ctx.translate(h * 0.25, h * 0.25)
  ctx.fillStyle = '#f7f6f1'
  ctx.beginPath()
  ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#111216'
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.transform(1, 0, -0.22, 1, 0, 0)
  ctx.font = `bold ${r * 0.62}px "Helvetica Neue", Helvetica, sans-serif`
  ctx.fillStyle = '#4a98e6'
  ctx.fillText('Aero', 0, -r * 0.27, r * 1.6)
  ctx.fillStyle = '#f7f6f1'
  ctx.fillText('Bib', r * 0.05, r * 0.36, r * 1.3)
  ctx.restore()
  ctx.restore()
}
