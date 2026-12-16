import * as T from 'three/webgpu'

// Track actual draws, including the separate indoor scenes. Counting by root
// would evict atlases that are still in use by another building or character.
export function textureResidency(renderer: T.WebGPURenderer) {
  const drawn = new Set<T.Material>()
  const lastUse = new Map<T.Texture, number>()
  let released = 0
  renderer.setRenderObjectFunction((o, scene, cam, geometry, material, group, lights, clip, pass) => {
    drawn.add(material)
    renderer.renderObject(o, scene, cam, geometry, material, group, lights, clip, pass)
  })
  return {
    get released() {
      return released
    },
    sweep(pressure: boolean, hidden = false) {
      const now = performance.now()
      for (const material of drawn) {
        const m = material as T.MeshStandardMaterial
        // Only recoverable image uploads. Never touch shadow maps, probes,
        // skeleton data, video, dynamic district masks or render targets.
        for (const t of [m.map, m.normalMap, m.roughnessMap, m.userData.venueMap]) {
          if (!(t instanceof T.Texture) || t.isRenderTargetTexture) continue
          const img = t.image
          if (img instanceof HTMLCanvasElement && img.width * img.height >= 65536) lastUse.set(t, now)
        }
      }
      drawn.clear()
      for (const [t, seen] of lastUse) {
        if (!hidden && now - seen < (pressure ? 850 : 3600)) continue
        lastUse.delete(t)
        // The canvas stays on the texture so turning around can upload the
        // original pixels again. Three clears stale bindings on dispose.
        t.dispose()
        t.needsUpdate = true
        released++
      }
    },
  }
}
