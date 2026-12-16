import * as T from 'three/webgpu'
import { parts } from './streetParts'
import { clamp, level } from './site'
import { parties, tableView, type Party } from './eventSites'
import { printedCard } from './campusPeople'
import './pong.css'
import { pongLeaderboard, type Profile } from './pongLeaderboard'
import { recordScore } from './journalScore'

const white = 0xf8f4e8,
  red = 0xb51a2a,
  dark = 0x242430,
  steel = 0x888888
const pi = Math.PI

function cup() {
  const group = new T.Group()
  const body = parts(
    group,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.35 }),
  )
  const ring = (r: number, y: number, t: number, c: number) =>
    body.add(new T.TorusGeometry(r, t, 6, 32).rotateX(pi / 2).translate(0, y, 0), c)
  body.add(new T.CylinderGeometry(0.051, 0.033, 0.133, 32, 1, true).translate(0, 0.066, 0), 0xd5152c)
  body.add(new T.CylinderGeometry(0.048, 0.032, 0.129, 32, 1, true).translate(0, 0.066, 0), white)
  body.add(new T.CircleGeometry(0.043, 32).rotateX(-pi / 2).translate(0, 0.074, 0), 0xb48444)
  for (let i = 0; i < 3; i++) ring(0.037 + 0.001 * i, 0.032 + 0.008 * i, 0.0013, red)
  ring(0.05, 0.132, 0.0028, white)
  body.done()
  return group
}

const racks = Array.from({ length: 3 }, (_, r) =>
  Array.from({ length: r + 1 }, (_, k) => [(k - r / 2) * 0.112, -0.818 - r * 0.1]),
).flat()
function yard(p: Party, root: T.Group) {
  root.name = 'House party · ' + p.street
  root.position.set(p.x, level(p.x, p.z), p.z)
  root.rotation.y = (-p.yaw * pi) / 180
  const props = parts(root, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.61 }))
  const { box, rail } = props
  box(dark, 0, 0.731, 0, 0.799, 0.064, 2.436, 0.009)
  box(red, 0, 0.767, 0, 0.78, 0.012, 2.416)
  for (const s of [-1, 1]) {
    box(white, 0.368 * s, 0.775, 0, 0.014, 0.004, 2.41)
    box(white, 0, 0.775, 1.17 * s, 0.762, 0.004, 0.016)
    for (const a of [-1, 1]) {
      const u = 0.34 * a,
        d = 0.833 * s
      rail([u, 0.726, d], [u, -0.078, d + s * 0.113], 0.019, steel)
      rail([u, 0.356, d + 0.057 * s], [u, 0.712, d - s * 0.48], 0.012, steel)
    }
    rail([-0.34, 0.093, 0.936 * s], [0.34, 0.093, 0.936 * s], 0.017, steel)
    for (const d of [-4.08, 3.9]) rail([3.69 * s, -0.36, d], [3.69 * s, 3.44, d], 0.045, dark)
    box(0x23232c, s * 3, 0.68, -3.74, 0.612, 1.48, 0.57, 0.024)
    for (const [y, r] of [
      [0.53, 0.241],
      [1.104, 0.139],
    ]) {
      props.add(new T.CylinderGeometry(r, r, 0.042, 32).rotateX(pi / 2).translate(s * 3, y, -3.445), 0x50515a)
      props.add(new T.TorusGeometry(r, 0.015, 8, 30).translate(s * 3, y, -3.414), 0x111115)
      props.add(new T.SphereGeometry(r * 0.52, 20, 10).scale(1, 1, 0.44).translate(s * 3, y, -3.42), 0x24242a)
    }
    box(0x951727, s * 2.87, 0.212, 2.56, 0.835, 0.522, 0.462, 0.037)
    box(white, s * 2.87, 0.507, 2.56, 0.865, 0.106, 0.49, 0.037)
    for (let row = 0; row < 3; row++)
      box(white, 0, 0.776, s * (0.695 + 0.12 * row), 0.185 + 0.105 * row, 0.004, 0.005)
  }
  const logo = printedCard(0.538, 0.31, ['BLOOMINGTON', 'INDIANA'], '#971328', '#f4e8cd')
  logo.rotation.x = -pi / 2
  logo.position.y = 0.776
  root.add(logo)
  const bulbs = parts(
    root,
    new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xffcc82, emissiveIntensity: 1.3 }),
  )
  for (let k = -1; k <= 1; k++) {
    const pt = (t: number): [number, number, number] => [
      k === 0 ? -3.69 + 7.38 * t : k * 3.69,
      3.4 - 0.59 * Math.sin(t * pi),
      k === 0 ? -4.08 : -4.08 + 7.98 * t,
    ]
    for (let j = 0; j < 18; j++) {
      const [x, y, z] = pt(j / 18)
      rail([x, y, z], pt((j + 1) / 18), 0.008, dark)
      rail([x, y, z], [x, y - 0.091, z], 0.016, dark)
      bulbs.add(new T.SphereGeometry(0.044, 10, 8).translate(x, y - 0.119, z), white)
      if (k === 0) {
        const flag = new T.Shape([new T.Vector2(-0.17, 0), new T.Vector2(0, -0.38), new T.Vector2(0.17, 0)])
        props.add(
          new T.ExtrudeGeometry(flag, { depth: 0.008, bevelEnabled: false }).translate(x + 0.2, y - 0.05, z),
          j % 2 ? white : red,
        )
      }
    }
  }
  bulbs.done()
  const furniture = props.done()
  furniture.receiveShadow = furniture.castShadow = true
  const glass = cup()
  const cups = racks.map(([x, z]) => {
    const target = glass.clone()
    target.position.set(x, 0.779, z)
    root.add(target)
    const own = glass.clone()
    own.position.set(-x, 0.779, -z)
    root.add(own)
    return target
  })
  const ball = new T.Mesh(
    new T.SphereGeometry(0.026, 24, 16),
    new T.MeshStandardMaterial({ color: 0xffe7af, emissive: 0xc3913d }),
  )
  ball.name = 'Pong ball'
  ball.visible = false
  root.add(ball)
  return { root, cups, ball, shots: 0, score: 0 }
}

export function beerPong(jump: (...args: number[]) => void, profile: Profile, reset: () => void) {
  const courts = new Map<Party, ReturnType<typeof yard>>()
  const button = document.createElement('button')
  button.id = 'beerPong'
  button.hidden = true
  button.innerHTML = '<strong>Beer pong</strong><span aria-live="polite"></span><i><b></b></i>'
  const board = pongLeaderboard(button, profile, () => {
    clear()
    reset()
  })
  const text = button.querySelector('span')!,
    bar = button.querySelector('b')!
  const hold = () => (matchMedia('(pointer: coarse)').matches ? 'Hold here' : 'Hold C')
  const start = new T.Vector3(),
    end = new T.Vector3(),
    direction = new T.Vector3()
  let atTable = false,
    current: Party | undefined,
    held = 0,
    flight = -1,
    hit = -1,
    message = ''
  const ready = () =>
    !document.body.matches('.scooting, .posing, .on-bus, .on-tour') &&
    !button.hidden &&
    !document.querySelector('dialog[open]') &&
    !!current
  function clear() {
    held = 0
    bar.style.transform = 'scaleX(0)'
  }
  function power() {
    return 1 - Math.abs((((performance.now() - held) / 1080) % 2) - 1)
  }
  function begin() {
    if (!ready() || held || flight >= 0) return
    if (!atTable) {
      jump(...tableView(current!))
      return
    }
    const game = courts.get(current!)!
    if (game.shots === 10 || game.score === 6) {
      game.shots = game.score = 0
      game.cups.forEach((c) => (c.visible = true))
    }
    held = performance.now()
    message = 'Release in gold'
  }
  function release() {
    if (!held || !ready()) {
      clear()
      return
    }
    const game = courts.get(current!)!
    const target = game.cups.find((c) => c.visible)!
    const error = power() - 0.68
    end.copy(target.position)
    end.y += 0.156
    // The whole gold segment (61–75% power) fits inside the rim.
    end.z -= error * 0.65
    hit = game.cups.findIndex(
      (c) => c.visible && Math.hypot(end.z - c.position.z, end.x - c.position.x) < 0.046,
    )
    if (hit >= 0) end.z = game.cups[hit].position.z
    flight = 0
    game.ball.visible = true
    game.ball.position.copy(start)
    message = 'Shot ' + (game.shots + 1) + ' / 10'
    clear()
  }
  button.onpointerdown = (e) => {
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    begin()
  }
  button.onpointerup = release
  button.onpointercancel = button.onlostpointercapture = clear
  window.addEventListener('blur', clear)
  document.addEventListener('keydown', (e) => {
    if (
      !e.repeat &&
      e.code === 'KeyC' &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.defaultPrevented &&
      !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
    )
      begin()
  })
  document.addEventListener('keyup', (e) => {
    if (e.code === 'KeyC') release()
  })
  const local = new T.Vector3()
  function tick(dt: number, camera: T.PerspectiveCamera) {
    const { x, z } = camera.position
    const p = parties.find((p) => Math.hypot(x - p.x, z - p.z) < 5.1 && courts.has(p))
    if (p !== current) {
      if (current) courts.get(current)!.ball.visible = false
      current = p
      clear()
      flight = -1
      message = ''
    }
    button.hidden = !p
    if (!p) return
    const g = courts.get(p)!
    local.copy(camera.position).sub(g.root.position).applyAxisAngle(T.Object3D.DEFAULT_UP, -g.root.rotation.y)
    camera.getWorldDirection(direction).applyAxisAngle(T.Object3D.DEFAULT_UP, -g.root.rotation.y)
    atTable = local.z > 1.4 && local.z < 3.9 && Math.abs(local.x) < 1 && direction.z < -0.61
    if (!atTable && flight < 0) {
      clear()
      text.textContent = 'Step up to the table · C'
      return
    }
    if (flight < 0) start.copy(local).add(new T.Vector3(0.17, -0.28, -0.38))
    if (held) bar.style.transform = 'scaleX(' + power() + ')'
    if (flight >= 0) {
      flight += dt
      const t = flight / 0.82
      g.ball.position.lerpVectors(start, end, t)
      g.ball.position.y += 0.5 * 9.81 * flight * (0.82 - flight)
      if (t >= 1) {
        if (hit < 0) {
          const b = flight - 0.82
          g.ball.position.y = 0.8 + Math.abs(Math.sin(b * 12)) * 0.185
        }
        if (t >= (hit >= 0 ? 1.033 : 1.36)) {
          if (hit >= 0) {
            g.cups[hit].visible = false
            g.score++
          }
          g.ball.visible = false
          g.shots++
          if (g.shots === 10 || g.score === 6) {
            recordScore('pong', g.score)
            board.finish(g.score, g.shots)
          }
          message =
            g.score === 6
              ? 'Cleared! · Play again'
              : g.shots === 10
                ? 'Play again'
                : (hit >= 0 ? 'In!' : 'Miss') + ' · ' + hold()
          flight = -1
        }
      }
    }
    text.textContent = (message || hold() + ' · Release in gold') + ' · ' + g.score + '/6 cups' +
      (flight < 0 ? ' · ' + g.shots + '/10' : '')
  }
  return {
    tick,
    build: (p: Party, root: T.Group) => {
      courts.set(p, yard(p, root))
    },
  }
}
