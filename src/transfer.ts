import * as T from 'three/webgpu'
export function receivers(group: T.Scene) {
  return group.children.filter(
    (o): o is T.Mesh<T.BufferGeometry, T.MeshStandardNodeMaterial> =>
      o instanceof T.Mesh && !!o.geometry.attributes.indirect,
  )
}
// The bake depends on vertex ordering. Reject stale data if geometry changes.
export function signature(meshes: ReturnType<typeof receivers>) {
  let h = 2166136261,
    count = 0
  for (const { geometry: g } of meshes) {
    const p = g.attributes.position
    count += p.count
    h = Math.imul(h ^ p.count, 16777619)
    for (let i = 0; i < p.count; i += 17)
      for (let k = 0; k < 3; k++) {
        h = Math.imul(h ^ Math.round(p.getComponent(i, k) * 1000), 16777619)
      }
  }
  return [count, h >>> 0]
}

export async function fetchLight() {
  try {
    const r = await fetch('/lighting.dat')
    if (!r.ok || !r.body) throw Error('Surface light unavailable')
    return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  } catch (e) {
    console.warn('Using sky lighting only', e)
    return null
  }
}
export function applyLight(scene: T.Scene, data: ArrayBuffer | null) {
  if (!data || data.byteLength < 8) return false
  const list = receivers(scene),
    [vertices, key] = signature(list)
  const header = new DataView(data)
  if (
    header.getUint32(0, true) !== vertices ||
    header.getUint32(4, true) !== key ||
    data.byteLength !== 8 + vertices * 4
  ) {
    console.warn('Outdated surface lighting', vertices, key)
    return false
  }
  let offset = 8
  for (const { geometry } of list) {
    const light = geometry.attributes.indirect
    light.array.set(new Uint8Array(data, offset, light.count * 4))
    offset += light.count * 4
  }
  return true
}
