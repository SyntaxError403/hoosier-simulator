// Short first-person moments at iconic spots. Only the camera moves, so the
// player is left standing where they were and collisions stay untouched.
import * as T from 'three/webgpu'
import { level } from './site'
import { splashLanding, splashPool, traditionAt, type Tradition } from './traditionSites'
import { wellsHand } from './wellsStatue'

const prompts: Record<Tradition, [idle: string, during: string]> = {
  wells: ['Shake Herman’s hand · E', 'Good luck, Hoosier!'],
  fountain: ['Splash in the fountain · E', 'Splash!'],
}
const length: Record<Tradition, number> = { wells: 1.8, fountain: 3.2 }
type Sounds = { handshake: () => void; splash: () => void }

export function traditions(scene: T.Scene, button: HTMLButtonElement, sound: Sounds, still: () => boolean) {
  const count = 260
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 4),
    new T.MeshBasicMaterial({ color: 0xeafaff, transparent: true, opacity: 0.75, depthWrite: false }),
    count,
  )
  drops.frustumCulled = false
  drops.visible = false
  scene.add(drops)
  const spray = Array.from({ length: count }, () => ({
    angle: Math.random() * Math.PI * 2,
    out: 0.3 + Math.random() * 2,
    up: 1 + Math.random() * 4,
  }))
  const temp = new T.Object3D()
  const from = new T.Vector3(),
    to = new T.Vector3(),
    focus = new T.Vector3()
  let here: Tradition | undefined
  let playing: Tradition | undefined
  let time = 0,
    landed = false,
    water = 0

  function stop() {
    playing = undefined
    drops.visible = false
  }
  function splash(t: number) {
    drops.visible = t >= 0 && t < 1.2
    if (!drops.visible) return
    spray.forEach(({ angle, out, up }, i) => {
      const h = up * t - 4.9 * t * t
      temp.position.set(to.x + Math.cos(angle) * out * t, water + h, to.z + Math.sin(angle) * out * t)
      temp.scale.setScalar(h < 0 ? 0 : 0.035)
      temp.updateMatrix()
      drops.setMatrixAt(i, temp.matrix)
    })
    drops.instanceMatrix.needsUpdate = true
  }
  return {
    get busy() {
      return !!playing
    },
    cancel: stop,
    start() {
      if (playing || !here) return
      playing = here
      time = 0
      landed = false
      button.textContent = prompts[playing][1]
      if (playing === 'wells') sound.handshake()
    },
    // Call after the walking pose so the camera override lasts only this frame.
    update(dt: number, camera: T.PerspectiveCamera, x: number, z: number, free: boolean) {
      here = free ? traditionAt(x, z) : undefined
      if (playing && !free) stop()
      button.hidden = !here
      if (!playing) {
        if (here) button.textContent = prompts[here][0]
        return
      }
      time += dt
      const done = time / length[playing]
      from.copy(camera.position)
      if (playing === 'wells') {
        focus.set(...wellsHand())
        if (!still()) {
          const lean = Math.sin(Math.PI * Math.min(1, done))
          camera.position.lerp(focus, 0.3 * lean)
          camera.position.y += 0.03 * Math.sin(time * 16) * lean
          camera.lookAt(focus)
        }
      } else {
        const landing = splashLanding(x, z)
        water = level(splashPool.x, splashPool.z) + 0.37
        to.set(landing.x, water + 1.3, landing.z)
        if (!landed && time >= 0.7) {
          landed = true
          sound.splash()
        }
        splash(time - 0.7)
        if (!still()) {
          // Hop in, wade for a moment, then hop back out.
          const inward = Math.min(1, time / 0.7)
          const outward = Math.max(0, (time - 2.5) / 0.7)
          const blend = Math.max(0, inward - outward)
          const hop = time < 0.7 ? inward : outward
          focus.set(splashPool.x, water + 1.4, splashPool.z)
          camera.position.lerp(to, blend)
          camera.position.y += 1.2 * Math.sin(Math.PI * Math.min(1, hop))
          if (blend === 1) camera.position.y += 0.06 * Math.sin(time * 9)
          camera.lookAt(focus)
        }
      }
      if (done >= 1) {
        camera.position.copy(from)
        stop()
      }
    },
  }
}
