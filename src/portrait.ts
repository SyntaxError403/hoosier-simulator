import * as T from 'three/webgpu'
import { avatar } from './groupPlayers'
import type { Member } from './groupNetwork'
import { crescentSeats } from './crescent'
import { readingBenches } from './streetSites'
import { level, walkable } from './site'
import './portrait.css'

export function portrait(
  scene: T.Scene,
  canvas: HTMLCanvasElement,
  settings: HTMLDialogElement,
  reset: () => void,
  available: () => boolean,
) {
  const $ = (id: string) => document.getElementById(id)! as HTMLButtonElement
  const rigs = new Map<number, ReturnType<typeof avatar>>()
  const tray = $('photoTools'),
    outfit = $('outfit') as unknown as HTMLSelectElement
  const initial = String(Math.floor(Math.random() * outfit.options.length))
  outfit.value = initial
  try {
    const saved = localStorage.getItem('bloomington.look')
    if (saved && /^[0-5]$/.test(saved)) outfit.value = saved
    else localStorage.setItem('bloomington.look', initial)
  } catch {}
  let active = false,
    dancing = false,
    snap = false
  let sit: number[] | undefined
  let nearby: number[] | undefined
  let benches: number[][] | undefined
  const save = $('savePhoto'),
    dance = $('photoDance'),
    seat = $('poseBench')
  function leave() {
    for (const rig of rigs.values()) if (rig.id) rig.hide()
    dancing = active = snap = false
    sit = undefined
    document.body.classList.remove('posing')
    tray.hidden = true
    reset()
  }
  function open(sitting = false) {
    if (!available()) return
    reset()
    settings.close()
    document.body.classList.add('posing')
    active = true
    sit = sitting ? nearby : undefined
    tray.hidden = false
    dance.hidden = !!sit
    dance.textContent = 'Dance'
    save.textContent = 'Save photo'
  }
  $('openPhoto').onclick = () => open()
  $('photoClose').onclick = leave
  seat.onclick = () => open(true)
  save.onclick = () => {
    snap = true
  }
  dance.onclick = () => {
    dancing = !dancing
    dance.textContent = dancing ? 'Stand still' : 'Dance'
  }
  outfit.onchange = () => {
    try {
      localStorage.setItem('bloomington.look', outfit.value)
    } catch {}
    for (const rig of rigs.values()) if (rig.id) rig.hide()
  }
  function toggle() {
    if (active) leave()
    else open()
  }
  return {
    get active() {
      return active
    },
    get look() {
      return Number(outfit.value)
    },
    leave,
    toggle,
    joinDance() {
      if (active) return
      open()
      if (active) dance.click()
    },
    spot(x: number, y: number, z: number, yaw: number) {
      return {
        x: sit?.[0] ?? x,
        y: sit ? level(sit[0], sit[1]) : y,
        z: sit?.[1] ?? z,
        yaw: sit ? Math.PI - sit[2] : yaw + Math.PI,
        pose: sit ? ('read' as const) : dancing ? ('dance' as const) : undefined,
      }
    },
    update(
      dt: number,
      cam: T.PerspectiveCamera,
      x: number,
      z: number,
      yaw: number,
      still: boolean,
      party?: { scene: T.Scene } & (
        | { allowed: (x: number, z: number) => boolean }
        | { step: (x: number, z: number, y: number) => number | undefined }
      ),
      floor = 0,
    ) {
      const canPose = available()
      $('openPhoto').disabled = !canPose
      if (!active) {
        benches ??= [
          ...readingBenches.filter((_, i) => i % 2 === 1),
          ...crescentSeats().filter((_, i) => i % 3 !== 0),
        ]
        nearby = canPose && !party ? benches.find(([u, v]) => Math.hypot(x - u, z - v) < 3) : undefined
        seat.hidden = !nearby
        return
      }
      if (!canPose) {
        leave()
        return
      }
      const side = Number(outfit.value)
      const actor = this.spot(x, cam.position.y - 1.65, z, yaw)
      if (!rigs.has(side)) rigs.set(side, avatar((side + 5) % 6, true))
      const p: Member = {
        id: 'portrait',
        name: 'You',
        seen: 0,
        seq: 0,
        spoke: 0,
        space: party ? ('step' in party ? 'sports' : 'read') : 'campus',
        place: '',
        ...actor,
      }
      rigs.get(side)!.update(still ? 0 : dt, p, party?.scene ?? scene, 3)
      const theta = sit ? sit[2] : -yaw
      const clear = !party
        ? walkable
        : 'allowed' in party
          ? party.allowed
          : (u: number, v: number) => party.step(u, v, floor) === floor
      let d = sit ? 2.53 : party ? 2.4 : 3.6
      for (let n = sit ? 1.35 : 0.68; n < d; n += 0.18)
        if (!clear(actor.x + Math.sin(theta) * n, actor.z + Math.cos(theta) * n)) {
          d = n - 0.13
          break
        }
      const h = sit ? 1.17 : 1.28
      cam.position.set(actor.x + Math.sin(theta) * d, actor.y + h, actor.z + Math.cos(theta) * d)
      cam.lookAt(actor.x, actor.y + (sit ? 0.878 : 1.167), actor.z)
    },
    capture() {
      if (!active || !snap) return
      snap = false
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            save.textContent = 'Try again'
            return
          }
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = 'Bloomington-' + Date.now() + '.jpg'
          link.click()
          setTimeout(() => URL.revokeObjectURL(link.href), 5000)
          save.textContent = 'Saved · Take another'
        },
        'image/jpeg',
        0.95,
      )
    },
  }
}
