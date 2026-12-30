import './hoops.css'
import { chairToss } from './chairToss'
import { recordScore } from './journalScore'
import * as T from 'three/webgpu'
import { assembly } from './site'
import { foot, goalLine, hoop } from './arenaFloor'

const V = T.Vector3,
  pi = Math.PI,
  gravity = 9.81,
  radius = 0.1195
const rimY = 10 * foot - 0.009,
  ring = 0.75 * foot + 0.009,
  board = goalLine - 4 * foot
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
const norm = (t: number) => clamp(t, 0, 1)
const ease = (t: number) => norm(t) ** 2 * (3 - 2 * norm(t))
const lineTime = 0.7,
  fullTime = 1.05
type EventKind = 'floor' | 'rim' | 'glass' | 'padding' | 'net' | 'miss'
type Strike = (kind: EventKind, strength: number) => void

// Horizontal coordinates are metres east and south of the center logo.
// The arena group is turned 180 degrees, but both ends have identical goals.
export function courtAim(x: number, z: number, facingX: number, facingZ: number, pitch: number) {
  const view = Math.hypot(facingX, facingZ) || 1
  const fx = facingX / view,
    fz = facingZ / view
  const toward = (end: number) => {
    const dz = end * hoop - z
    const distance = Math.hypot(x, dz)
    const error = Math.atan2(x * fz + dz * fx, -x * fx + dz * fz)
    const elevation = Math.atan2(rimY - 1.65, distance)
    return { end, distance, error, tilt: pitch - elevation }
  }
  const a = toward(-1),
    b = toward(1)
  // Choose the basket in the sight line, even when facing across half court.
  const cost = (goal: typeof a) => Math.abs(goal.error) + Math.abs(goal.tilt) * 0.24
  const best = cost(a) <= cost(b) ? a : b
  const { distance: d, error, tilt, end } = best
  const tolerance = 0.029 + Math.atan2(0.134, Math.max(0.5, d))
  const high = 0.167 + Math.max(0, 3.8 - d) * 0.056
  const good = Math.abs(error) <= tolerance && Math.abs(tilt) <= high
  const inside = Math.abs(x) <= 25 * foot && Math.abs(z) <= goalLine
  const three = d >= (22 + 1.75 / 12) * foot || Math.abs(x) >= (21 + 7.875 / 12) * foot
  const window = clamp(0.128 - 0.0068 * d, 0.045, 0.114)
  return { ...best, good, inside, tolerance, high, window, points: three ? 3 : 2, hoopZ: end * hoop }
}

type Aim = ReturnType<typeof courtAim>
// Solve time of flight for a downward entry, then adjust range and azimuth
// at release. There is no mid-flight aim correction or forced scoring.
export function launch(origin: T.Vector3, aim: Aim, held: number) {
  const delta = clamp((held - lineTime) / aim.window, -6, 5)
  const aimMiss = Math.sign(aim.error) * Math.max(0, Math.abs(aim.error) - aim.tolerance)
  const pitchMiss = Math.sign(aim.tilt) * Math.max(0, Math.abs(aim.tilt) - aim.high)
  const dz = aim.hoopZ - origin.z
  const angle = Math.atan2(dz, -origin.x) - aimMiss
  const range = Math.hypot(origin.x, dz)
  const timing =
    Math.sign(delta) *
    (0.018 * Math.abs(delta) + 0.017 * delta * delta + 0.17 * Math.max(0, Math.abs(delta) - 1) ** 1.47)
  const miss = timing + clamp(pitchMiss * range * 0.74, -3.4, 3.4)
  const distance = Math.max(0.12, range + clamp(miss, -range * 0.73, Math.min(3.1, range * 0.78)))
  const lift = rimY - origin.y
  // Approaching the center scoreboard, lower the arc to pass below its base.
  const flight = Math.sqrt((2 / gravity) * (lift + Math.min(14.35, Math.max(1.55, 1.22 * distance))))
  const hSpeed = distance / flight
  const velocity = new V(
    Math.cos(angle) * hSpeed,
    lift / flight + gravity * flight * 0.5,
    Math.sin(angle) * hSpeed,
  )
  return { velocity, flight, delta, miss, aimMiss }
}

export class Basketball {
  position = new V()
  velocity = new V()
  spin = new V()
  rotation = new T.Quaternion()
  age = 0
  made = 0
  missed = false
  floor = false
  hitRim = false
  hitGlass = false
  resolvedAt = 0
  private residue = 0
  private nearest = new V()
  private normal = new V()
  private tangent = new V()
  private lever = new V()
  private dq = new T.Quaternion()
  private axis = new V()
  private impact: Strike
  constructor(impact: Strike = () => {}) {
    this.impact = impact
  }
  shoot(at: T.Vector3, velocity: T.Vector3) {
    this.position.copy(at)
    this.velocity.copy(velocity)
    this.spin.set(-velocity.z, 0, velocity.x).normalize().multiplyScalar(13)
    this.age = this.residue = this.resolvedAt = this.made = 0
    this.missed = this.hitRim = this.hitGlass = this.floor = false
  }
  private contact(kind: EventKind, extra: number, restitution: number, grip: number) {
    const n = this.normal.subVectors(this.position, this.nearest)
    const dist = n.length()
    if (dist >= radius + extra || dist < 1e-8) return
    n.multiplyScalar(1 / dist)
    this.position.addScaledVector(n, radius + extra - dist)
    const approach = -this.velocity.dot(n)
    if (approach <= 0) return
    if (kind === 'floor' && approach < 0.36) restitution = 0
    this.velocity.addScaledVector(n, (1 + restitution) * approach)
    // Contact impulse includes the tangential surface speed of a spinning
    // hollow ball. Kinetic friction is bounded by the normal impulse.
    this.lever.copy(n).multiplyScalar(-radius)
    const t = this.tangent.crossVectors(this.spin, this.lever).add(this.velocity)
    t.addScaledVector(n, -t.dot(n))
    t.multiplyScalar(-Math.min(0.4, (grip * approach) / Math.max(1e-6, t.length())))
    this.velocity.add(t)
    this.spin.addScaledVector(this.axis.crossVectors(this.lever, t), 1.5 / (radius * radius))
    if (kind === 'rim') this.hitRim = true
    if (kind === 'glass') this.hitGlass = true
    if (approach > 0.47) this.impact(kind, approach)
  }
  private box(x: number, y: number, z: number, w: number, h: number, d: number, kind: EventKind) {
    const p = this.position
    this.nearest.set(clamp(p.x, x - w, x + w), clamp(p.y, y - h, y + h), clamp(p.z, z - d, z + d))
    this.contact(kind, 0, kind === 'glass' ? 0.74 : 0.41, 0.21)
  }
  private miss() {
    if (this.made || this.missed) return
    this.missed = true
    this.resolvedAt = this.age
    this.impact('miss', 1)
  }
  private integrate(h: number) {
    const p = this.position,
      v = this.velocity
    this.age += h
    const previousY = p.y
    v.y -= gravity * h * 0.5
    p.addScaledVector(v, h)
    v.y -= gravity * h * 0.5
    const end = p.z < 0 ? -1 : 1
    if (Math.abs(p.z) > hoop - 0.56 && Math.abs(p.x) < 1.31) {
      this.box(0, 11.25 * foot, end * board, 3 * foot, 1.75 * foot, 0.03, 'glass')
      this.box(0, 9.5 * foot - 0.035, end * board, 0.983, 0.046, 0.082, 'padding')
      this.box(0, 4.534, end * (board + 0.086), 0.39, 0.311, 0.093, 'padding')
      this.box(0, 1.875, end * 15.834, 0.39, 1.27, 0.654, 'padding')
      this.box(0, 0.36, end * 16.33, 0.76, 0.36, 1.1, 'padding')
      this.box(0, 3.49, end * 14.62, 0.217, 0.125, 1.49, 'padding')
      this.box(0, rimY - 0.013, end * (board - 0.078), 0.063, 0.027, 0.078, 'rim')
      const z = end * hoop,
        r = Math.hypot(p.x, p.z - z)
      if (Math.abs(p.y - rimY) < radius + 0.012 && r > 0) {
        this.nearest.set((p.x * ring) / r, rimY, z + ((p.z - z) * ring) / r)
        this.contact('rim', 0.009, 0.62, 0.24)
      }
      if (
        !this.made &&
        !this.missed &&
        previousY > rimY &&
        p.y <= rimY &&
        v.y < 0 &&
        r < ring - 0.009 - radius + 0.001
      ) {
        this.made = end
        this.resolvedAt = this.age
        this.impact('net', 1)
      }
      if (this.made === end && p.y < rimY && p.y > rimY - 0.51 && v.y < 0) {
        const weight = ease((rimY - p.y) / 0.18)
        const lateral = Math.exp(-h * 39 * weight)
        v.x = v.x * lateral - p.x * weight * h * 116
        v.z = v.z * lateral - (p.z - z) * weight * h * 116
        v.y *= Math.exp(-h * 3.3 * weight)
      }
    }
    if (p.y > 7.45 && Math.abs(p.z) < 5.7) this.box(0, 10.58, 0, 3.65, 2.94, 5.21, 'padding')
    if (p.y < radius) {
      this.nearest.set(p.x, 0, p.z)
      this.contact('floor', 0, 0.735, 0.31)
      this.floor = true
      this.miss()
    }
    // Automatic return keeps the ball out of the stands. Resolve immediately
    // on entering the seating apron so players can try again without searching.
    if (Math.abs(p.x) > 8.68 || Math.abs(p.z) > 17.79 || this.age > 4.7) this.miss()
    if (Math.abs(p.x) > 8.68 || Math.abs(p.z) > 17.79) {
      if (Math.abs(p.x) > 8.68) {
        p.x = Math.sign(p.x) * 8.68
        v.x *= -0.29
      }
      if (Math.abs(p.z) > 17.79) {
        p.z = Math.sign(p.z) * 17.79
        v.z *= -0.29
      }
    }
    const turn = this.spin.length()
    if (turn > 1e-6)
      this.rotation.premultiply(this.dq.setFromAxisAngle(this.axis.copy(this.spin).normalize(), turn * h))
  }
  step(dt: number) {
    // A 300 Hz step is shorter than a ball radius even on a full-court shot.
    this.residue += Math.max(0, dt)
    while (this.residue + 1e-10 >= 1 / 300) {
      this.integrate(1 / 300)
      this.residue -= 1 / 300
    }
    return this.resolvedAt > 0 && this.age - this.resolvedAt > (this.made ? 1.1 : 0.84)
  }
}

// Draw the channels in spherical coordinates so the seam of the UV chart
// closes cleanly. The leather relief and channels share the same height map.
function gameBall() {
  const surface = document.createElement('canvas')
  const relief = document.createElement('canvas')
  surface.width = relief.width = 1024
  surface.height = relief.height = 512
  const c = surface.getContext('2d')!,
    r = relief.getContext('2d')!
  const colors = c.createImageData(1024, 512),
    heights = r.createImageData(1024, 512)
  let seed = 31249
  const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let j = 0; j < 512; j++) {
    const lat = ((j - 256) * pi) / 512,
      n = Math.cos(lat),
      y = Math.sin(lat)
    const cells = Math.round(n * 228)
    for (let i = 0; i < 1024; i++) {
      const a = (i * pi) / 512,
        x = n * Math.cos(a),
        z = n * Math.sin(a)
      const seam = Math.min(Math.abs(x), Math.abs(y), Math.abs(Math.abs(z) - 0.64 + 0.28 * x * x))
      const row = j / 4.4
      const pebble = Math.hypot(
        (((i * cells) / 1024 + (Math.floor(row) % 2) * 0.5) % 1) - 0.5,
        (row % 1) - 0.5,
      )
      const grain = ease((0.55 - pebble) * 4) + 0.22 * noise()
      const light = ease((seam - 0.019) / 0.01) * (0.885 + 0.112 * grain + 0.036 * noise())
      const p = (j * 1024 + i) * 4
      colors.data[p] = 29 + 171 * light
      colors.data[p + 1] = 21 + 60 * light
      colors.data[p + 2] = 18 + 10 * light
      heights.data[p] =
        heights.data[p + 1] =
        heights.data[p + 2] =
          12 + ease((seam - 0.01) / 0.032) * (172 + 53 * grain)
      heights.data[p + 3] = colors.data[p + 3] = 255
    }
  }
  c.putImageData(colors, 0, 0)
  r.putImageData(heights, 0, 0)
  c.textAlign = 'center'
  c.fillStyle = '#34211b'
  c.font = 'bold 27px Georgia'
  for (const x of [0, 512, 1024]) {
    c.fillText('INDIANA', x, 191)
    c.font = 'bold 10px sans-serif'
    c.fillText('B A S K E T B A L L', x, 206)
    c.font = 'bold 27px Georgia'
  }
  const map = new T.CanvasTexture(surface),
    bumpMap = new T.CanvasTexture(relief)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = bumpMap.wrapS = T.RepeatWrapping
  map.anisotropy = 4
  const mesh = new T.Mesh(
    new T.SphereGeometry(radius, 64, 48),
    new T.MeshStandardMaterial({ map, bumpMap, bumpScale: 0.0011, roughness: 0.58 }),
  )
  mesh.name = 'Basketball'
  const disc = document.createElement('canvas')
  disc.width = disc.height = 128
  const ctx = disc.getContext('2d')!
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 63)
  fade.addColorStop(0, '#fff')
  fade.addColorStop(0.53, '#ffffffae')
  fade.addColorStop(1, '#ffffff00')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 128, 128)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1).rotateX(-pi / 2),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(disc),
      color: 0x321608,
      transparent: true,
      depthWrite: false,
    }),
  )
  const group = new T.Group()
  group.add(mesh, shadow)
  group.position.set(assembly[0], 0, assembly[1])
  group.visible = false
  return { group, mesh, shadow }
}

function courtAudio() {
  let ctx: AudioContext | undefined, noise: AudioBuffer
  function unlock() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.45), ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    void ctx.resume()
  }
  function hit(kind: EventKind, strength: number) {
    if (!ctx || ctx.state !== 'running' || kind === 'miss') return
    const t = ctx.currentTime,
      net = kind === 'net',
      rim = kind === 'rim'
    const level = net ? 0.35 : Math.min(0.5, strength * 0.072)
    const osc = ctx.createOscillator(),
      gain = ctx.createGain()
    const f = rim ? 685 : kind === 'glass' ? 205 : 122
    osc.frequency.setValueAtTime(f, t)
    osc.frequency.exponentialRampToValueAtTime(rim ? 615 : f * 0.55, t + 0.095)
    gain.gain.setValueAtTime(net ? 0 : level * 0.4, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (rim ? 0.39 : 0.23))
    if (!net) {
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.4)
    }
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      amp = ctx.createGain()
    source.buffer = noise
    filter.type = 'bandpass'
    filter.frequency.value = net ? 4400 : rim ? 2570 : 560
    amp.gain.setValueAtTime(0.001, t)
    amp.gain.linearRampToValueAtTime(level, t + (net ? 0.052 : 0.003))
    amp.gain.exponentialRampToValueAtTime(0.0001, t + (net ? 0.433 : 0.11))
    source.connect(filter).connect(amp).connect(ctx.destination)
    source.start(t)
  }
  return { unlock, hit }
}

export function createHoops(hall: T.Scene, camera: T.PerspectiveCamera, goToLine: () => void) {
  const { group, mesh, shadow } = gameBall()
  hall.add(group)
  const audio = courtAudio()
  type Swing = (t: number, dx: number, dz: number) => void
  const nets = new Map<number, Swing>()
  hall.updateMatrixWorld()
  hall.traverse((node) => {
    if (node.name === 'Basket net')
      nets.set(Math.sign(node.getWorldPosition(new V()).z - assembly[1]), node.userData.swing)
  })
  let swinging: Swing | undefined,
    swayX = 0,
    swayZ = 0,
    drop = 0
  function rest() {
    swinging?.(0, 0, 0)
    swinging = undefined
  }
  const hud = document.createElement('div')
  hud.id = 'hoops'
  hud.hidden = true
  hud.innerHTML = `
 <button id="hoops-play">Play basketball <kbd>B</kbd></button>
 <div id="hoops-ui" hidden>
   <div id="hoops-score">
    <strong id="hoops-points">0 PTS</strong>
    <span id="hoops-fg">0 / 0 FG</span>
    <span id="hoops-streak">0 streak</span>
    <button id="hoops-reset" aria-label="Reset score" title="Reset score">↺</button>
    <button id="hoops-end" aria-label="End practice" title="End practice">×</button>
   </div>
   <div id="hoops-reticle"></div>
   <div id="hoops-message" role="status" hidden></div>
   <div id="hoops-controls">
    <button id="hoops-line" title="Return to the free throw line">Line up <kbd>B</kbd></button>
    <div id="hoops-meter">
      <div><span id="hoops-help">Release in green</span><span id="hoops-range"></span></div>
      <div id="hoops-track"><i id="hoops-fill"></i><i id="hoops-zone"></i><i id="hoops-mark"></i></div>
    </div>
    <button id="hoops-shoot" aria-label="Hold to shoot"></button>
   </div>
 </div>`
  document.body.append(hud)
  const ui = (id: string) => hud.querySelector<HTMLElement>('#hoops-' + id)!
  const play = ui('play'),
    panel = ui('ui'),
    shoot = ui('shoot'),
    score = ui('points'),
    fg = ui('fg'),
    run = ui('streak')
  const help = ui('help'),
    range = ui('range'),
    note = ui('message'),
    reticle = ui('reticle')
  const fill = ui('fill'),
    zone = ui('zone'),
    mark = ui('mark')
  let inside = false,
    reduced = false,
    sound = false
  let phase: 'idle' | 'ready' | 'charging' | 'flight' = 'idle'
  let started = 0,
    held = 0,
    input: number | string = '',
    clock = 0
  let points = 0,
    attempts = 0,
    made = 0,
    streak = 0,
    shotValue = 2,
    result = '',
    feedback = '',
    timeout = 0
  const dir = new V()
  function readAim() {
    camera.getWorldDirection(dir)
    return courtAim(
      camera.position.x - assembly[0],
      camera.position.z - assembly[1],
      dir.x,
      dir.z,
      Math.asin(dir.y),
    )
  }
  let aim = readAim()
  function scoreboard() {
    score.textContent = points + ' PTS'
    fg.textContent = made + ' / ' + attempts + ' FG'
    run.textContent = streak + ' streak'
  }
  function message(text: string) {
    feedback = text
    timeout = clock + 1.9
    note.textContent = text
    note.hidden = !text
    note.classList.toggle('basket', result === 'make')
  }
  const ball = new Basketball((kind, strength) => {
    if (sound) audio.hit(kind, strength)
    if (kind === 'net') {
      points += shotValue
      made++
      streak++
      recordScore('hoops', streak)
      result = 'make'
      if (!reduced) {
        rest()
        swinging = nets.get(ball.made)
        drop = clock
        // The net lives in the arena's rotated frame.
        swayX = clamp(-ball.velocity.x * 0.033, -0.177, 0.177)
        swayZ = clamp(-ball.velocity.z * 0.033, -0.177, 0.177)
      }
      message((ball.hitGlass ? 'Bank shot' : ball.hitRim ? 'In!' : 'Swish') + '  +' + shotValue)
      scoreboard()
    } else if (kind === 'miss') {
      streak = 0
      result = 'miss'
      message(
        ball.hitRim
          ? 'Off the rim'
          : ball.hitGlass
            ? 'Off the glass'
            : !aim.good
              ? 'Off target'
              : held < lineTime
                ? 'Too early'
                : 'Too late',
      )
      scoreboard()
    }
  })
  ball.rotation.setFromEuler(new T.Euler(0.07, 1.07, 0.23))
  function recover() {
    if (phase === 'idle') return
    if (phase === 'flight' && !result) {
      streak = 0
      result = 'miss'
      scoreboard()
    }
    phase = 'ready'
    held = 0
    input = ''
    ball.velocity.setScalar(0)
    shoot.innerHTML = 'Hold to shoot <kbd>Space</kbd>'
    shoot.setAttribute('aria-label', 'Hold to shoot')
  }
  const toss = chairToss(hall, camera, hud, () => {
    if (sound) audio.hit('floor', 5)
  })
  toss.play.onclick = () => {
    if (sound) audio.unlock()
    play.hidden = true
    toss.begin()
  }
  toss.exit.onclick = close
  function close() {
    toss.close()
    toss.play.hidden = false
    rest()
    recover()
    group.visible = false
    panel.hidden = true
    play.hidden = false
    document.body.classList.remove('shooting-hoops')
    phase = 'idle'
    message('')
  }
  function begin(line: boolean) {
    toss.play.hidden = true
    if (line) goToLine()
    group.visible = true
    panel.hidden = false
    play.hidden = true
    document.body.classList.add('shooting-hoops')
    if (phase === 'idle') phase = 'ready'
    recover()
    aim = readAim()
    message('')
  }
  function carry(charge: number) {
    const lift = ease(charge / 0.62)
    const depth = 0.64 - 0.035 * lift
    const half = depth * Math.tan((camera.fov * pi) / 360)
    const bob = reduced ? 0 : 0.006 * Math.sin(clock * 3.4)
    const x = Math.min(0.25, half * camera.aspect * 0.48) * (1 - 0.83 * lift)
    ball.position
      .set(x, half * (-0.653 + 0.301 * lift) + bob, -depth)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
      .sub(group.position)
    ball.position.y = Math.max(radius, ball.position.y)
  }
  function press(key: string | number) {
    if (phase === 'idle') begin(!readAim().inside)
    if (phase !== 'ready') return
    if (!readAim().inside) {
      message('Step onto the court')
      return
    }
    if (sound) audio.unlock()
    message('')
    result = ''
    input = key
    started = performance.now()
    phase = 'charging'
  }
  function release(key: string | number) {
    if (phase !== 'charging' || input !== key) return
    if (document.querySelector('dialog[open]') || document.hidden) {
      recover()
      return
    }
    aim = readAim()
    if (!aim.inside) {
      recover()
      message('Step onto the court')
      return
    }
    held = (performance.now() - started) / 1000
    carry(held)
    const speed = launch(ball.position, aim, held)
    ball.shoot(ball.position, speed.velocity)
    phase = 'flight'
    input = ''
    shotValue = aim.points
    attempts++
    shoot.innerHTML = 'Return ball <kbd>R</kbd>'
    shoot.setAttribute('aria-label', 'Return ball')
    scoreboard()
  }
  function cancel() {
    toss.cancel()
    if (phase === 'charging') recover()
  }
  play.onclick = ui('line').onclick = () => begin(true)
  ui('end').onclick = close
  ui('reset').onclick = () => {
    recover()
    points = attempts = made = streak = 0
    result = ''
    scoreboard()
    message('Score reset')
  }
  shoot.onpointerdown = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    if (phase === 'flight') {
      recover()
      return
    }
    shoot.setPointerCapture(e.pointerId)
    press(e.pointerId)
  }
  shoot.onpointerup = (e) => release(e.pointerId)
  shoot.onpointercancel = shoot.onlostpointercapture = (e) => {
    if (input === e.pointerId) cancel()
  }
  shoot.oncontextmenu = (e) => e.preventDefault()
  document.addEventListener(
    'keydown',
    (e) => {
      if (!inside || document.querySelector('dialog[open]') || e.altKey || e.metaKey || e.ctrlKey) return
      if (phase === 'idle' && e.code === 'KeyC' && !toss.active) {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) toss.play.click()
        return
      }
      if (toss.active && ['Space','KeyC','KeyB','Escape'].includes(e.code)) {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) {
          if (e.code === 'Escape') close()
          else if (e.code === 'KeyB') { close(); begin(true) }
          else toss.press(e.code)
        }
        return
      }
      if (e.code === 'Escape' || e.code === 'KeyM') {
        cancel()
        return
      }
      if (
        e.code !== 'Space' &&
        e.code !== 'KeyR' &&
        e.code !== 'KeyB' &&
        !(e.code === 'Enter' && e.target === shoot)
      )
        return
      e.preventDefault()
      e.stopPropagation()
      if (e.repeat) return
      if (e.code === 'KeyB') begin(true)
      else if (e.code === 'KeyR' || (e.code === 'Enter' && phase === 'flight')) recover()
      else press(e.code)
    },
    true,
  )
  document.addEventListener(
    'keyup',
    (e) => {
      if (toss.active) toss.release(e.code)
      else if (e.code === input) release(e.code)
    },
    true,
  )
  window.addEventListener('blur', cancel)
  document.addEventListener('visibilitychange', cancel)
  function inGreen() {
    return Math.abs(held - lineTime) <= aim.window
  }
  function update(dt: number, inHall: boolean, motion = false, enabled = false) {
    if (inside !== inHall) {
      inside = inHall
      hud.hidden = !inside
      document.body.classList.toggle('in-hoops', inside)
      if (!inside) close()
    }
    if (!inside) return
    sound = enabled
    reduced = motion
    if (toss.active) return toss.update(dt, reduced)
    if (phase === 'idle') return
    clock += dt
    if (swinging) {
      if (reduced || clock - drop > 1.1) rest()
      else swinging(clock - drop, swayX, swayZ)
    }
    if (clock > timeout) note.hidden = true
    if (phase === 'flight') {
      if (ball.step(dt)) recover()
    } else {
      aim = readAim()
      if (phase === 'charging') held = (performance.now() - started) / 1000
    }
    if (phase !== 'flight') carry(held)
    mesh.position.copy(ball.position)
    mesh.quaternion.copy(ball.rotation)
    const h = ball.position.y
    shadow.position.set(ball.position.x, 0.011, ball.position.z)
    shadow.material.opacity = 0.56 / (0.92 + h * 1.65)
    shadow.scale.setScalar(0.38 + h * 0.25)
    const valid = aim.inside && aim.good
    const flight = phase === 'flight'
    const guide = !aim.inside
      ? 'Step onto court'
      : Math.abs(aim.error) > aim.tolerance
        ? aim.error > 0
          ? 'Aim right →'
          : '← Aim left'
        : !aim.good
          ? aim.tilt > 0
            ? 'Aim lower ↓'
            : 'Aim higher ↑'
          : aim.distance < 1.42
            ? 'Step back'
            : 'Release in green'
    const text = flight
      ? inGreen()
        ? 'Good release'
        : held < lineTime
          ? 'Early release'
          : 'Late release'
      : guide
    const distance = Math.round(aim.distance / foot) + ' ft · ' + aim.points + ' PT'
    if (help.textContent !== text) help.textContent = text
    if (range.textContent !== distance) range.textContent = distance
    reticle.hidden = flight
    reticle.classList.toggle('lined-up', valid)
    const pct = (n: number) => 100 * norm(n / fullTime) + '%'
    zone.style.left = pct(lineTime - aim.window)
    zone.style.width = pct(2 * aim.window)
    fill.style.width = pct(held)
    mark.style.left = pct(held)
    shoot.classList.toggle('green', phase === 'charging' && inGreen())
  }
  function snapshot() {
    return {
      phase,
      toss: toss.snapshot(),
      charge: norm(held / fullTime),
      green: inGreen(),
      points,
      made,
      attempts,
      streak,
      distance: aim.distance,
      target: aim.end,
      aimError: aim.error,
      aligned: aim.good,
      result,
      feedback,
      position: ball.position.toArray(),
      velocity: ball.velocity.toArray(),
    }
  }
  return { update, close, snapshot, get tossing() { return toss.active } }
}
