// Keep the renderer and offline tracer on the very same seeded geometry.
import type { Scene } from 'three/webgpu'
import { finish } from './builder'
import { gates } from './gates'
import { plaza, surroundings } from './plaza'
import { vonLee } from './vonlee'
import { planting } from './planting'
export function landmarks(scene: Scene) {
  gates()
  plaza()
  surroundings(scene)
  finish(scene)
  const envelope = vonLee(scene)
  planting(scene)
  finish(scene)
  return envelope
}
