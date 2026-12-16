import * as T from 'three/webgpu'
import type { PlazaAudio } from './audio'
import { TennisGame, targetScore, type Aim } from './tennisGame'
import { matchBall, tennisPlayer } from './tennisPlayers'
import { woodlawn, type Court } from './tennisSite'
import './tennis.css'
import { recordScore } from './journalScore'

export function createTennis(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  sound: PlazaAudio,
  leave: () => void,
) {
  const group = new T.Group()
  group.name = 'Woodlawn · Singles'
  group.rotation.y = -woodlawn.angle
  group.visible = false
  scene.add(group)
  const human = tennisPlayer(group, true),
    cpu = tennisPlayer(group, false),
    ball = matchBall(group)
  const panel = document.createElement('section')
  panel.id = 'tennis'
  panel.hidden = true
  panel.setAttribute('aria-label', 'Woodlawn singles')
  panel.innerHTML = `
   <div class="tennis-score">
    <div><i></i><span id="tennisCourt"></span></div>
    <div class="tennis-points">You <b id="tennisYou">0</b><b id="tennisCPU">0</b> CPU</div>
    <div id="tennisCount"></div>
   </div>
   <div class="tennis-options"><button id="tennisPause" title="Pause (P)">Pause</button><button id="tennisExit" title="Leave court (Esc)">Exit</button></div>
   <div class="tennis-serve">
    <div id="tennisTip" role="status"></div>
    <div class="tennis-keys">
     <button id="tennisLeft" data-aim="-1" aria-label="Hit left"><span>↖ Left</span><kbd>A</kbd></button>
     <button id="tennisSwing" data-aim="0"><span id="tennisAction">Serve</span><kbd>Space</kbd></button>
     <button id="tennisRight" data-aim="1" aria-label="Hit right"><span>Right ↗</span><kbd>D</kbd></button>
    </div>
   </div>`
  document.body.append(panel)
  const byId = (id: string) => panel.querySelector<HTMLElement>('#tennis' + id)!
  const tip = byId('Tip'),
    action = byId('Action'),
    pause = byId('Pause')
  const set = (el: HTMLElement, t: string) => {
    if (el.textContent !== t) el.textContent = t
  }
  const you = byId('You'),
    other = byId('CPU'),
    count = byId('Count')
  let game: TennisGame,
    paused = false,
    current: Court
  let pan = 0
  function renderHud() {
    const { phase, canHit, committed, rally, message } = game
    set(you, String(game.you))
    set(other, String(game.cpu))
    set(count, rally > 1 && phase !== 'over' ? 'Rally · ' + rally : 'First to ' + targetScore)
    set(pause, paused ? 'Resume' : 'Pause')
    panel.classList.toggle('tennis-go', !paused && canHit)
    panel.classList.toggle('tennis-single', paused || phase === 'over')
    const over = game.you === targetScore ? 'You win!' : 'Computer wins'
    const won = message === 'Winner!'
    set(
      tip,
      paused
        ? 'Match paused'
        : phase === 'over'
          ? over + ' · ' + game.you + ' – ' + game.cpu
          : phase === 'point'
            ? won
              ? 'Your point'
              : message + ' · CPU point'
            : phase === 'ready'
              ? 'You serve · Swing at the bounce'
              : phase === 'incoming'
                ? message || (committed ? 'Shot lined up' : canHit ? 'Hit now!' : 'Wait for the bounce')
                : phase === 'toss'
                  ? 'Serving…'
                  : 'Aim for the open side',
    )
    set(
      action,
      paused
        ? 'Resume'
        : phase === 'over'
          ? 'Rematch'
          : phase === 'ready'
            ? 'Serve'
            : canHit
              ? 'Hit now'
              : 'Swing',
    )
  }
  function start(court: Court) {
    current = court
    game = new TennisGame((cue, x, z) => sound.tennis(cue, x, z))
    group.position.set(court.x, court.y, court.z)
    group.updateMatrixWorld(true)
    group.visible = true
    paused = false
    pan = 0
    document.body.classList.add('playing-tennis')
    panel.hidden = false
    set(byId('Court'), 'Woodlawn · ' + String(court.id).padStart(2, '0'))
    renderHud()
  }
  function close() {
    if (!group.visible) return
    group.visible = false
    panel.hidden = true
    document.body.classList.remove('playing-tennis')
    camera.fov = camera.aspect < 1 ? 79 : 59
    camera.updateProjectionMatrix()
    leave()
  }
  function toggle() {
    paused = !paused
    renderHud()
  }
  function swing(dir: Aim) {
    if (paused) return toggle()
    game.swing(dir)
    renderHud()
  }
  byId('Exit').onclick = close
  pause.onclick = toggle
  panel.querySelectorAll<HTMLButtonElement>('[data-aim]').forEach((button) => {
    button.onclick = () => swing(Number(button.dataset.aim) as Aim)
  })
  const shots: Record<string, Aim> = { KeyA: -1, ArrowLeft: -1, Space: 0, KeyD: 1, ArrowRight: 1 }
  function keydown(e: KeyboardEvent) {
    if (!['KeyP', 'Escape', 'KeyE'].includes(e.code) && !(e.code in shots)) return
    e.preventDefault()
    if (e.repeat) return
    if (e.code === 'Escape' || e.code === 'KeyE') return close()
    if (e.code === 'KeyP') return toggle()
    swing(shots[e.code])
  }
  function update(dt: number, reduced: boolean) {
    if (paused) dt = 0
    const wasOver = game.phase === 'over'
    game.advance(dt)
    if (!wasOver && game.phase === 'over') recordScore('tennis', game.you)
    human(game, dt)
    cpu(game, dt)
    ball(game, dt, reduced)
    const narrow = Math.max(0, Math.min(1, (1.15 - camera.aspect) * 1.4))
    const fov = 55 + 27 * narrow
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const target = (reduced ? 0 : 0.16 + 0.56 * narrow) * (game.player + 0.91)
    pan += (target - pan) * (1 - Math.exp(-dt * 6))
    camera.position.set(pan, 6.55 + narrow, 18.8).applyMatrix4(group.matrixWorld)
    camera.rotation.set((-(30.5 + 2.5 * narrow) * Math.PI) / 180, -woodlawn.angle, 0, 'YXZ')
    renderHud()
  }
  return {
    get active() {
      return group.visible
    },
    start,
    close,
    update,
    keydown,
    pause() {
      if (group.visible && !paused) toggle()
    },
    snapshot: () =>
      group.visible
        ? {
            court: current.id,
            phase: game.phase,
            paused,
            you: game.you,
            cpu: game.cpu,
            rally: game.rally,
            canHit: game.canHit,
            committed: game.committed,
            ball: game.ball,
          }
        : null,
  }
}
