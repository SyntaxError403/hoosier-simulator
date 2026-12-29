// Compile the existing game material recipes ahead of time. Playwright
// uses the same canvas font metrics and line rasterizer as the runtime.
import fs from 'node:fs/promises'
import sharp from 'sharp'
import { chromium } from 'playwright'
const size = 512,
  data = new Uint8Array(size * size * 4)
const tau = 2 * Math.PI
for (let j = 0; j < size; j++)
  for (let i = 0; i < size; i++) {
    const x = (tau * i) / size,
      y = (tau * j) / size
    let v = 2 * x - y,
      l = 0
    for (let k = 1; k <= 64; k *= 2) {
      const f = Math.sin((3 * x + 2 * y) * k + Math.sin(k * x * 2) + Math.sin(6 * k * y))
      v += (1.07 * f) / Math.sqrt(k)
      l += (Math.cos((x - 3 * y) * k + f * 4) * 0.38) / Math.sqrt(k)
    }
    const a = Math.abs(Math.sin(v)),
      line = Math.exp(-a * 14)
    const b = 176 + 48 * l + 48 * line + 20 * Math.sin(v * 3)
    const q = 4 * (j * size + i)
    data[q] = data[q + 1] = data[q + 2] = Math.min(255, b)
    data[q + 3] = 255
  }

await sharp(Buffer.from(data), { raw: { width: size, height: size, channels: 4 } })
  .webp({ lossless: true })
  .toFile('public/materials/ballantine-stone.webp')
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL })
try {
  const page = await browser.newPage()
  const source = await fs.readFile('public/materials/ballantine-earth.webp')
  const url = await page.evaluate(async (encoded) => {
    const image = new Image()
    image.src = 'data:image/webp;base64,' + encoded
    await image.decode()
    const globeLabels = [
      ['A F R I C A', 18, 8],
      ['EUROPE', 20, 52],
      ['A S I A', 91, 49],
      ['AUSTRALIA', 133, -25],
      ['NORTH AMERICA', -105, 51],
      ['SOUTH AMERICA', -61, -13],
      ['ANTARCTICA', 20, -78],
      ['N O R T H   A T L A N T I C', -39, 31],
      ['S O U T H   A T L A N T I C', -17, -28],
      ['P A C I F I C   O C E A N', -137, 8],
      ['I N D I A N   O C E A N', 79, -23],
      ['S A H A R A', 8, 23],
      ['ARABIA', 46, 23],
      ['GREENLAND', -41, 73],
      ['INDIA', 78, 20],
      ['AMAZON', -67, -3],
      ['S I B E R I A', 100, 64],
      ['A R C T I C   O C E A N', -147, 81],
    ]
    // Spherical latitude/longitude overlay on an equirectangular relief texture.

    const canvas = document.createElement('canvas')
    canvas.width = 2048
    canvas.height = 1024
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(image, 0, 0, 2048, 1024)
    const pixels = ctx.getImageData(0, 0, 2048, 1024),
      data = pixels.data
    for (let i = 0; i < data.length; i += 4) {
      const sea = data[i + 2] > data[i] + 12 && data[i + 2] > data[i + 1] + 7
      if (sea) {
        data[i] *= 0.76
        data[i + 1] = data[i + 1] * 1.45 + 25
        data[i + 2] = data[i + 2] * 1.23 + 72
      } else {
        data[i] = data[i] * 1.13 + 11
        data[i + 1] = data[i + 1] * 1.24 + 12
        data[i + 2] = data[i + 2] * 0.91 + 9
      }
    }
    ctx.putImageData(pixels, 0, 0)
    for (let i = 0; i < 24; i++) {
      const a = (2048 * i) / 24
      ctx.fillStyle = 'rgba(237,232,190,.24)'
      ctx.fillRect(a, 0, 0.85, 1024)
      if (i < 12) ctx.fillRect(0, a, 2048, i === 6 ? 1.6 : 0.9)
    }
    ctx.textAlign = 'center'
    ctx.font = 'bold 12px Georgia'
    ctx.lineWidth = 1.7
    for (const [text, lon, lat] of globeLabels) {
      const u = 1024 + (lon * 1024) / 180,
        v = 512 - (lat * 512) / 180
      ctx.fillStyle = '#fff2c6'
      ctx.strokeStyle = '#142426b0'
      ctx.strokeText(text, u, v)
      ctx.fillText(text, u, v)
    }

    return canvas.toDataURL('image/png')
  }, source.toString('base64'))
  await sharp(Buffer.from(url.split(',')[1], 'base64'))
    .webp({ quality: 96 })
    .toFile('public/materials/ballantine-chart.webp')
} finally {
  await browser.close()
}
