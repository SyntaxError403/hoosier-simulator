import * as T from 'three/webgpu'
import { PoolRack, radius, PoolDuel, packShot } from './poolPhysics'
import { vidTables, poolAt } from './poolSite'
import { match, poolLimit } from './tableMatch'
import type { Member } from './groupNetwork'
import { paint } from './campusFurniture'
import type { PlazaAudio } from './audio'
import './pool.css'

const pi = Math.PI
const colors = ['#18131a', '#ffbf00', '#215ece', '#d31629', '#7231a7', '#f16a20', '#057550', '#98212a']
function ballMaterial(id: number) {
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
  return new T.MeshStandardMaterial({ map: texture, roughness: 0.21 })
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
  const solo = vidTables.map(() => new PoolRack())
  let table = 1,
    nearby = 0,
    active = false,
    wide = false,
    span = 3,
    drag = -1,
    angle = 0
  let rack = solo[0],
    duel: PoolDuel | undefined,
    round = 0
  let offered = false,
    notice = '',
    taken = false
  const group = new T.Group(),
    guide = sight()
  group.name = 'The Vid · Six pool tables'
  scene.add(group)
  group.add(guide.g)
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
  const shadows = new T.InstancedMesh(
    new T.PlaneGeometry(0.101, 0.101).rotateX(-pi / 2),
    shade,
    16 * vidTables.length,
  )
  shadows.frustumCulled = false
  group.add(shadows)
  // A draw per ball design, shared by all six tables.
  const balls = solo[0].balls.map((b) => {
    const mesh = new T.InstancedMesh(geo, ballMaterial(b.id), vidTables.length)
    mesh.frustumCulled = false
    group.add(mesh)
    return mesh
  })
  const mat = new T.Matrix4()
  function draw(index: number, r: PoolRack) {
    const center = vidTables[index]
    r.balls.forEach((b, i) => {
      const y = b.down ? 3 : center.y
      const mesh = balls[i]
      mat.makeRotationFromEuler(rotation.set(-pi / 2, 0, wide && active && table === index + 1 ? pi / 2 : 0))
      mat.setPosition(center.x + b.x, y + radius, center.z + b.z)
      mesh.setMatrixAt(index, mat)
      mesh.instanceMatrix.needsUpdate = true
      shadows.setMatrixAt(index * 16 + i, mat.makeTranslation(center.x + b.x, y + 0.001, center.z + b.z))
    })
    shadows.instanceMatrix.needsUpdate = true
  }
  const rotation = new T.Euler()
  solo.forEach((r, i) => draw(i, r))

  const start = document.createElement('button')
  start.id = 'playPool'
  start.hidden = true
  const hud = document.createElement('div')
  hud.setAttribute('role', 'region')
  hud.id = 'poolTable'
  hud.hidden = true
  hud.setAttribute('aria-label', 'Pool at the Vid')
  hud.innerHTML = `
    <div class="poolTop">
      <div><strong id="poolNumber"></strong><span id="poolCount"></span></div>
      <button id="poolPair"></button><button id="poolLeave">Leave table</button>
    </div>
    <div class="poolControls">
      <output id="poolMessage"></output>
      <div><label>Power <input id="poolPower" type="range" min="3" max="100" value="87"></label>
      <button id="poolShoot">Shoot</button><button id="poolReset">Re-rack</button></div>
    </div>`
  document.body.append(start, hud)
  const power = hud.querySelector<HTMLInputElement>('#poolPower')!
  const shoot = hud.querySelector<HTMLButtonElement>('#poolShoot')!
  const pair = hud.querySelector<HTMLButtonElement>('#poolPair')!
  const rerack = hud.querySelector<HTMLButtonElement>('#poolReset')!
  const message = hud.querySelector('output')!,
    count = hud.querySelector('#poolCount')!
  const number = hud.querySelector('#poolNumber')!
  const force = () => power.valueAsNumber / 100
  const canShoot = () =>
    !rack.moving &&
    !!rack.remaining &&
    (duel
      ? match.turn && !duel.finished(poolLimit) && rack.strokes === match.moves.length
      : !match.seat?.against)
  function status() {
    if (!active) return
    const done = duel?.finished(poolLimit)
    pair.hidden = !match.connected || !!duel
    pair.textContent = offered ? 'Play solo' : 'Open seat'
    pair.disabled = !offered && taken
    shoot.disabled = !canShoot()
    power.disabled = !!duel && !canShoot()
    rerack.hidden = !!duel && !done
    rerack.disabled = !!duel && !!match.seat?.ready
    rerack.textContent = duel ? (match.seat?.ready ? 'Requested' : 'Rematch') : 'Re-rack'
    if (duel) {
      const mine = duel.scores[match.side],
        theirs = duel.scores[1 - match.side]
      count.textContent = 'You ' + mine + ' – ' + theirs + ' ' + match.opponent
      if (done) {
        const result = mine === theirs ? 'Draw' : mine > theirs ? 'You won!' : match.opponent + ' won'
        message.textContent =
          result + (match.seat?.ready ? ' · Waiting for rematch' : ' · ' + rack.strokes + ' shots')
      } else {
        const next = rack.moving ? 'Balls in motion' : canShoot() ? 'Your shot' : match.opponent + ' to shoot'
        message.textContent =
          next +
          ' · ' +
          (rack.scratch && !rack.moving ? 'Scratch · ' : '') +
          (rack.strokes >= poolLimit - 6
            ? poolLimit - rack.strokes + ' shots left'
            : 'First to 8 · Alternate shots')
      }
    } else {
      count.textContent =
        15 - rack.remaining + '/15 sunk · ' + rack.strokes + (rack.strokes === 1 ? ' shot' : ' shots')
      message.textContent =
        notice ||
        (offered && match.seat?.against
          ? 'Connecting to opponent…'
          : rack.moving
            ? 'Balls in motion'
            : !rack.remaining
              ? 'Table cleared! Re-rack for another game.'
              : rack.scratch
                ? 'Scratch · Cue ball replaced'
                : offered
                  ? 'Open seat · Practice until someone joins'
                  : rack.strokes
                    ? 'Drag to aim · Clear all 15 balls'
                    : 'Drag to aim or shoot straight to break')
    }
  }
  const rise = () => (table === 1 ? 2.23 : 1.34)
  function frameTable() {
    const t = vidTables[table - 1]
    wide = camera.aspect >= 1
    const vertical = wide ? 1.72 : 2.97,
      horizontal = wide ? 2.97 : 1.72
    const available = Math.max(0.45, 1 - (innerHeight < 510 ? 127 : 186) / innerHeight)
    span = Math.max(vertical / available, horizontal / (camera.aspect * 0.95))
    const height = rise()
    camera.position.set(t.x, t.y + height, t.z)
    camera.rotation.set(-pi / 2, 0, wide ? pi / 2 : 0, 'YXZ')
    camera.fov = (2 * Math.atan(span / (2 * height)) * 180) / pi
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function aim(e: PointerEvent) {
    if (!canShoot()) return
    const u = ((e.clientX - innerWidth / 2) * span) / innerHeight,
      v = ((e.clientY - innerHeight / 2) * span) / innerHeight
    const correction = 1 - radius / rise()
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
  function offer() {
    if (!match.connected || taken || !active) return
    match.start('pool', table)
    offered = true
    notice = ''
    status()
  }
  function practice(reason: string) {
    if (match.seat?.kind === 'pool') match.clear()
    offered = false
    duel = undefined
    rack = solo[table - 1]
    angle = 0
    notice = reason
    draw(table - 1, rack)
    status()
  }
  function leave() {
    start.hidden = true
    if (!active) return
    active = false
    hud.hidden = true
    guide.g.visible = false
    drag = -1
    practice('')
    document.body.classList.remove('at-pool')
    camera.fov = camera.aspect < 1 ? 79 : 59
    camera.updateProjectionMatrix()
    reset()
    pose()
  }
  start.onclick = () => {
    if (!nearby || active || taken) return
    table = nearby
    active = true
    start.hidden = true
    hud.hidden = false
    document.body.classList.add('at-pool')
    number.textContent = 'Table ' + table
    rack = solo[table - 1]
    notice = ''
    offer()
    reset()
    frameTable()
    status()
  }
  pair.onclick = () => {
    if (offered) {
      practice('Solo practice · Open a seat to play someone')
    } else offer()
  }
  hud.querySelector<HTMLButtonElement>('#poolLeave')!.onclick = leave
  rerack.onclick = () => {
    if (duel) {
      if (duel.finished(poolLimit)) match.rematch()
    } else {
      rack = solo[table - 1] = new PoolRack()
      angle = 0
      notice = ''
    }
    status()
  }
  shoot.onclick = () => {
    if (!canShoot()) return
    notice = ''
    if (duel) {
      if (match.play(packShot(angle, force()))) duel.advance(match.moves, poolLimit)
    } else rack.shoot(angle, force())
    if (rack.moving) sound.billiards(1)
    status()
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
  function sync() {
    if (!offered) return
    if (match.seat?.kind !== 'pool') {
      practice((match.notice || 'Match ended') + ' · Solo practice')
      return
    }
    if (!match.playing) return
    if (!duel || round !== match.seat.round) {
      round = match.seat.round!
      duel = new PoolDuel()
      rack = duel.rack
      angle = 0
      drag = -1
    }
    // A faster peer may already have taken their next shot. Queue it until
    // this screen has finished displaying the preceding shot.
    if (duel.advance(match.moves, poolLimit)) sound.billiards(1)
  }
  let lastStatus = ''
  function update(dt: number, x: number, y: number, z: number, peers?: Iterable<Member>) {
    nearby = poolAt(x, y, z)
    start.hidden = active || !nearby
    if (nearby && !offered) {
      let waiting = ''
      taken = false
      if (peers)
        for (const p of peers) {
          if (p.space !== 'vid' || p.seat?.kind !== 'pool' || p.seat.table !== nearby) continue
          if (p.seat.against) taken = true
          else waiting = p.name
        }
      if (!active) {
        const label = taken
          ? 'Table ' + nearby + ' · In use'
          : waiting
            ? 'Join ' + waiting + ' · Table ' + nearby + ' · B'
            : 'Play pool · Table ' + nearby + ' · B'
        if (start.textContent !== label) start.textContent = label
        start.disabled = taken
      }
    }
    if (active) {
      frameTable()
      sync()
    }
    const changed = active || rack.moving
    if (rack.moving) {
      const down = rack.remaining,
        hit = duel ? duel.tick(dt) : rack.tick(dt)
      if (hit > 0.25) sound.billiards(Math.min(1, hit * 0.3))
      if (down !== rack.remaining) sound.billiards(0.86, true)
    }
    if (changed) draw(table - 1, rack)
    guide.g.visible = active && canShoot()
    if (guide.g.visible) {
      guide.update(rack, angle, force())
      guide.g.position.add(vidTables[table - 1])
    }
    if (active) {
      const state = [
        table,
        rack.remaining,
        rack.strokes,
        rack.moving,
        round,
        match.playing,
        match.opponent,
        match.turn,
        match.seat?.against,
        match.connected,
        match.seat?.ready,
        offered,
        taken,
        notice,
      ].join('|')
      if (state !== lastStatus) {
        lastStatus = state
        status()
      }
    }
  }
  return {
    get active() {
      return active
    },
    update,
    leave,
    key,
    snapshot: () => ({
      table,
      active,
      offered,
      paired: !!duel,
      round,
      turn: canShoot(),
      moving: rack.moving,
      strokes: rack.strokes,
      scores: duel?.scores.slice(),
      side: match.side,
      moves: match.moves.slice(),
      balls: rack.balls.map((b) => [b.id, b.x, b.z, b.down]),
    }),
  }
}
