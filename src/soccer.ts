import * as T from 'three/webgpu'
import { level } from './site'
import { trackX, trackZ, trackY, trackAngle, trackView } from './trackSite'
import { soccerBall } from './meadowLife'
import { rail, m, type Point } from './builder'
import './soccer.css'

// Centre, long-axis rotation and playable half extents from the six
// sport=soccer polygons in the campus extract. Use small goals on short turf.
export const pitches = [
  [trackX, trackZ, trackAngle, 53.47, 33.81, 3.66, 2.44],
  [885.34, -1558.19, 0.257, 53, 33, 3.66, 2.44],
  [888.31, -1467.34, -1.315, 48, 29, 3.66, 2.44],
  [2489.1, -773.7, 0.009, 54, 35, 3.66, 2.44],
  [756.29, -1305.72, -1.102, 14.5, 8.7, 2, 1.8],
  [638.8, -1432, -1.52, 20, 1.6, 0.78, 1.1],
].map(([x, z, a, length, width, post, bar]) => {
  const c = Math.cos(a),
    s = Math.sin(a)
  const height = (u: number, v: number) =>
    x === trackX ? trackY + 0.062 : level(x + c * u + s * v, z - s * u + c * v) + 0.046
  const local = (px: number, pz: number) => [(px - x) * c - (pz - z) * s, (px - x) * s + (pz - z) * c]
  function draw() {
    for (const sign of [-1, 1]) {
      const end = length * sign,
        base = height(end, 0)
      function point(d: number, y: number, v: number): Point {
        const u = end + d * sign
        return [x + c * u + s * v, y === 0 ? height(u, v) - 0.05 : base + y, z - s * u + c * v]
      }
      const depth = bar * 0.65
      const line = (a: Point, b: Point, r = 0.009) => rail(white, a, b, r, r, 6)
      line(point(0, bar, -post), point(0, bar, post), 0.057)
      for (const v of [-post, post]) {
        line(point(0, 0, v), point(0, bar, v), 0.057)
        line(point(0, bar, v), point(depth, 0, v), 0.035)
        line(point(depth, 0, v), point(0, 0, v), 0.035)
        for (let i = 1; i < 9; i++)
          line(point(0, (bar * i) / 9, v), point(depth * (1 - i / 9), (bar * i) / 9, v))
      }
      for (let i = 0; i < 12; i++)
        line(
          point(depth * (1 - i / 12), (bar * i) / 12, post),
          point(depth * (1 - i / 12), (bar * i) / 12, -post),
        )
      for (let v = -post + 0.2; v < post; v += 0.2) line(point(0, bar, v), point(depth, 0, v))
    }
  }
  return { x, z, a, length, width, post, bar, local, height, draw }
})
const white = m.white
export const soccerView = trackView(40.5, 0, 90, -16)
type Pitch = (typeof pitches)[number]
const radius = 0.112

export function freePlay(scene: T.Scene, move: (x: number, z: number, heading: number) => void) {
  const panel = document.createElement('div')
  panel.id = 'soccer'
  panel.hidden = true
  panel.innerHTML =
    '<output></output><button>Play soccer · F</button><button>Set shot · G</button><button aria-label="Leave soccer">×</button>'
  document.body.append(panel)
  const [kick, spot, close] = panel.querySelectorAll('button')
  const note = panel.querySelector('output')!
  let near: Pitch | undefined, field: Pitch | undefined, ball: T.Group | undefined
  let u = 0,
    v = 0,
    y = 0,
    du = 0,
    dv = 0,
    dy = 0,
    angle = 0,
    goals = 0,
    charge = -1,
    age = 0
  let held = true,
    result = ''
  function stop() {
    field = undefined
    if (ball) ball.visible = false
    charge = -1
    goals = 0
    result = ''
    held = true
  }
  function start() {
    if (!near) return
    field = near
    if (!ball) {
      ball = soccerBall(scene)
      ball.add(
        new T.Mesh(
          new T.CircleGeometry(0.104, 20).rotateX(-Math.PI / 2),
          new T.MeshBasicMaterial({ color: 0x181304, transparent: true, opacity: 0.36, depthWrite: false }),
        ),
      )
    }
    ball.visible = true
    held = true
    result = ''
  }
  function setShot() {
    if (!field) return
    const { a, x, z, length } = field
    const side = Math.cos(angle) >= 0 ? 1 : -1
    const d = side * (length - Math.min(13, length * 0.8))
    move(x + d * Math.cos(a), z - d * Math.sin(a), (side * Math.PI) / 2 - a)
    held = true
    charge = -1
    result = ''
  }
  function down() {
    if (!field) {
      start()
      return
    }
    if (!held) {
      held = true
      result = ''
      return
    }
    charge = 0
  }
  function release() {
    if (charge < 0 || !field) return
    const speed = 8 + 21 * charge
    du = speed * Math.cos(angle)
    dv = speed * Math.sin(angle)
    dy = 1 + charge * 6
    charge = -1
    age = 0
    held = false
    result = ''
  }
  kick.onpointerdown = (e) => {
    kick.setPointerCapture(e.pointerId)
    down()
  }
  kick.onpointerup = release
  kick.onpointercancel = () => {
    charge = -1
  }
  kick.onclick = (e) => {
    if (e.detail === 0) {
      down()
      release()
    }
  }
  spot.onclick = setShot
  close.onclick = stop
  function key(e: KeyboardEvent) {
    if (!near || !(e.code === 'KeyF' || (field && (e.code === 'KeyG' || e.code === 'Escape')))) return false
    e.preventDefault()
    if (!e.repeat) {
      if (e.code === 'KeyF') down()
      else if (e.code === 'KeyG') setShot()
      else stop()
    }
    return true
  }
  function step(f: Pitch, dt: number) {
    const old = Math.abs(u)
    u += du * dt
    v += dv * dt
    dy -= 9.81 * dt
    y += dy * dt
    const ground = f.height(u, v) + radius
    if (y <= ground) {
      y = ground
      dy = dy < -0.7 ? -dy * 0.51 : 0
      const drag = Math.exp(-1.15 * dt)
      du *= drag
      dv *= drag
    }
    const end = Math.abs(u),
      side = Math.sign(u)
    const high = y - f.height(side * f.length, 0)
    if (old < f.length && end >= f.length) {
      const edge = Math.abs(v) - f.post,
        top = high - f.bar
      if ((Math.abs(edge) < 0.17 && top < 0.17) || (Math.abs(top) < 0.17 && edge < 0.17)) {
        du *= -0.65
        u = side * (f.length - 0.18)
        result = 'Off the frame'
      } else if (edge < 0 && top < 0) {
        goals++
        result = 'Goal!'
      } else result = top >= 0 ? 'Over' : 'Wide'
    }
    if (result === 'Goal!' && end > f.length + 0.28) {
      du = dv = 0
      dy = Math.min(0, dy)
    }
    if (Math.abs(v) > f.width || end > f.length + 2) {
      du = dv = 0
      result ||= 'Out'
    }
  }
  function update(dt: number, x: number, z: number, heading: number, enabled: boolean) {
    near = enabled
      ? pitches.find((f) => {
          if (Math.abs(x - f.x) > 75 || Math.abs(z - f.z) > 75) return false
          const [i, j] = f.local(x, z)
          return Math.abs(i) < f.length && Math.abs(j) < f.width
        })
      : undefined
    if (field && near !== field) stop()
    panel.hidden = !near
    if (!near) return
    spot.hidden = close.hidden = note.hidden = !field
    if (!field) {
      kick.textContent = 'Play soccer · F'
      return
    }
    const f = field
    angle = heading + f.a - Math.PI / 2
    const [i, j] = f.local(x, z)
    if (held) {
      const a = Math.cos(angle),
        b = Math.sin(angle)
      const reach = Math.min(
        2,
        (f.length - 0.2 - i * Math.sign(a)) / (Math.abs(a) || 1e-8),
        (f.width - 0.13 - j * Math.sign(b)) / (Math.abs(b) || 1e-8),
      )
      u = i + a * Math.max(0, reach)
      v = j + b * Math.max(0, reach)
      y = f.height(u, v) + radius
      if (charge >= 0) charge = Math.min(1, charge + dt)
    } else {
      age += dt
      const n = Math.ceil(dt * 160)
      for (let k = 0; k < n; k++) step(f, dt / n)
      if (age > 0.6 && Math.hypot(i - u, j - v) < 1.3 && y - f.height(u, v) < 0.6) {
        held = true
        result = ''
      }
    }
    const { a, x: cx, z: cz } = f
    ball!.position.set(cx + u * Math.cos(a) + v * Math.sin(a), y, cz - u * Math.sin(a) + v * Math.cos(a))
    ball!.children[0].rotation.x += held ? 0 : (Math.hypot(du, dv) * dt) / radius
    ball!.children[1].position.y = f.height(u, v) - y + 0.006
    const label = held
      ? charge >= 0
        ? Math.round(100 * charge) + '% · Release'
        : 'Hold to kick · F'
      : 'Call ball · F'
    const message = (result ? result + ' · ' : '') + goals + ' goal' + (goals === 1 ? '' : 's')
    if (note.textContent !== message) note.textContent = message
    if (kick.textContent !== label) kick.textContent = label
  }
  return {
    update,
    key,
    release,
    cancel: () => {
      charge = -1
    },
  }
}
