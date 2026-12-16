import * as T from 'three/webgpu'
import { field, clamp } from './site'
import { gameAt, whistle, type GameFrame } from './footballPlays'
import { footballPlayers } from './gridironPlayers'
import { gameBall } from './kickingBall'
import type { PlazaAudio } from './audio'
import './sideline.css'

const [X, Z, Y] = field
const down = ['', '1st', '2nd', '3rd', '4th']
const clock = (s: number) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
const situation = (g: GameFrame) =>
  g.clock === 0 ? 'Final' : down[g.down] + ' & ' + (g.distance + g.at === 100 ? 'Goal' : g.distance)

function videoBoards(parent: T.Group) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 280
  const ctx = canvas.getContext('2d')!
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const material = new T.MeshBasicMaterial({ map, toneMapped: false })
  // Replace only the upper portion of each existing screen during a game.
  for (const [s, w, h, y, z] of [
    [-1, 20.7264, 6.096, 32.57, -101.17],
    [1, 27.7368, 12.8016, 29.94, 99.22],
  ]) {
    const screen = new T.Mesh(new T.PlaneGeometry(w, h * 0.74), material)
    screen.position.set(0, y + h * 0.113, z - s * 0.687)
    screen.rotation.y = s > 0 ? Math.PI : 0
    parent.add(screen)
  }
  let last = ''
  return (g: GameFrame) => {
    const key = [g.quarter, g.clock, g.points, g.play, g.down].join('/')
    if (last === key) return
    last = key
    ctx.fillStyle = '#101721'
    ctx.fillRect(0, 0, 1024, 280)
    ctx.fillStyle = '#981128'
    ctx.fillRect(0, 0, 338, 216)
    ctx.fillStyle = '#1a3561'
    ctx.fillRect(686, 0, 338, 216)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fffcea'
    for (let i = 0; i < 2; i++) {
      const x = i ? 855 : 169
      ctx.font = 'bold 44px Arial'
      ctx.fillText(i ? 'STATE' : 'INDIANA', x, 60)
      ctx.font = '900 146px Arial'
      ctx.fillText(String(g.points[i]), x, 191)
      if (g.home === (i === 0)) {
        ctx.fillStyle = '#ffcf57'
        ctx.fillRect(x - 169, 207, 338, 9)
        ctx.fillStyle = '#fffcea'
      }
    }
    ctx.font = 'bold 90px monospace'
    ctx.fillText(clock(g.clock), 512, 153)
    ctx.font = 'bold 43px Arial'
    ctx.fillStyle = '#ffcc69'
    ctx.fillText('Q' + g.quarter, 512, 56)
    ctx.font = 'bold 46px Arial'
    ctx.fillText(situation(g).toUpperCase() + '    •    ' + g.play.toUpperCase(), 512, 269, 980)
    map.needsUpdate = true
  }
}

function chains(parent: T.Group) {
  const orange = new T.MeshStandardMaterial({ color: 0xff5d06, emissive: 0x602100 })
  const black = new T.MeshStandardMaterial({ color: 0x14151a })
  function marker(isDown: boolean) {
    const root = new T.Group()
    root.position.x = 25.13
    parent.add(root)
    const staff = new T.Mesh(new T.CylinderGeometry(0.038, 0.046, 2.14, 10), orange)
    staff.position.y = 1.07
    root.add(staff)
    const cap = new T.Mesh(
      isDown
        ? new T.BoxGeometry(0.11, 0.61, 0.52)
        : new T.CylinderGeometry(0.287, 0.287, 0.097, 30).rotateZ(Math.PI / 2),
      isDown ? black : orange,
    )
    cap.position.y = 2.12
    root.add(cap)
    if (!isDown) {
      const eye = new T.Mesh(new T.CylinderGeometry(0.162, 0.162, 0.113, 20).rotateZ(Math.PI / 2), black)
      eye.position.y = 2.12
      root.add(eye)
    }
    return root
  }
  const box = marker(true),
    stick = marker(false)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!,
    map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const number = new T.Mesh(new T.PlaneGeometry(0.51, 0.59), new T.MeshBasicMaterial({ map }))
  number.rotation.y = -Math.PI / 2
  number.position.set(-0.063, 2.12, 0)
  box.add(number)
  let current = 0
  return (g: GameFrame) => {
    box.position.z = g.los
    stick.visible = g.distance + g.at !== 100
    stick.position.z = g.stickZ
    if (g.down === current) return
    current = g.down
    ctx.fillStyle = '#14151a'
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = '#ff8027'
    ctx.textAlign = 'center'
    ctx.font = 'bold 117px Arial'
    ctx.fillText(String(current), 64, 107)
    map.needsUpdate = true
  }
}

function scoreStrip(toggle: () => void) {
  const ui = document.createElement('div')
  ui.id = 'sideline'
  ui.hidden = true
  ui.innerHTML = `<div class="game-score" role="group" aria-label="Simulated football game">
    <span class="home-team">IND <b></b></span>
    <span class="away-team">STATE <b></b></span>
    <span class="game-clock"></span><span class="game-down"></span>
    </div><div class="game-info"><span class="game-play"></span>
    <button id="trackPlay" type="button" aria-label="Follow the play"></button></div>`
  document.body.append(ui)
  const follow = ui.querySelector('button')!
  follow.onclick = toggle
  const points = ui.querySelectorAll('b')
  const time = ui.querySelector('.game-clock')!,
    yards = ui.querySelector('.game-down')!,
    status = ui.querySelector('.game-play')!
  const write = (node: Element, s: string) => {
    if (node.textContent !== s) node.textContent = s
  }
  return {
    ui,
    render(g: GameFrame, tracking: boolean) {
      ui.hidden = false
      const team = g.home ? 'home' : 'away'
      if (ui.dataset.team !== team) ui.dataset.team = team
      for (let i = 0; i < 2; i++) write(points[i], String(g.points[i]))
      write(time, 'Q' + g.quarter + '   ' + clock(g.clock))
      write(yards, situation(g))
      write(status, g.play)
      write(follow, tracking ? 'Free look' : 'Follow play')
      follow.setAttribute('aria-pressed', String(tracking))
    },
  }
}

export function createLiveFootball(parent: T.Group, audio: PlazaAudio) {
  const root = new T.Group()
  root.name = 'Memorial Stadium · Live game'
  root.position.set(X, Y + 0.016, Z)
  root.visible = false
  parent.add(root)
  const players = footballPlayers(root)
  const boards = videoBoards(root),
    markers = chains(root)
  const { cover, shadow } = gameBall()
  cover.name = 'Game ball'
  const axis = new T.Vector3(0, 1, 0),
    direction = new T.Vector3()
  cover.scale.setScalar(1.1)
  root.add(cover, shadow)
  let following = true,
    previous: GameFrame | undefined,
    zoom = 1
  const strip = scoreStrip(() => {
    following = !following
  })
  let watching = false
  function setZoom(camera: T.PerspectiveCamera, value: number) {
    if (camera.zoom !== value) {
      camera.zoom = value
      camera.updateProjectionMatrix()
    }
    zoom = value
  }
  function leave(camera: T.PerspectiveCamera) {
    if (!watching) return
    root.visible = watching = false
    strip.ui.hidden = true
    previous = undefined
    setZoom(camera, 1)
  }
  return {
    leave,
    reset() {
      following = true
    },
    freeLook() {
      if (watching) following = false
    },
    snapshot() {
      if (!watching || !previous) return null
      const { players, ball, index, t, quarter, clock, points, play, down } = previous
      return {
        following,
        index,
        t,
        ball,
        quarter,
        clock,
        points,
        play,
        down,
        players: players.map(({ x, z }) => [x, z]),
      }
    },
    update(
      camera: T.PerspectiveCamera,
      dt: number,
      active: boolean,
      still: boolean,
      heading: number,
      pitch: number,
    ) {
      if (!active) {
        leave(camera)
        return
      }
      // Rejoin the shared simulation after kicking, tab suspension or travel.
      const frame = gameAt(Date.now() / 1000)
      const orientOnce = !watching && still && following
      if (orientOnce) following = false
      watching = root.visible = true
      players(frame, dt)
      markers(frame)
      boards(frame)
      strip.render(frame, following)
      const { ball, focus } = frame
      cover.visible = shadow.visible = ball.visible
      cover.position.set(ball.x, ball.y, ball.z)
      if (ball.air && previous?.index === frame.index && frame.t > previous.t) {
        const old = previous.ball
        direction.set(ball.x - old.x, ball.y - old.y, ball.z - old.z).normalize()
        cover.quaternion.setFromUnitVectors(axis, direction)
        cover.rotateY(frame.t * 42)
      } else {
        cover.rotation.set(0.95, Math.atan2(ball.x, ball.z - frame.los), 0, 'YXZ')
      }
      shadow.position.set(ball.x, 0.038, ball.z)
      shadow.scale.setScalar(0.34 + ball.y * 0.09)
      shadow.material.opacity = 0.71 / (1 + ball.y)
      if (
        previous &&
        previous.index === frame.index &&
        previous.t < whistle &&
        frame.t >= whistle &&
        frame.t - whistle < 0.3
      )
        audio.whistle(frame.td)
      // Only rotate the spectator's head. Never move their feet to track a play.
      const dx = X + focus.x * 0.87 - camera.position.x,
        dz = Z + focus.z - camera.position.z
      const range = Math.hypot(dx, dz)
      const alpha = previous ? 1 - Math.exp(-dt * 6.7) : 1
      const desired = following ? clamp(range / 19.5, 1, camera.aspect < 1 ? 1.46 : 2.23) : 1
      const next = still ? desired : zoom + (desired - zoom) * alpha
      setZoom(camera, Math.abs(next - desired) < 0.001 ? desired : next)
      previous = frame
      if (!following && !orientOnce) return
      const angle = Math.atan2(dx, -dz) - heading
      const tilt = Math.atan2(focus.y - 1.65, range)
      const k = still ? 1 : alpha
      return {
        heading: heading + k * Math.atan2(Math.sin(angle), Math.cos(angle)),
        pitch: pitch + k * (tilt - pitch),
      }
    },
  }
}
