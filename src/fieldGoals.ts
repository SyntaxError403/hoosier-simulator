import * as T from 'three/webgpu'
import { field, clamp, sunPosition } from './site'
import { Kick, challenge, goal, kickPower, startZ, turf, yard } from './kickingPhysics'
import { gameBall } from './kickingBall'
import './kicking.css'
import { recordScore } from './journalScore'

const [X, Z, Y] = field
type Phase = 'idle' | 'ready' | 'charging' | 'flight' | 'result'
type Input = string | number

export function createFieldGoals(group: T.Group) {
  const scene = new T.Group()
  scene.name = 'Memorial Stadium · Field goals'
  scene.position.set(X, Y, Z)
  scene.visible = false
  const { cover, shadow } = gameBall()
  scene.add(cover, shadow)
  group.add(scene)

  const panel = document.createElement('div')
  panel.id = 'kicks'
  panel.hidden = true
  panel.innerHTML = `
    <div id="kick-strip">
      <div id="kick-board">
        <div id="kick-title">Field goals<span>Memorial Stadium</span></div>
        <div id="kick-range"></div>
        <div><strong id="kick-points"></strong><div id="kick-spots"></div></div>
        <div id="kick-weather"><span>Wind</span><strong id="kick-wind"></strong></div>
      </div>
      <div id="kick-actions">
        <button id="kick-pause" title="Pause or resume (P)">Pause</button>
        <button id="kick-exit" title="Back to the sideline (Esc)">Sideline</button>
      </div>
    </div>
    <div id="kick-mark" aria-hidden="true"></div>
    <div id="kick-note" role="status" hidden></div>
    <div id="kick-controls">
      <div id="kick-meter">
        <div><span id="kick-guide"></span><span id="kick-power"></span></div>
        <div id="kick-track"><i></i><em></em></div>
      </div>
      <div id="kick-input">
        <div id="kick-aim">
          <button id="kick-left" aria-label="Aim left">←</button>
          <span>Aim</span>
          <button id="kick-right" aria-label="Aim right">→</button>
        </div>
        <button id="kick-restart" hidden>Restart · R</button>
        <button id="kick-button"></button>
      </div>
    </div>`
  document.body.append(panel)
  const ui = (id: string) => panel.querySelector<HTMLElement>('#kick-' + id)!
  const button = ui('button') as HTMLButtonElement,
    mark = ui('mark'),
    note = ui('note'),
    aimBox = ui('aim'),
    guide = ui('guide'),
    powerLabel = ui('power'),
    meter = ui('meter'),
    track = ui('track')
  const mot = document.getElementById('motion') as HTMLInputElement
  const target = new T.Vector3()
  let phase: Phase = 'idle',
    paused = false,
    round = 0
  let endView: T.Vector3 | undefined
  let spot = challenge[0],
    aim = 0,
    power = 0,
    started = 0,
    shot = new Kick(spot, aim, 0)
  let trigger: Input | undefined,
    steering: Input | undefined,
    turn = 0,
    holdTime = 0
  const outcomes: string[] = []
  const made = () => outcomes.filter((r) => r === 'Good').length
  const stopped = () => {
    trigger = steering = undefined
    turn = 0
  }
  function score() {
    ui('points').textContent = made() * 3 + ' pts'
    ui('range').textContent = spot.yards + ' yd'
    ui('spots').innerHTML = challenge
      .map(
        (_, i) =>
          '<i class="' +
          (outcomes[i] ? (outcomes[i] === 'Good' ? 'good' : 'miss') : round === i ? 'current' : '') +
          '"></i>',
      )
      .join('')
    ui('spots').setAttribute('aria-label', 'Kick ' + (round + 1) + ' of ' + challenge.length)
    ui('wind').textContent =
      spot.wind === 0
        ? 'Calm'
        : (spot.wind < 0 ? '← ' : '') + Math.abs(spot.wind) + ' mph' + (spot.wind > 0 ? ' →' : '')
  }
  function display() {
    const ready = phase === 'ready' || phase === 'charging'
    const final = outcomes.length === challenge.length
    const result = phase === 'result'
    aimBox.hidden = meter.hidden = !ready || paused
    button.hidden = phase === 'flight' && !paused
    ui('restart').hidden = !paused
    ui('pause').hidden = paused
    button.classList.remove('green')
    if (paused) button.textContent = 'Resume · P'
    else if (result) button.textContent = final ? 'Play again' : 'Next kick'
    else button.textContent = phase === 'charging' ? 'Release to kick' : 'Hold to kick'
    guide.textContent =
      phase === 'charging'
        ? 'Release in green'
        : matchMedia('(pointer:coarse)').matches
          ? 'Aim, then hold to kick'
          : 'Aim ← → · Hold Space'
    note.hidden = !paused && !result
    note.textContent = paused
      ? 'Paused'
      : result
        ? (shot.result === 'Good' ? 'It’s good!  +3' : shot.result) +
          (final ? '  ·  ' + made() + ' of 5  ·  ' + made() * 3 + ' pts' : '')
        : ''
    note.classList.toggle('made', !paused && shot.result === 'Good')
    mark.classList.toggle('tracking', !ready)
    score()
  }
  function setup() {
    stopped()
    paused = false
    phase = 'ready'
    spot = challenge[round]
    scene.rotation.y = spot.south ? Math.PI : 0
    aim = spot.hash
    power = 0
    endView = undefined
    shot = new Kick(spot, aim, 0)
    track.style.setProperty('--green', spot.green * 100 + '%')
    display()
  }
  function start() {
    panel.hidden = false
    document.body.classList.add('kicking')
    scene.visible = true
    round = outcomes.length = 0
    setup()
  }
  function close() {
    stopped()
    paused = false
    phase = 'idle'
    scene.visible = false
    panel.hidden = true
    document.body.classList.remove('kicking')
  }
  function pause() {
    if (phase === 'idle' || paused) return
    stopped()
    if (phase === 'charging') {
      phase = 'ready'
      power = 0
    }
    paused = true
    display()
  }
  function toggle() {
    if (!paused) return pause()
    paused = false
    display()
  }
  function press(input: Input) {
    if (paused) return toggle()
    if (phase === 'result') {
      if (++round === challenge.length) return start()
      setup()
    } else if (phase === 'ready') {
      phase = 'charging'
      trigger = input
      started = performance.now()
      display()
    }
  }
  const charge = () => kickPower((performance.now() - started) * 0.001)
  function release(input: Input, cancel = false) {
    if (steering === input) {
      steering = undefined
      turn = 0
    }
    if (phase !== 'charging' || trigger !== input) return
    if (document.hidden || cancel) {
      trigger = undefined
      power = 0
      phase = 'ready'
    } else {
      power = charge()
      shot = new Kick(spot, aim, power)
      phase = 'flight'
      stopped()
    }
    display()
  }
  function steer(input: Input, dir: number) {
    if (paused || (phase !== 'ready' && phase !== 'charging')) return
    steering = input
    turn = dir
    holdTime = 0
    aim = clamp(aim + dir * 0.25, -9, 9)
  }
  function keydown(e: KeyboardEvent) {
    if (phase === 'idle') return
    if (
      e.code === 'Enter' &&
      e.target instanceof HTMLButtonElement &&
      e.target !== button &&
      e.target.getClientRects().length
    )
      return
    if (
      !['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'Space', 'Enter', 'KeyP', 'Escape', 'KeyR'].includes(e.code)
    )
      return
    e.preventDefault()
    if (e.repeat) return
    if (e.code === 'Escape') close()
    else if (e.code === 'KeyP') toggle()
    else if (e.code === 'KeyR') start()
    else if (e.code === 'Space' || e.code === 'Enter') press(e.code)
    else steer(e.code, e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 1)
  }
  ui('restart').onclick = start
  ui('exit').onclick = close
  ui('pause').onclick = toggle
  for (const [index, b] of [ui('left'), button, ui('right')].entries()) {
    b.onpointerdown = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      if (b === button) press(e.pointerId)
      else steer(e.pointerId, index - 1)
    }
    b.onpointerup = (e) => release(e.pointerId)
    b.onpointercancel = b.onlostpointercapture = (e) => release(e.pointerId, true)
    b.oncontextmenu = (e) => e.preventDefault()
    if (b !== button)
      b.onclick = (e) => {
        if (!e.detail) {
          steer('tap', index - 1)
          release('tap')
        }
      }
  }
  document.addEventListener('keyup', (e) => release(e.code))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  window.addEventListener('blur', pause)

  function frame(camera: T.PerspectiveCamera) {
    const prepared = phase === 'ready' || phase === 'charging'
    const d = spot.yards * yard,
      from = startZ(spot),
      side = spot.south ? -1 : 1
    cover.visible = shot.visible
    cover.position.set(shot.x, shot.y, shot.z)
    cover.rotation.set(shot.spin, -(prepared ? Math.atan2(aim - spot.hash, d) : shot.yaw), 0, 'YXZ')
    shadow.visible = cover.visible && shot.y < 7
    shadow.material.opacity = 0.8 / (1 + shot.y)
    shadow.scale.setScalar(0.39 + shot.y * 0.15)
    const h = (side * (shot.y - turf)) / sunPosition[1]
    shadow.position.set(shot.x - h * sunPosition[0], turf + 0.021, shot.z - h * sunPosition[2])

    // Rise gently behind the ball, keeping the posts in the shot. Leave the
    // player at the kicking spot when reduced motion is requested.
    const px = endView?.x ?? shot.x,
      py = endView?.y ?? shot.y,
      pz = endView?.z ?? shot.z
    const progress = clamp((from - pz) / d, 0, 1)
    const follow = mot.checked ? 0 : Math.min(0.7, 1 - 11 / d) * progress * progress * (2 - progress)
    const setback = 2.48
    const eye = clamp((0.77 * innerHeight) / 760, 0.43, 0.77)
    const x = spot.hash * (1 - follow) + px * follow + (setback * spot.hash) / d
    const y = eye + follow * Math.max(0, py - 0.16) * 0.52
    const z = from + setback - follow * d
    camera.position.set(X + x * side, Y + y, Z + z * side)
    const q = clamp(shot.age / 0.38, 0, 1)
    const scale = (z - goal.z) / Math.max(z - pz, 2)
    // Blend the bearings to the ball and the posts so the crossbar and
    // a high kick are both on screen at the decisive moment.
    const looking = aim * 0.18 * (1 - q) + (x + (px - x) * scale) * q * 0.56
    const rise = Math.max(0, py - y) * q * scale * 0.43
    camera.lookAt(X + looking * side, Y + y + rise, Z + goal.z * side)
    camera.updateMatrixWorld()
    target.set(prepared ? aim : shot.x, prepared ? 7.55 : shot.y, prepared ? goal.z : shot.z)
    target.x = X + target.x * side
    target.y += Y
    target.z = Z + target.z * side
    target.project(camera)
    mark.hidden = paused || !cover.visible || phase === 'result' || (!prepared && shot.age < 0.37)
    mark.style.left = clamp(50 + target.x * 50, 4, 96) + '%'
    mark.style.top = clamp(50 - target.y * 50, 4, 96) + '%'
  }
  function update(dt: number, camera: T.PerspectiveCamera) {
    if (phase === 'idle') return
    if (!paused) {
      if (turn && (holdTime += dt) > 0.16) aim = clamp(aim + turn * dt * 6, -9, 9)
      if (phase === 'charging') power = charge()
      if (phase === 'flight' || phase === 'result') {
        shot.update(dt)
        if (phase === 'flight' && shot.result) {
          endView = new T.Vector3(shot.x, shot.y, shot.z)
          outcomes.push(shot.result)
          if (outcomes.length === challenge.length) recordScore('field', made())
          phase = 'result'
          display()
        }
      }
      if (!meter.hidden) {
        button.classList.toggle('green', power >= spot.green)
        track.style.setProperty('--power', power * 100 + '%')
        const pct = Math.round(power * 100) + '%'
        if (powerLabel.textContent !== pct) powerLabel.textContent = pct
      }
    }
    frame(camera)
  }
  function snapshot() {
    return {
      phase: paused ? 'paused' : phase,
      yards: spot.yards,
      aim,
      power,
      green: spot.green,
      made: made(),
      attempts: outcomes.length,
      points: made() * 3,
      result: shot.result,
      position: cover.position.toArray(),
    }
  }
  return {
    get active() {
      return phase !== 'idle'
    },
    start,
    close,
    update,
    keydown,
    pause,
    snapshot,
  }
}
