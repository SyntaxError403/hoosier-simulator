import * as T from 'three/webgpu'
import { nicksRoom, paint, table } from './nicksRoom'
import { bizGame, housePour, pour } from './bizRules'
import { match } from './tableMatch'
import { recordScore } from './journalScore'
import type { PlazaAudio } from './audio'
import './nicks.css'

function bizKit(scene: T.Scene) {
  const kit = new T.Group()
  kit.position.copy(table)
  scene.add(kit)
  function mesh(parent: T.Object3D, g: T.BufferGeometry, m: T.Material, y: number, x = 0, z = 0) {
    const o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    parent.add(o)
    return o
  }
  const steel = new T.MeshStandardMaterial({ color: 0xe8e3d6, metalness: 0.29, roughness: 0.24 })
  const glass = new T.MeshStandardMaterial({
    color: 0xb7e6ee,
    transparent: true,
    opacity: 0.26,
    roughness: 0.14,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const rim = new T.MeshStandardMaterial({ color: 0xfff3cd, emissive: 0x544026, roughness: 0.23 })
  const amber = new T.MeshStandardMaterial({ color: 0xba5505, roughness: 0.23, emissive: 0x4e1e00 })
  const beer = new T.MeshStandardMaterial({ color: 0x9b4a09, roughness: 0.21, emissive: 0x421503 })
  const ring = (p: T.Object3D, r: number, y: number, w = 0.002, m = rim) =>
    mesh(p, new T.TorusGeometry(r, w, 10, 72).rotateX(Math.PI / 2), m, y)
  const body = (
    p: T.Object3D,
    top: number,
    bottom: number,
    h: number,
    m: T.Material,
    y: number,
    open = false,
  ) => mesh(p, new T.CylinderGeometry(top, bottom, h, 80, 1, open), m, y)
  const label = paint(1024, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 1024, 0)
    for (let i = 0; i <= 16; i++)
      g.addColorStop(i / 16, ['#ddd1b9', '#9e9c98', '#fff1d3', '#504944', '#d2cec2'][i % 5])
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 256)
    c.globalAlpha = 0.18
    for (let j = 0; j < 3700; j++) {
      c.fillStyle = j % 2 ? '#51422e' : '#fffcec'
      c.fillRect(Math.random() * 1024, Math.random() * 256, Math.random() * 68, 0.6)
    }
    c.globalAlpha = 1
    c.textAlign = 'center'
    c.fillStyle = '#7d0c1b'
    c.font = 'bold 91px Georgia'
    c.fillText('Nick’s', 512, 136, 290)
    c.font = 'bold 22px Arial'
    c.fillText('BUCKET BRIGADE', 512, 173, 207)
    c.strokeStyle = '#7d0c1b'
    c.lineWidth = 3
    c.strokeRect(397, 148, 230, 33)
    c.font = 'bold 19px Georgia'
    c.fillText('19', 381, 170)
    c.fillText('27', 644, 170)
  })
  const metal = new T.MeshStandardMaterial({ map: label, roughness: 0.37, metalness: 0.12 })
  body(kit, 0.164, 0.13, 0.197, metal, 0.104, true).rotation.y = Math.PI
  body(
    kit,
    0.16,
    0.128,
    0.195,
    new T.MeshStandardMaterial({ color: 0xc6bcad, side: T.BackSide }),
    0.105,
    true,
  )
  ring(kit, 0.164, 0.202, 0.005, steel)
  ring(kit, 0.13, 0.01, 0.005, steel)
  ring(kit, 0.159, 0.201, 0.0035)
  const handle = mesh(kit, new T.TorusGeometry(0.17, 0.0023, 8, 72, Math.PI), steel, 0.175)
  handle.rotation.x = -1.1
  for (const s of [-1, 1]) mesh(kit, new T.SphereGeometry(0.009, 18, 12), steel, 0.175, 0.163 * s)
  body(kit, 0.153, 0.153, 0.004, beer, 0.155)
  ring(kit, 0.151, 0.158, 0.004)
  const ripple = ring(kit, 0.069, 0.158, 0.0012)
  const shadow = mesh(
    kit,
    new T.CircleGeometry(0.172, 48).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0x100a08, transparent: true, opacity: 0.44 }),
    0.001,
  )
  shadow.scale.x = 1.17
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), rim, 340)
  const transform = new T.Matrix4()
  for (let i = 0; i < 340; i++) {
    const a = i * 2.4,
      r = 0.145 - Math.pow(Math.random(), 3) * 0.087,
      rad = 0.0008 + Math.random() * 0.0022
    bubbles.setMatrixAt(
      i,
      transform.makeScale(rad, rad * 0.61, rad).setPosition(r * Math.cos(a), 0.157, r * Math.sin(a)),
    )
  }
  kit.add(bubbles)
  const cup = new T.Group()
  kit.add(cup)
  body(cup, 0.042, 0.034, 0.118, glass, -0.059, true)
  ring(cup, 0.042, 0, 0.0021)
  ring(cup, 0.034, -0.117, 0.0023, steel)
  const level = body(cup, 0.038, 0.034, 1, amber, -0.116)
  const foam = body(cup, 0.038, 0.038, 0.002, rim, -0.11)
  const jar = new T.Group()
  kit.add(jar)
  body(jar, 0.05, 0.049, 0.133, glass, 0, true)
  ring(jar, 0.05, 0.067)
  ring(jar, 0.049, -0.066)
  body(jar, 0.047, 0.046, 0.102, amber, -0.012)
  body(jar, 0.047, 0.047, 0.008, rim, 0.043)
  for (const y of [0.054, 0.058, 0.062]) ring(jar, 0.05, y, 0.001)
  const badge = paint(256, 192, (c) => {
    c.fillStyle = '#901727'
    c.textAlign = 'center'
    c.font = 'bold 61px Georgia'
    c.fillText('Nick’s', 128, 80)
    c.fillText('IU', 128, 151)
  })
  mesh(
    jar,
    new T.CylinderGeometry(0.0507, 0.0507, 0.09, 36, 1, true, -1.1, 2.2),
    new T.MeshBasicMaterial({ map: badge, transparent: true }),
    -0.01,
  )
  const stream = body(kit, 0.0045, 0.0038, 1, amber, 0.26)
  const lip = new T.Vector3(),
    end = new T.Vector3(),
    delta = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  let time = 0
  return (dt: number, fill: number, flow: number, sink: number, still: boolean) => {
    if (!still) time += dt
    const wave = still ? 0 : Math.sin(3 * time)
    const f = Math.min(1, fill * 0.01)
    cup.position.set(
      wave * 0.007,
      0.232 - f * 0.071 - sink * 0.045 + wave * 0.002,
      Math.cos(time * 2) * 0.006,
    )
    cup.rotation.z = wave * 0.035 + sink * 0.59
    level.scale.y = 0.004 + 0.104 * f
    level.position.y = -0.114 + level.scale.y / 2
    foam.position.y = -0.114 + level.scale.y
    ripple.visible = flow > 0 || sink > 0
    ripple.scale.setScalar(0.82 + ((time * 2) % 1))
    jar.position.set(0.265 - flow * 0.127, 0.071 + flow * 0.258, -0.024)
    jar.rotation.z = flow * 1.92
    stream.visible = flow > 0.68
    if (stream.visible) {
      lip.set(0.048, 0.068, 0).applyQuaternion(jar.quaternion).add(jar.position)
      end.copy(cup.position)
      end.y = Math.max(0.16, end.y + foam.position.y)
      delta.subVectors(lip, end)
      stream.position.lerpVectors(lip, end, 0.5)
      stream.scale.y = delta.length()
      stream.quaternion.setFromUnitVectors(up, delta.normalize())
    }
  }
}

export function makeNicks(sound: PlazaAudio) {
  const room = nicksRoom(),
    kit = bizKit(room.scene)
  const ui = document.createElement('div')
  ui.id = 'biz'
  ui.hidden = true
  ui.innerHTML = `<button id="sitBiz">Play Sink the Biz · B</button>
    <div id="bizGame" hidden>
      <div class="biz-header"><strong>Sink the Biz</strong><button id="leaveBiz">Stand up</button></div>
      <p id="bizScore"></p>
      <div class="biz-meter"><i></i></div>
      <p id="bizStatus" role="status"></p>
      <button id="pourBiz">Hold to pour · Space</button>
      <div class="biz-modes"><button id="houseBiz">House</button><button id="passBiz">Pass & play</button><button id="onlineBiz">Online</button></div>
    </div>`
  document.body.append(ui)
  const btn = (id: string) => ui.querySelector<HTMLButtonElement>('#' + id)!
  const sit = btn('sitBiz'),
    game = btn('bizGame'),
    pourButton = btn('pourBiz'),
    online = btn('onlineBiz')
  const score = ui.querySelector('#bizScore')!,
    status = ui.querySelector('#bizStatus')!,
    meter = ui.querySelector('i')!
  let seated = false,
    mode: 'house' | 'pass' | 'online' = 'house',
    local: number[] = [],
    hold = -1,
    anim = 0,
    display = 0,
    processed = 0
  let message = '',
    won = false,
    elapsed = 0,
    shake = 0
  const moves = () => (mode === 'online' ? match.moves : local)
  function start(m: typeof mode) {
    match.clear()
    mode = m
    local = []
    processed = anim = display = shake = 0
    hold = -1
    won = false
    message = ''
    if (mode === 'online') match.start('biz')
    for (const k of ['house', 'pass', 'online'])
      btn(k + 'Biz').setAttribute('aria-pressed', String(k === mode))
  }
  function leave() {
    seated = false
    ui.hidden = true
    game.hidden = true
    document.body.classList.remove('at-biz')
    if (match.seat?.kind === 'biz') match.clear()
    hold = -1
    kit(0, 0, 0, 0, true)
  }
  function stand() {
    leave()
    ui.hidden = false
    sit.hidden = false
  }
  sit.onclick = () => {
    seated = true
    sit.hidden = true
    game.hidden = false
    document.body.classList.add('at-biz')
    start('house')
  }
  btn('leaveBiz').onclick = stand
  btn('houseBiz').onclick = () => start('house')
  btn('passBiz').onclick = () => start('pass')
  online.onclick = () => start('online')
  const cancel = () => {
    hold = -1
  }
  const myTurn = () => (mode === 'online' ? match.turn : mode === 'pass' || moves().length % 2 === 0)
  function begin() {
    if (!seated || anim > 0 || hold >= 0 || document.querySelector('dialog[open]')) return
    if (won) {
      start(mode)
      return
    }
    if (!myTurn()) return
    hold = performance.now()
  }
  function release() {
    if (hold < 0) return
    const amount = pour((performance.now() - hold) / 1000)
    cancel()
    if (!seated || !myTurn() || document.querySelector('dialog[open]')) return
    if (mode === 'online') match.play(amount)
    else local.push(amount)
  }
  pourButton.onpointerdown = (e) => {
    if (e.button === 0) {
      pourButton.setPointerCapture(e.pointerId)
      begin()
    }
  }
  pourButton.onpointerup = release
  pourButton.onpointercancel = cancel
  pourButton.onlostpointercapture = cancel
  pourButton.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener('blur', cancel)
  document.addEventListener('keyup', (e) => {
    if (e.code === 'Space') release()
  })
  function key(e: KeyboardEvent) {
    if (e.code === 'KeyB' && !sit.hidden && !ui.hidden && !e.repeat) {
      sit.click()
      return true
    }
    if (!seated) return false
    if (e.code === 'Space') {
      e.preventDefault()
      if (!e.repeat) begin()
    }
    if (e.code === 'Escape' || e.code === 'KeyE') stand()
    return true
  }
  function update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
    ui.hidden = false
    sit.hidden = seated || camera.position.z < -5.8
    if (!seated) {
      kit(dt, 0, 0, 0, still)
      return
    }
    const portrait = camera.aspect < 0.9
    camera.position.copy(table).add(new T.Vector3(0.037, portrait ? 0.69 : 0.46, portrait ? 0.552 : 0.516))
    camera.lookAt(table.x + (portrait ? 0.023 : 0.095), table.y + (portrait ? 0.058 : 0.171), table.z)
    if (hold >= 0 && performance.now() - hold > 1630) release()
    const log = moves(),
      state = bizGame(log),
      side = mode === 'online' ? match.side : 0
    const names =
      mode === 'pass'
        ? ['Player 1', 'Player 2']
        : ['You', mode === 'house' ? 'House' : match.opponent || 'Guest']
    if (side) names.reverse()
    const live = mode !== 'online' || match.playing
    if (!live) {
      processed = 0
      anim = display = shake = 0
      hold = -1
      won = false
    }
    if (processed < log.length) {
      processed = log.length
      elapsed = 0
      anim = state.sank ? 1.96 : 0.74
      message = state.sank
        ? names[1 - state.turn] + ' sank it! ' + names[state.turn] + ' +1'
        : names[1 - state.turn] + ' poured ' + log.at(-1) + '%'
      sound.glass(state.sank)
      if (state.winner >= 0 && !won) {
        won = true
        recordScore('biz', state.points[side])
      }
    }
    elapsed += dt
    anim = Math.max(0, anim - dt)
    if (!anim && !won && mode === 'house' && state.turn === 1 && elapsed > 1.25 + (state.sank ? 1.4 : 0))
      local.push(housePour(state.sank ? 0 : state.fill))
    const base = state.sank && !anim ? 0 : state.fill
    const pouring = hold < 0 ? 0 : pour((performance.now() - hold) / 1000)
    const target = Math.min(100, base + pouring)
    display += (target - display) * Math.min(1, dt * 13)
    shake = state.sank && anim > 0 ? Math.min(1, elapsed * 4) : 0
    const lastPourWasMine = mode === 'pass' || state.turn !== side
    const lift =
      hold >= 0
        ? Math.min(1, (performance.now() - hold) / 145)
        : Math.min(1, anim * 2, lastPourWasMine ? 1 : elapsed * 7, Math.max(0, 1.52 - elapsed * 2.3))
    kit(dt, display, lift, shake, still)
    meter.style.transform = 'scaleX(' + display / 100 + ')'
    meter.style.background = target >= 89 ? '#ff8061' : '#edbb58'
    const line =
      names[0] + '  ' + state.points[0] + '   ·   ' + state.points[1] + '  ' + names[1] + '   /   First to 2'
    if (score.textContent !== line) score.textContent = line
    const hint = !live
      ? match.notice || 'Choose a mode'
      : anim
        ? message
        : won
          ? names[state.winner] + (names[state.winner] === 'You' ? ' win!' : ' wins!')
          : !myTurn()
            ? names[state.turn] + ' is pouring…'
            : (mode === 'pass' ? names[state.turn] + ' · ' : '') +
              (hold >= 0
                ? 'Release to stop · ' + target + '%'
                : 'Take turns pouring. Sink the glass and lose the round.')
    if (status.textContent !== hint) status.textContent = hint
    const label = won ? 'Play again' : hold >= 0 ? 'Release to stop' : 'Hold to pour · Space'
    if (pourButton.textContent !== label) pourButton.textContent = label
    pourButton.disabled = !live || anim > 0 || (!won && !myTurn())
    online.disabled = !match.connected
    online.title = match.connected ? 'Pair with another player at Nick’s' : 'Join the world to play online'
  }
  return {
    ...room,
    leave,
    update,
    key,
    cancel,
    get seated() {
      return seated
    },
    snapshot: () => ({ seated, mode, ...bizGame(moves()), moves: moves().slice(), myTurn: myTurn(), anim }),
  }
}
