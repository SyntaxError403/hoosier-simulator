import type { PerspectiveCamera } from 'three/webgpu'
import { Sprint, lap, laps, route } from './sprint'
import { trackView, trackY } from './trackSite'
import './sprint.css'

const bestKey = 'bloomington.armstrong.sprint.v1'
function clock(seconds: number) {
  const cs = Math.floor(100 * Math.max(seconds, 0))
  return (
    Math.floor(cs / 6000) +
    ':' +
    String(Math.floor(cs / 100) % 60).padStart(2, '0') +
    '.' +
    String(cs % 100).padStart(2, '0')
  )
}
function ordinal(n: number) {
  return n + (n > 10 && n < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th')
}

export function sprintUI(keys: Set<string>) {
  const panel = document.createElement('div')
  panel.id = 'sprint'
  panel.hidden = true
  panel.innerHTML = `
    <div class="race-strip">
      <div class="race-title">Little 500 <span>Armstrong · No. 8</span></div>
      <div><small>Position</small><strong id="racePlace"></strong> / 33</div>
      <div><small>Lap</small><strong id="raceLap"></strong> / ${laps}</div>
      <div><small>Time</small><strong id="raceTime"></strong></div>
      <div class="race-progress"><i></i></div>
    </div>
    <div class="race-actions"><button id="racePause" title="Pause (P)">Pause</button><button id="raceExit" title="Leave race (Esc)">Exit</button></div>
    <div id="racePrompt" role="status"></div>
    <div class="race-dash">
      <div><strong id="raceSpeed"></strong> km/h <span id="raceFlag"></span><span id="raceLeft"></span></div>
      <div class="race-stamina"><i></i></div>
      <div class="race-keys">W pedal &nbsp; A D steer &nbsp; Shift sprint &nbsp; S brake</div>
    </div>
    <div class="race-touch">
      <div><button data-drive="KeyA" aria-label="Steer left">←</button><button data-drive="KeyD" aria-label="Steer right">→</button></div>
      <div><button data-drive="KeyS">Brake</button><button data-drive="KeyW">Pedal</button><button data-drive="ShiftLeft">Sprint</button></div>
    </div>
    <div class="race-result" hidden>
      <small>Bill Armstrong Stadium · Little 500</small>
      <h2></h2><p></p>
      <button id="raceResume">Resume</button><button id="raceRetry">Race again · R</button><button id="raceWalk">Back to stadium</button>
    </div>`
  document.body.append(panel)
  const el = (selector: string) => panel.querySelector<HTMLElement>(selector)!
  const result = el('.race-result')
  const set = (selector: string, text: string) => {
    const target = el(selector)
    if (target.textContent !== text) target.textContent = text
  }
  let game: Sprint | undefined,
    paused = false,
    best = Infinity
  try {
    best = Number(localStorage.getItem(bestKey)) || Infinity
  } catch {
    /* Session only */
  }
  const touch = new Map<number, string>()
  for (const button of panel.querySelectorAll<HTMLButtonElement>('[data-drive]')) {
    button.onpointerdown = (e) => {
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      touch.set(e.pointerId, button.dataset.drive!)
    }
    button.onlostpointercapture = (e) => touch.delete(e.pointerId)
    button.oncontextmenu = (e) => e.preventDefault()
  }
  function start() {
    keys.clear()
    touch.clear()
    game = new Sprint()
    paused = false
    result.hidden = true
    el('#racePause').hidden = false
    document.body.classList.add('racing')
    panel.hidden = false
    paint(game)
  }
  function close() {
    paused = false
    game = undefined
    keys.clear()
    touch.clear()
    panel.hidden = true
    document.body.classList.remove('racing')
  }
  function show(ride: Sprint) {
    keys.clear()
    touch.clear()
    el('#racePause').hidden = true
    el('#raceResume').hidden = ride.finished
    result.hidden = false
    set('#racePrompt', '')
    set('.race-result h2', ride.finished ? ordinal(ride.place) + ' place' : 'Race paused')
    if (!ride.finished) {
      set('.race-result p', 'Follow a wheel to draft. Move inside on the turns to save distance.')
      return
    }
    const record = ride.rider.finish < best
    if (record) {
      best = ride.rider.finish
      try {
        localStorage.setItem(bestKey, String(best))
      } catch {
        /* Session only */
      }
    }
    set(
      '.race-result p',
      clock(ride.rider.finish) + (record ? '  ·  Personal best' : '  ·  Best ' + clock(best)),
    )
  }
  function pause() {
    if (!game || paused || game.finished) return
    paused = true
    show(game)
  }
  function resume() {
    paused = false
    result.hidden = true
    el('#racePause').hidden = false
  }
  el('#racePause').onclick = pause
  el('#raceResume').onclick = resume
  el('#raceRetry').onclick = start
  el('#raceExit').onclick = el('#raceWalk').onclick = close
  function keydown(e: KeyboardEvent) {
    if (!game) return
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    if (e.code === 'Escape') close()
    else if (e.code === 'KeyR') start()
    else if (e.code === 'KeyP' && !game.finished) paused ? resume() : pause()
    else if (!paused && !game.finished) keys.add(e.code)
  }
  function paint(ride: Sprint) {
    set('#racePlace', ordinal(ride.place))
    set('#raceLap', String(ride.lapNumber))
    set('#raceTime', clock(ride.finished ? ride.rider.finish : ride.time))
    set('#raceSpeed', String(Math.round(ride.rider.speed * 3.6)))
    set('#raceLeft', ride.remaining + ' m')
    set(
      '#raceFlag',
      ride.blocked
        ? 'Steer to pass'
        : ride.boosting
          ? 'Sprint'
          : ride.drafting
            ? 'Drafting'
            : ride.energy < 0.02
              ? 'Recover'
              : 'Energy',
    )
    el('.race-stamina i').style.transform = 'scaleX(' + ride.energy + ')'
    el('.race-progress i').style.transform = 'scaleX(' + Math.max(0, 1 - ride.remaining / (laps * lap)) + ')'
    set(
      '#racePrompt',
      ride.time < -0.001
        ? String(Math.ceil(-ride.time))
        : ride.time < 0.9
          ? 'Go!'
          : ride.rider.speed < 0.1
            ? 'Hold W or Pedal'
            : '',
    )
  }

  function update(dt: number, camera: PerspectiveCamera) {
    if (!game) return
    if (!paused && !game.finished) {
      const down = (...codes: string[]) =>
        codes.some((k) => keys.has(k) || Array.from(touch.values()).includes(k))
      game.update(dt, {
        pedal: down('KeyW', 'ArrowUp'),
        sprint: down('Space', 'ShiftLeft', 'ShiftRight'),
        brake: down('KeyS', 'ArrowDown'),
        steer: Number(down('KeyD', 'ArrowRight')) - Number(down('KeyA', 'ArrowLeft')),
      })
      paint(game)
      if (game.finished) show(game)
    }
    // Track the tangent independently of the handlebar angle to avoid a
    // camera whip on lane changes. Look a little way into each bend.
    const { station, width } = game.rider
    const point = route(station, width)
    const [x, z] = trackView(point.x, point.z, 0, 0)
    const [eyeX, eyeZ] = trackView(
      point.x - 4.6 * Math.sin(point.yaw),
      point.z - 4.6 * Math.cos(point.yaw),
      0,
      0,
    )
    const ahead = route(station + 5, width)
    const [ax, az] = trackView(ahead.x, ahead.z, 0, 0)
    camera.position.set(eyeX, trackY + 2.57, eyeZ)
    camera.lookAt(ax, trackY + 1.14, az)
    return { x, z }
  }
  return {
    start,
    close,
    keydown,
    pause,
    update,
    get game() {
      return game
    },
    get paused() {
      return paused
    },
  }
}
