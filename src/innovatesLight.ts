// An interior-only volume approximates contact shading at the junctions of
// walls, stair treads, chairs and desks. Rasterize the actual opaque meshes
// once on entry, then one trilinear lookup per fragment on either backend.
import * as T from 'three/webgpu'
import { normalWorldGeometry, positionWorld, output, texture3D, vec3, vec4, smoothstep } from 'three/tsl'
import { led } from './innovatesKit'
import { phone, safeStart } from './resources'

export function officeLight(room: T.Group) {
  // Same extent at both resolutions. Keep the phone's two working volumes
  // below 3.4 MB combined and the longest edge under 256 texels.
  const scale = phone || safeStart ? 5 : 7
  const nx = 22 * scale,
    ny = 15 * scale,
    nz = 41 * scale
  const plane = nx * ny
  const density = new Uint8Array(plane * nz)
  const origin = new T.Vector3(-12.5, -1, -39.5)
  const a = new T.Vector3(),
    b = a.clone(),
    c = a.clone(),
    p = a.clone(),
    q = a.clone()
  const meshList: T.Mesh<T.BufferGeometry, T.MeshStandardNodeMaterial>[] = []
  room.updateWorldMatrix(true, true)
  const transform = new T.Matrix4()
  const base = room.matrixWorld.clone().invert()
  room.traverse((obj) => {
    if (
      !(obj instanceof T.Mesh) ||
      obj.material === led ||
      obj.material.transparent ||
      obj instanceof T.InstancedMesh ||
      !obj.geometry.attributes.indirect
    )
      return
    meshList.push(obj)
    const pos = obj.geometry.attributes.position
    transform.multiplyMatrices(base, obj.matrixWorld)
    function place(v: T.Vector3, k: number) {
      v.fromBufferAttribute(pos, k).applyMatrix4(transform).sub(origin).multiplyScalar(scale)
    }
    for (let k = 0; k < pos.count; k += 3) {
      place(a, k)
      place(b, k + 1)
      place(c, k + 2)
      const rows = Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c)) * 1.33) || 1
      for (let j = 0; j <= rows; j++) {
        p.lerpVectors(a, b, j / rows)
        q.lerpVectors(a, c, j / rows)
        const n = Math.ceil(p.distanceTo(q) * 1.33) || 1
        const u = (q.x - p.x) / n,
          v = (q.y - p.y) / n,
          w = (q.z - p.z) / n
        for (let i = 0; i <= n; i++) {
          const x = Math.floor(p.x + i * u),
            y = Math.floor(p.y + i * v),
            z = Math.floor(p.z + i * w)
          if (x >= 0 && x < nx && y >= 0 && y < ny && z >= 0 && z < nz) density[x + nx * y + plane * z] = 255
        }
      }
    }
  })
  // Separable tent filter. Keeping all six passes in bytes limits scratch
  // memory to two volumes even on a phone.
  const tmp = new Uint8Array(density.length)
  function blur(src: Uint8Array, dst: Uint8Array, jump: number, len: number) {
    for (let base = 0; base < src.length; base += len * jump)
      for (let f = 0; f < jump; f++) {
        const start = base + f
        let total = src[start] + src[start + jump]
        for (let i = 0, k = start; i < len; i++, k += jump) {
          if (i + 2 < len) total += src[k + jump * 2]
          if (i >= 3) total -= src[k - jump * 3]
          dst[k] = Math.round(total * 0.2)
        }
      }
  }
  for (const [step, len] of [
    [1, nx],
    [nx, ny],
    [plane, nz],
  ]) {
    blur(density, tmp, step, len)
    blur(tmp, density, step, len)
  }
  const map = new T.Data3DTexture(density, nx, ny, nz)
  map.format = T.RedFormat
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const uvw = positionWorld
    .sub(vec3(origin.add(room.position)))
    .add(normalWorldGeometry.mul(0.365))
    .mul(vec3(scale / nx, scale / ny, scale / nz))
  const amount = texture3D(map, uvw).r
  const shadow = smoothstep(0.077, 0.41, amount).mul(0.665).oneMinus()
  const tint = output.mul(vec4(vec3(shadow), 1))
  const lit = new Map<T.Material, T.MeshStandardNodeMaterial>()
  for (const mesh of meshList) {
    const original = mesh.material
    let local = lit.get(original)
    if (!local) {
      local = original.clone()
      local.outputNode = tint
      lit.set(original, local)
    }
    mesh.material = local
  }
}
