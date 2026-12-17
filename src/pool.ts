import * as T from 'three/webgpu'
import { PoolRack, radius } from './poolPhysics'
import { vidTable } from './videoSaloon'
import { paint } from './campusFurniture'
import type { PlazaAudio } from './audio'
import './pool.css'

const pi = Math.PI
const colors = ['#18131a', '#ffbf00', '#215ece', '#d31629', '#7231a7', '#f16a20', '#057550', '#98212a']
function sphere(id: number, geometry: T.SphereGeometry) {
  const texture = paint(256, 128, (c) => {
    c.fillStyle = id ? colors[id % 8] : '#fffcdf'
    c.fillRect(0, 0, 256, 128)
    if (id === 0) return
    c.fillStyle = '#fffaf0'
    if (id > 8) {
      c.fillRect(0, 0, 256, 38)
      c.fillRect(0, 90, 256, 38)
    }
    for (const u of [64, 192]) {
      c.beginPath()
      c.arc(u, 64, 17, 0, 2 * pi)
      c.fillStyle = '#fffdf0'
      c.fill()
      c.fillStyle = '#101322'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold 22px Arial'
      c.fillText(String(id), u, 65)
    }
  })
  const b = new T.Mesh(geometry, new T.MeshStandardMaterial({ map: texture, roughness: 0.21 }))
  b.rotation.x = -pi / 2
  return b
}
function sight() {
  const g = new T.Group(),
    ivory = new T.MeshBasicMaterial({ color: 0xfff6da })
  const line = new T.Mesh(
    new T.BoxGeometry(0.004, 0.001, 1),
    new T.MeshBasicMaterial({ color: 0xc8f5df, transparent: true, opacity: 0.8 }),
  )
  const target = new T.Mesh(new T.RingGeometry(radius - 0.003, radius, 32).rotateX(-pi / 2), ivory)
  const shaft = new T.Group()
  for (const [from, to, r1, r2, color] of [
    [0, 0.015, 0.006, 0.006, 0x469bba],
    [0.015, 0.05, 0.006, 0.006, 0xfffdea],
    [0.05, 0.95, 0.006, 0.012, 0xfbc77b],
    [0.95, 1, 0.012, 0.012, 0xffc041],
    [1, 1.48, 0.012, 0.016, 0x4e2321],
  ]) {
    const p = new T.Mesh(new T.CylinderGeometry(r2, r1, to - from, 12), new T.MeshStandardMaterial({ color }))
    p.rotation.x = pi / 2
    p.position.z = (from + to) / 2
    shaft.add(p)
  }
  shaft.rotation.x = -0.105
  shaft.position.y = 0.008
  g.add(line, target, shaft)
  return {
    g,
    update(rack: PoolRack, angle: number, power: number) {
      const distance = rack.aim(angle)
      const cue = rack.balls[0]
      g.position.set(cue.x, radius + 0.004, cue.z)
      g.rotation.y = -angle
      line.position.z = -distance / 2
      line.scale.z = Math.max(0.00001, distance)
      target.position.z = -distance
      shaft.position.z = radius + 0.017 + power * 0.102
    },
  }
}

export function poolTable(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  sound: PlazaAudio,
  reset: () => void,
  pose: () => void,
) {
  let rack = new PoolRack(),
    angle = 0,
    active = false,
    wide = false,
    span = 3,
    drag = -1
  const group = new T.Group(),
    guide = sight()
  group.name = 'The Vid · Table one'
  group.position.copy(vidTable)
  group.add(guide.g)
  scene.add(group)
  const geo = new T.SphereGeometry(radius, 24, 16)
  const shade = new T.MeshBasicMaterial({
    map: paint(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      g.addColorStop(0, '#03190ec9')
      g.addColorStop(0.55, '#03150b6a')
      g.addColorStop(1, '#0000')
      c.fillStyle = g
      c.fillRect(0, 0, 64, 64)
    }),
    transparent: true,
    depthWrite: false,
  })
  const disc = new T.PlaneGeometry(0.101, 0.101).rotateX(-pi / 2)
  const balls = rack.balls.map((b) => {
    const mesh = sphere(b.id, geo),
      shadow = new T.Mesh(disc, shade)
    group.add(mesh, shadow)
    return { mesh, shadow }
  })

  const start = document.createElement('button')
  start.id = 'playPool'
  start.textContent = 'Play pool · B'
  start.hidden = true
  const hud = document.createElement('div')
  hud.setAttribute('role', 'region')
  hud.id = 'poolTable'
  hud.hidden = true
  hud.setAttribute('aria-label', 'Pool at the Vid')
  hud.innerHTML = `
    <div class="poolTop"><div><strong>The Vid</strong><span id="poolCount"></span></div><button id="poolLeave">Leave table</button></div>
    <div class="poolControls">
      <output id="poolMessage"></output>
      <div><label>Power <input id="poolPower" type="range" min="3" max="100" value="87"></label>
      <button id="poolShoot">Shoot</button><button id="poolReset">Re-rack</button></div>
    </div>`
  document.body.append(start, hud)
  const power = hud.querySelector<HTMLInputElement>('#poolPower')!
  const shoot = hud.querySelector<HTMLButtonElement>('#poolShoot')!
  const message = hud.querySelector('output')!,
    count = hud.querySelector('#poolCount')!
  const force = () => power.valueAsNumber / 100
  function status() {
    count.textContent =
      ' · ' + (15 - rack.remaining) + '/15 sunk · ' + rack.strokes + (rack.strokes === 1 ? ' shot' : ' shots')
    message.textContent = rack.moving
      ? 'Balls in motion'
      : !rack.remaining
        ? 'Table cleared! Re-rack for another game.'
        : rack.scratch
          ? 'Scratch · Cue ball replaced'
          : rack.strokes
            ? 'Drag to aim · Clear all 15 balls'
            : 'Drag to aim or shoot straight to break'
    shoot.disabled = rack.moving || !rack.remaining
  }
  function frameTable() {
    wide = camera.aspect >= 1
    // Rotate the table lengthwise in landscape. Reserve clear space for both touch strips.
    const vertical = wide ? 1.72 : 2.97,
      horizontal = wide ? 2.97 : 1.72
    const available = Math.max(0.48, 1 - (innerHeight < 510 ? 119 : 173) / innerHeight)
    span = Math.max(vertical / available, horizontal / (camera.aspect * 0.95))
    const height = 2.23
    camera.position.set(vidTable.x, vidTable.y + height, vidTable.z)
    camera.rotation.set(-pi / 2, 0, wide ? pi / 2 : 0, 'YXZ')
    camera.fov = (2 * Math.atan(span / (2 * height)) * 180) / pi
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function aim(e: PointerEvent) {
    if (rack.moving) return
    const u = ((e.clientX - innerWidth / 2) * span) / innerHeight,
      v = ((e.clientY - innerHeight / 2) * span) / innerHeight
    const correction = 1 - radius / 2.23
    const dx = (wide ? v : u) * correction - rack.balls[0].x,
      dz = (wide ? -u : v) * correction - rack.balls[0].z
    if (Math.hypot(dx, dz) > 0.018) angle = Math.atan2(dx, -dz)
  }
  hud.onpointerdown = (e) => {
    if (e.target !== hud || drag !== -1) return
    drag = e.pointerId
    hud.setPointerCapture(drag)
    aim(e)
  }
  hud.onpointermove = (e) => {
    if (e.pointerId === drag) aim(e)
  }
  hud.onlostpointercapture =
    hud.onpointercancel =
    hud.onpointerup =
      (e) => {
        if (e.pointerId === drag) drag = -1
      }
  function leave() {
    start.hidden = true
    if (!active) return
    active = false
    hud.hidden = true
    guide.g.visible = false
    drag = -1
    document.body.classList.remove('at-pool')
    camera.fov = camera.aspect < 1 ? 79 : 59
    camera.updateProjectionMatrix()
    reset()
    pose()
  }
  start.onclick = () => {
    active = true
    start.hidden = true
    hud.hidden = false
    document.body.classList.add('at-pool')
    reset()
    frameTable()
    status()
  }
  hud.querySelector<HTMLButtonElement>('#poolLeave')!.onclick = leave
  hud.querySelector<HTMLButtonElement>('#poolReset')!.onclick = () => {
    rack = new PoolRack()
    angle = 0
    status()
  }
  shoot.onclick = () => {
    if (rack.shoot(angle, force())) {
      sound.billiards(1)
      status()
    }
  }
  function key(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement && e.target !== power) return false
    if (!active) {
      if (e.code !== 'KeyB' || start.hidden || e.repeat) return false
      start.click()
      return true
    }
    if (e.code === 'Escape' || e.code === 'KeyB') {
      if (!e.repeat) leave()
    } else if (e.code === 'Space') {
      if (!e.repeat) shoot.click()
    } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight')
      angle += (e.code === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 0.002 : 0.014)
    else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') power.stepUp(e.code === 'ArrowUp' ? 3 : -3)
    else return true
    e.preventDefault()
    return true
  }
  function update(dt: number, x: number, y: number, z: number) {
    start.hidden = active || y !== 4 || Math.hypot(x - vidTable.x, z - vidTable.z) > 3
    if (active) frameTable()
    if (rack.moving) {
      const down = rack.remaining,
        hit = rack.tick(dt)
      if (hit > 0.25) sound.billiards(Math.min(1, hit * 0.3))
      if (down !== rack.remaining) sound.billiards(0.86, true)
      if (active && (down !== rack.remaining || !rack.moving)) status()
    }
    rack.balls.forEach((b, i) => {
      const { mesh, shadow } = balls[i]
      mesh.visible = shadow.visible = !b.down
      mesh.position.set(b.x, radius, b.z)
      shadow.position.set(b.x, 0.001, b.z)
      mesh.rotation.z = wide && active ? pi / 2 : 0
    })
    guide.g.visible = active && !rack.moving && rack.remaining > 0
    if (guide.g.visible) guide.update(rack, angle, force())
  }
  update(0, 0, 0, 0)
  return {
    get active() {
      return active
    },
    update,
    leave,
    key,
  }
}
