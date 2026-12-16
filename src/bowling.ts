import * as T from 'three/webgpu'
import { paint } from './campusFurniture'
import { TenPin, rack } from './tenPin'
import { recordScore } from './journalScore'
import './campusRooms.css'

function acoustics() {
  let ctx: AudioContext | undefined
  const soundOn = () => document.querySelector('#audio')?.getAttribute('aria-pressed') === 'true'
  function clack(loudness: number, frequency: number) {
    if (!ctx || !soundOn()) return
    const node = ctx.createOscillator(),
      gain = ctx.createGain(),
      now = ctx.currentTime
    node.connect(gain).connect(ctx.destination)
    node.frequency.setValueAtTime(frequency, now)
    node.frequency.exponentialRampToValueAtTime(frequency * 0.47, now + 0.049)
    gain.gain.setValueAtTime(loudness, now)
    gain.gain.exponentialRampToValueAtTime(0.00012, now + 0.085)
    node.start()
    node.stop(now + 0.09)
  }
  return {
    start() {
      if (!soundOn() || !window.AudioContext) return
      ctx ??= new AudioContext()
      void ctx.resume().catch(() => {})
      clack(0.24, 116)
    },
    hit(n: number) {
      clack(0.081, 357 + n * 48)
      clack(0.054, 1620 - n * 42)
    },
    leave() {
      if (ctx) void ctx.close().catch(() => {})
      ctx = undefined
    },
  }
}

export function bowling(
  scene: T.Scene,
  pins: T.Group[],
  line: number,
  screen: (totals: (number | undefined)[], frame: number, result: string) => void,
) {
  const shine = paint(128, 128, (c, w, h) => {
    c.fillStyle = '#95264f'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 48; i++) {
      c.strokeStyle = i % 2 ? '#c37b9b77' : '#490a3c55'
      c.beginPath()
      c.moveTo(i * 3, 0)
      c.bezierCurveTo(i * 3 + 63, 25, i * 3 - 60, 59, i * 3, 128)
      c.stroke()
    }
  })
  const ball = new T.Mesh(
    new T.SphereGeometry(0.108, 36, 24),
    new T.MeshStandardMaterial({ map: shine, roughness: 0.23 }),
  )
  const shade = new T.Mesh(
    new T.CircleGeometry(0.12, 18),
    new T.MeshBasicMaterial({ color: 0x17071e, transparent: true, opacity: 0.52 }),
  )
  shade.rotation.x = -Math.PI / 2
  scene.add(ball, shade)
  const audio = acoustics()
  const ui = document.createElement('button')
  ui.id = 'bowling'
  ui.setAttribute('aria-label', 'Bowl on lane 6. Hold to aim. Release to roll.')
  ui.hidden = true
  ui.innerHTML =
    '<span class="pin-deck"></span><span class="bowling-guide"><strong></strong><span class="bowling-aim"><i></i></span><span class="bowling-status" aria-live="polite"></span></span>'
  document.body.append(ui)
  const total = ui.querySelector('strong')!,
    status = ui.querySelector('.bowling-status')!,
    slider = ui.querySelector<HTMLElement>('i')!,
    layout = ui.querySelector('.pin-deck')!
  const dots = rack().map((pin) => {
    const dot = document.createElement('i')
    dot.style.left = 50 + pin.x * 80 + '%'
    dot.style.bottom = 5 + (pin.z - 18.288) * 96 + '%'
    layout.append(dot)
    return dot
  })
  const dir = new T.Vector3()
  let game = new TenPin(),
    active = false,
    held = -1,
    eligible = false,
    painted = false
  const allowed = () =>
    active && eligible && !document.querySelector('dialog[open], #groupPanel:not([hidden])')
  function title() {
    const { points, frame, totals, over } = game.card
    total.textContent =
      'Lane 6   ·   ' + (over ? 'Final' : 'Frame ' + frame + ' / 10') + '   ·   ' + points + ' pts'
    const hint = matchMedia('(pointer: coarse)').matches ? 'Hold to aim' : 'Hold Space to aim'
    status.textContent = (game.result ? game.result + '   ·   ' : '') + (over ? 'Hold to replay' : hint)
    screen(totals, frame, game.result)
  }
  function cancel() {
    if (held < 0) return
    held = -1
    ui.classList.remove('aiming')
    slider.style.left = '50%'
    title()
  }
  function start() {
    if (!allowed() || game.rolling || held >= 0) return
    if (game.card.over) {
      painted = false
      game = new TenPin()
      title()
    }
    held = performance.now()
    status.textContent = 'Release to roll'
    ui.classList.add('aiming')
  }
  function aim() {
    const time = (performance.now() - held) / 1000
    return -0.66 * Math.cos(time * 2.81)
  }
  function roll() {
    if (held < 0) return
    if (!allowed()) return cancel()
    game.roll(aim())
    held = -1
    ui.classList.remove('aiming')
    slider.style.left = '50%'
    status.textContent = 'Ball in play'
    audio.start()
  }
  ui.onpointerdown = (e) => {
    if (e.button !== 0) return
    ui.setPointerCapture(e.pointerId)
    e.preventDefault()
    start()
  }
  ui.onpointerup = roll
  ui.onpointercancel = cancel
  ui.onlostpointercapture = cancel
  function keydown(e: KeyboardEvent) {
    if (e.code !== 'Space' && held >= 0) cancel()
    if (e.code !== 'Space' || e.metaKey || e.altKey || e.ctrlKey || !allowed()) return
    e.preventDefault()
    if (!e.repeat) start()
  }
  function keyup(e: KeyboardEvent) {
    if (e.code === 'Space') roll()
  }
  function update(dt: number, camera: T.PerspectiveCamera) {
    if (!active) {
      active = true
      document.addEventListener('keydown', keydown)
      document.addEventListener('keyup', keyup)
      window.addEventListener('blur', cancel)
      document.addEventListener('visibilitychange', cancel)
      document.addEventListener('focusin', cancel)
      title()
    }
    camera.getWorldDirection(dir)
    eligible = Math.abs(camera.position.x) < 0.79 && camera.position.z < 2.29 && dir.z < -0.61
    ui.hidden = !eligible
    if (held >= 0) {
      if (!allowed()) cancel()
      else slider.style.left = 50 + aim() * 70 + '%'
    }
    const fallen = game.rolling ? game.pins.filter((p) => p.down).length : 0
    const result = game.update(dt)
    if (result !== undefined) {
      title()
      if (game.card.over) recordScore('bowling', game.card.points)
    } else if (game.rolling) {
      const count = game.pins.filter((p) => p.down).length
      if (count > fallen) audio.hit(count)
    }
    const b = game.ball
    ball.visible = game.rolling && b.z < 19.71
    shade.visible = ball.visible && !game.gutter
    if (ball.visible) {
      ball.position.set(b.x, game.gutter ? 0.023 : 0.108, line - b.z)
      ball.rotation.x = -b.z / 0.108
      shade.position.set(b.x, 0.006, line - b.z)
    }
    if (!game.rolling && result === undefined && painted) return
    const spots = game.pins
    painted = !game.rolling
    for (let i = 0; i < pins.length; i++) {
      const pin = pins[i],
        p = spots[i]
      pin.visible = !!p && !p.cleared
      if (!pin.visible) continue
      const angle = (Math.min(1, p.down * 5.8) * Math.PI) / 2
      pin.rotation.set(angle, p.heading, 0, 'YXZ')
      pin.position.set(p.x, 0.054 * Math.sin(angle), line - p.z)
    }
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i]
      const p = spots[i]
      dot.hidden = !p || !!p.down
      if (!game.rolling) {
        if (p) {
          dot.style.left = 50 + p.x * 80 + '%'
          dot.style.bottom = 5 + (p.z - 18.288) * 96 + '%'
        }
      }
    }
  }
  function leave() {
    document.removeEventListener('keydown', keydown)
    document.removeEventListener('keyup', keyup)
    window.removeEventListener('blur', cancel)
    document.removeEventListener('visibilitychange', cancel)
    document.removeEventListener('focusin', cancel)
    ui.hidden = true
    active = eligible = false
    audio.leave()
    cancel()
    // Resume the same scorecard when the player comes back from a walk.
  }
  return { update, leave }
}
