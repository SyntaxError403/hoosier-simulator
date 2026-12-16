// Produce phone-sized PBR maps once at build time, before browsers download
// and decode them. Fractional normals need more precision than the roughness.
import { mkdir, readdir, stat, copyFile } from 'node:fs/promises'
import sharp from 'sharp'

const dir = 'public/materials'
const target = dir + '/phone'
await mkdir(target, { recursive: true })
let full = 0,
  small = 0
for (const file of await readdir(dir)) {
  const kind = /-(color|normal|rough)\.webp$/.exec(file)?.[1]
  if (!kind) continue
  // Keep the most visible brick and stone surfaces sharp. Size the rest
  // for the phone's draw buffer before download and decoding.
  const hero = /^(brick|limestone|sidewalk)-/.test(file)
  const size = kind === 'color' ? (hero ? 1024 : 512) : kind === 'normal' ? (hero ? 512 : 384) : 256
  const source = dir + '/' + file,
    output = target + '/' + file
  const info = await stat(source)
  full += info.size
  const img = sharp(source)
  const { width, height } = await img.metadata()
  if (Math.max(width, height) <= size) await copyFile(source, output)
  else
    await img
      .resize(size, size, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: kind === 'normal' ? 92 : 86, smartSubsample: true })
      .toFile(output)
  small += (await stat(output)).size
}
console.log('Phone texture set', (small / 1e6).toFixed(2), 'MB of', (full / 1e6).toFixed(2), 'MB')
