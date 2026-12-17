// Eighth Street lawn east of the BL992F steps. Align each plinth to its
// own patch of sloping ground and keep the sidewalk clear.
// Back up far enough to include both flanking figures on a portrait screen.
export function philView() {
  return window.innerWidth < window.innerHeight * 0.72 ? [224.3, -325.5, 0, 12] : [224.3, -330.3, 0, 16]
}

export const bronzes = [
  { id: 'Phil', title: 'IU PHIL', x: 224.3, z: -337, width: 2.3, scale: 2.32 },
  { id: 'LeBron', title: 'LEBRON JAMES', x: 221.3, z: -337.6, width: 1.86, scale: 1.47 },
  { id: 'Beast', title: 'MRBEAST', x: 227.3, z: -337.6, width: 1.86, scale: 1.36 },
]
export const plinthDepth = 1.62
export const fijiBounds = bronzes.map(({ x, z, width }) =>
  [x - width / 2, x + width / 2, z - plinthDepth / 2, z + plinthDepth / 2])
