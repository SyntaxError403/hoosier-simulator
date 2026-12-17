// Fourth between Lincoln and Grant. Stall edges and islands estimated from
// Indiana Current Imagery, Monroe 2026, UTM 16N [540496,4335245,540626,4335325].
// Each bay is 2.75 m across. The two north-south aisles stay open to the alley.
export const fourthTrees = [
  [-373.7, 65, 12.5],
  [-373.8, 79.3, 14.6],
  [-373.6, 91, 13],
  [-356.8, 88.8, 9.2],
  [-350.45, 88.8, 8.7],
  [-353.6, 58.4, 10.4],
  [-360.2, 98, 12.2],
  [-337.8, 98.1, 11],
  [-325, 98, 10.7],
  [-314.8, 97, 11.6],
  [-286.8, 77.1, 12.2],
]
const rows = [
  { x: -368.9, z: 65.6, count: 11, yaw: -Math.PI / 2 },
  { x: -356.15, z: 60.1, count: 10, yaw: Math.PI / 2 },
  { x: -350.65, z: 60.1, count: 10, yaw: -Math.PI / 2 },
  { x: -337.8, z: 60.1, count: 13, yaw: Math.PI / 2 },
  { x: -306.5, z: 81.77, count: 7, yaw: 0 },
  { x: -306.5, z: 96.6, count: 8, yaw: Math.PI },
]
export function fourthStalls(add: (x: number, z: number, yaw: number, seed: number) => void) {
  rows.forEach(({ x, z, count, yaw }, row) => {
    for (let i = 0; i < count; i++) {
      const seed = 37 + row * 41 + i * 13
      if (seed % 7 >= 4) continue
      const t = (i + 0.5) * 2.75
      add(x + (row < 4 ? 0 : t), z + (row < 4 ? t : 0), yaw + (seed % 3 ? 0 : Math.PI), seed)
    }
  })
}
export function fourthLots(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#e90000'
  ctx.fillRect(-372, 57, 37.5, 39.2)
  ctx.fillStyle = '#000'
  ctx.fillRect(-375.6, 58, 3.6, 39)
  ctx.fillStyle = '#e90000'
  ctx.fillRect(-330.8, 57, 19.8, 39)
  ctx.fillRect(-330.8, 78, 45.7, 21.4)
  ctx.fillRect(-322, 96, 4.4, 11)
  ctx.fillRect(-347, 94.8, 6.5, 12)
  // Sidewalk, tree lawns and planted dividers. Restore the curb cuts where
  // the municipal asphalt polygon covers the whole sidewalk and verge.
  ctx.fillStyle = '#000'
  for (const [x, w] of [
    [-375, 28],
    [-340.5, 5.5],
    [-331, 9],
    [-317.6, 6],
  ])
    ctx.fillRect(x, 96.4, w, 8.9)
  ctx.fillRect(-311.6, 99.5, 26.5, 5.8)
  for (const z of [57.1, 87.5]) {
    ctx.fillStyle = '#00bc00'
    ctx.fillRect(-359.15, z, 11.6, 2.7)
    ctx.fillStyle = '#000'
    ctx.fillRect(-358.94, z + 0.2, 11.18, 2.3)
  }
  ctx.fillStyle = '#00f000'
  ctx.fillRect(-376, 99.58, 42.2, 1.79)
  ctx.fillRect(-331.5, 99.58, 48.5, 1.79)
  ctx.fillStyle = '#ffff00'
  rows.forEach(({ x, z, count }, row) => {
    for (let i = 0; i <= count; i++) {
      if (row < 4) ctx.fillRect(x - 2.6, z + i * 2.75, 5.2, 0.128)
      else ctx.fillRect(x + i * 2.75, z - 2.56, 0.128, 5.12)
    }
  })
  ctx.fillRect(-353.45, 60.1, 0.14, 27.5)
  ctx.fillRect(-376, 105.96, 34, 0.145)
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(-383.5, 104.1 + i * 1.32, 3.15, 0.53)
    ctx.fillRect(-286.95, 104.1 + i * 1.32, 3.15, 0.53)
  }
  ctx.fillStyle = '#ff9c00'
  for (const z of [109.14, 109.39]) ctx.fillRect(-379.1, z, 90.9, 0.115)
}
