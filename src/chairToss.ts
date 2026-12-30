import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { assembly } from './site'

const air = 0.56,
  drag = 4.8,
  start = -6.8
const targets = [6, 10, 12.5]
export function slide(power: number, seconds: number) {
  const v = 2 + 7 * power,
    skid = Math.min(v / drag, Math.max(0, seconds - air))
  return {
    distance: v * (Math.min(air, seconds) + skid) - 0.5 * drag * skid * skid,
    done: seconds >= air + v / drag,
  }
}

function foldingChair() {
  const frame = new T.Group()
  const red = new T.MeshStandardMaterial({ color: 0xc6102b, roughness: 0.44 })
  const steel = new T.MeshStandardMaterial({ color: 0xaaaaab, metalness: 0.53, roughness: 0.35 })
  const rubber = new T.MeshStandardMaterial({ color: 0x191819 })
  function cushion(w: number, h: number, x: number, y: number) {
    const m = new T.Mesh(new RoundedBoxGeometry(w, h, 0.46, 3, 0.032), red)
    m.position.set(x, y, 0)
    frame.add(m)
  }
  cushion(0.45, 0.073, 0, 0)
  cushion(0.071, 0.23, -0.223, 0.287)
  function bar(a: number[], b: number[], r = 0.014, mat = steel) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b)
    const m = new T.Mesh(new T.CylinderGeometry(r, r, from.distanceTo(to), 12), mat)
    m.position.lerpVectors(from, to, 0.5)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.sub(from).normalize())
    frame.add(m)
  }
  for (const s of [-1, 1]) {
    const z = s * 0.232
    bar([0.23, -0.44, z], [-0.17, 0.035, z])
    bar([-0.17, 0.035, z], [-0.232, 0.39, z])
    bar([-0.23, -0.44, z], [0.17, -0.03, z])
    bar([-0.03, -0.156, z - 0.019], [-0.03, -0.156, z + 0.019], 0.026)
    bar([s * 0.157, -0.36, -0.23], [s * 0.157, -0.36, 0.23])
    for (const f of [-1, 1]) bar([f * 0.236, -0.457, z], [f * 0.207, -0.413, z], 0.019, rubber)
  }
  bar([-0.232, 0.392, -0.232], [-0.232, 0.392, 0.232])
  return frame
}

export function chairToss(hall: T.Scene, camera: T.PerspectiveCamera, hud: HTMLElement, impact: () => void) {
  const root = new T.Group()
  root.name = 'Chair toss'
  root.position.set(assembly[0], 0, assembly[1] + 4)
  root.visible = false
  hall.add(root)
  const chair = foldingChair(),
    target = new T.Group()
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.47, 36),
    new T.MeshBasicMaterial({ color: 0x290e08, transparent: true, opacity: 0.27, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  root.add(chair, target, shadow)
  for (const [inner, outer, color] of [
    [0, 0.33, 0xffc23b],
    [0.33, 0.39, 0xffffff],
    [0.39, 0.83, 0xa20a27],
    [0.83, 0.9, 0xffffff],
    [1.43, 1.5, 0x930020],
  ]) {
    const band = new T.Mesh(
      new T.RingGeometry(inner, outer, 80),
      new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.86, depthWrite: false }),
    )
    band.rotation.x = -Math.PI / 2
    band.position.y = 0.016
    target.add(band)
  }
  hud.insertAdjacentHTML(
    'beforeend',
    `
 <button id="toss-play">Chair toss <kbd>C</kbd></button>
 <div id="toss-card" hidden>
 <div><b>Chair toss · 1985</b><button id="toss-close" aria-label="End chair toss">×</button></div>
 <div id="toss-score"></div>
 <div id="toss-note" role="status"></div>
 <div id="toss-track"><i></i><span></span></div>
 <button id="toss-action"></button>
 </div>`,
  )
  const el = (id: string) => hud.querySelector<HTMLElement>('#toss-' + id)!
  const panel = el('card'),
    play = el('play'),
    note = el('note'),
    action = el('action')
  const marker = el('track').querySelector('span')!,
    zone = el('track').querySelector('i')!
  let phase: 'idle' | 'ready' | 'charging' | 'flight' | 'result' = 'idle'
  let round = 0,
    score = 0,
    power = 0,
    seconds = 0,
    pressed = 0
  let owner: string | number = ''
  function tally() {
    el('score').textContent =
      'Throw ' + (round + 1) + ' / 3   ·   ' + targets[round] + ' m   ·   ' + score + ' pts'
  }
  function ready() {
    phase = 'ready'
    target.position.x = start + targets[round]
    seconds = power = 0
    chair.position.set(start, 0.47, 0)
    chair.rotation.set(0, 0, 0)
    note.textContent = 'Slide onto the rings. Release in gold.'
    action.innerHTML = 'Hold to toss <kbd>Space</kbd>'
    marker.style.left = '0%'
    const ideal = (Math.sqrt((drag * air) ** 2 + 2 * drag * targets[round]) - drag * air - 2) / 7
    zone.style.left = 100 * ideal + '%'
    tally()
  }
  function begin() {
    play.hidden = true
    panel.hidden = false
    root.visible = true
    round = score = 0
    document.body.classList.add('tossing')
    ready()
  }
  function close() {
    phase = 'idle'
    panel.hidden = true
    root.visible = false
    owner = ''
    document.body.classList.remove('tossing')
  }
  function press(key: string | number) {
    if (phase === 'result') {
      if (++round === targets.length) round = score = 0
      ready()
      return
    }
    if (phase !== 'ready') return
    phase = 'charging'
    owner = key
    pressed = performance.now()
  }
  const charge = () => 1 - Math.abs((((performance.now() - pressed) / 1250) % 2) - 1)
  function release(key: string | number) {
    if (phase !== 'charging' || key !== owner) return
    power = charge()
    owner = ''
    marker.style.left = 100 * power + '%'
    phase = 'flight'
    action.textContent = 'Sliding…'
  }
  function cancel() {
    if (phase === 'charging') {
      owner = ''
      ready()
    }
  }
  action.onpointerdown = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    action.setPointerCapture(e.pointerId)
    press(e.pointerId)
  }
  action.onpointerup = (e) => release(e.pointerId)
  action.onpointercancel = action.onlostpointercapture = (e) => {
    if (e.pointerId === owner) cancel()
  }
  action.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener('blur', cancel)
  function update(dt: number, reduced: boolean) {
    if (phase === 'charging') {
      power = charge()
      marker.style.left = 100 * power + '%'
      chair.position.y = 0.47 + power * 0.27
    }
    if (phase === 'flight') {
      if (seconds < air && seconds + dt >= air) impact()
      seconds += dt
      const { distance, done } = slide(power, seconds)
      const t = Math.min(1, seconds / air)
      chair.position.x = start + distance
      chair.position.y = 0.47 + power * 0.27 - (0.21 + power * 0.27) * t + 4.905 * air * air * t * (1 - t)
      chair.rotation.z = Math.PI * 0.5 * t
      chair.rotation.y = Math.min(1, Math.max(0, seconds - air)) * 0.32
      note.textContent = distance.toFixed(1) + ' m'
      if (done) {
        const miss = distance - targets[round]
        const points =
          Math.abs(miss) <= 0.33 ? 100 : Math.abs(miss) <= 0.9 ? 60 : Math.abs(miss) <= 1.5 ? 25 : 0
        score += points
        tally()
        phase = 'result'
        note.textContent =
          (points === 100 ? 'Bullseye' : Math.abs(miss).toFixed(1) + ' m ' + (miss > 0 ? 'long' : 'short')) +
          '  ·  +' +
          points
        action.innerHTML = (round === 2 ? 'Play again' : 'Next throw') + ' <kbd>Space</kbd>'
      }
    }
    shadow.position.set(chair.position.x, 0.023, 0)
    shadow.material.opacity = 0.31 / (1 + Math.max(0, chair.position.y - 0.47) * 3)
    const focus = reduced ? start + 3 : chair.position.x
    camera.position.set(
      root.position.x + focus - (reduced ? 5.5 : 2.6),
      reduced ? 3.8 : 1.98,
      root.position.z + 1.38,
    )
    camera.lookAt(root.position.x + focus + (reduced ? 0 : 0.64), 0.17, root.position.z)
    camera.updateMatrixWorld()
  }
  return {
    play,
    exit: el('close'),
    begin,
    close,
    press,
    release,
    cancel,
    update,
    get active() {
      return phase !== 'idle'
    },
    snapshot: () => ({ phase, round, score, power, seconds }),
  }
}
