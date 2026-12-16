import * as T from 'three/webgpu'
import { arena } from './arena'
import { assembly } from './site'

// Rotate the model so the five championship banners face the north baseline.
// The map and camera always share the same projected Bloomington coordinates.
export function basketballHall(renderer: T.WebGPURenderer) {
  const room = new T.Scene()
  room.name = 'Simon Skjodt Assembly Hall'
  const group = new T.Group()
  group.position.set(assembly[0], 0, assembly[1])
  group.rotation.y = Math.PI
  const crowd = arena(group)
  room.add(group, new T.HemisphereLight(0xfffcf8, 0xe2d5cf, 0.95))
  room.background = new T.Color(0x21191a)
  // Capture the seats and luminaires once, before assigning the reflection
  // to the floor. Keep outdoor sky and shadows out of the arena.
  const reflection = new T.CubeRenderTarget(256, {
    type: T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const probe = new T.CubeCamera(0.2, 133, reflection)
  probe.position.set(assembly[0], 1.6, assembly[1])
  probe.update(renderer, room)
  const finish = group.userData.parquet as T.MeshStandardMaterial
  finish.envMap = reflection.texture
  finish.envMapIntensity = 1.2
  finish.needsUpdate = true
  return {room,crowd}
}
