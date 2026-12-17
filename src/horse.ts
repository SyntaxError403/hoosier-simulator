export type HorsePlayer = 'you' | 'opponent'
export type HorseSnapshot = {
  letters: Record<HorsePlayer, string>
  active: HorsePlayer
  phase: 'choose' | 'copy' | 'finished'
  lastShot?: boolean
  message: string
}
export type HorseEnvelope = {
  protocol: 'horse.v1'
  gameId: string
  sender: string
  seq: number
  snapshot: HorseSnapshot
}
export type HorseTransport = {
  send: (packet: HorseEnvelope) => Promise<boolean> | boolean
  subscribe: (receive: (packet: unknown) => void) => () => void
}
const word = 'HORSE'

function validSnapshot(value: unknown): value is HorseSnapshot {
  if (!value || typeof value !== 'object') return false
  const s = value as HorseSnapshot
  return !!s.letters && typeof s.letters.you === 'string' && typeof s.letters.opponent === 'string' &&
    ['', 'H', 'HO', 'HOR', 'HORS', 'HORSE'].includes(s.letters.you) && ['', 'H', 'HO', 'HOR', 'HORS', 'HORSE'].includes(s.letters.opponent) &&
    ['you', 'opponent'].includes(s.active) && ['choose', 'copy', 'finished'].includes(s.phase) &&
    typeof s.message === 'string' && s.message.length <= 160 &&
    (s.lastShot === undefined || typeof s.lastShot === 'boolean')
}

/**
 * Bridges the deterministic turn state to a realtime transport supplied by
 * the host app. The host owns room membership and authorizes whose turn it is;
 * this adapter orders snapshots and ignores stale or malformed packets.
 */
export function createHorseSync(gameId: string, playerId: string, transport: HorseTransport,
  onSnapshot: (snapshot: HorseSnapshot, remote: boolean) => void, opponentId?: string) {
  let seq = 0, remoteLatest = 0, closed = false
  const unsubscribe = transport.subscribe((value) => {
    if (closed || !value || typeof value !== 'object') return
    const packet = value as HorseEnvelope
    if (packet.protocol !== 'horse.v1' || packet.gameId !== gameId || packet.sender === playerId ||
      typeof packet.sender !== 'string' || (opponentId && packet.sender !== opponentId) || !Number.isSafeInteger(packet.seq) || packet.seq <= remoteLatest ||
      !validSnapshot(packet.snapshot)) return
    remoteLatest = packet.seq
    onSnapshot({ ...packet.snapshot, letters: { ...packet.snapshot.letters } }, true)
  })
  return {
    publish(snapshot: HorseSnapshot) {
      if (closed || !validSnapshot(snapshot)) return Promise.resolve(false)
      const packet: HorseEnvelope = { protocol: 'horse.v1', gameId, sender: playerId, seq: ++seq, snapshot: { ...snapshot, letters: { ...snapshot.letters } } }
      onSnapshot(packet.snapshot, false)
      return Promise.resolve(transport.send(packet)).then(Boolean).catch(() => false)
    },
    dispose() { if (!closed) { closed = true; unsubscribe() } },
  }
}

/** Turn rules for Horse. The caller reports the result of the real court shot. */
export class HorseGame {
  private letters: Record<HorsePlayer, string> = { you: '', opponent: '' }
  private active: HorsePlayer = 'you'
  private phase: HorseSnapshot['phase'] = 'choose'
  private lastShot?: boolean
  private message = 'Choose your first shot.'
  snapshot(): HorseSnapshot {
    return { letters: { ...this.letters }, active: this.active, phase: this.phase, lastShot: this.lastShot, message: this.message }
  }
  shot(made: boolean): HorseSnapshot {
    if (this.phase === 'finished') return this.snapshot()
    this.lastShot = made
    if (this.phase === 'choose') {
      if (made) {
        this.active = this.active === 'you' ? 'opponent' : 'you'
        this.phase = 'copy'
        this.message = this.active === 'opponent' ? 'Your shot went in. The other player must copy it.' : 'They made it. Copy the shot.'
      } else {
        this.message = this.active === 'you' ? 'Miss. Choose another shot.' : 'They missed. Your turn to choose.'
        this.active = this.active === 'you' ? 'you' : 'you'
      }
    } else if (made) {
      this.active = this.active === 'you' ? 'opponent' : 'you'
      this.phase = 'choose'
      this.message = 'Shot matched. Choose a new shot.'
    } else {
      const tagged = this.active
      this.letters[tagged] += word[this.letters[tagged].length]
      if (this.letters[tagged].length === word.length) {
        this.phase = 'finished'
        this.message = tagged === 'you' ? 'HORSE. Opponent wins.' : 'HORSE. You win.'
      } else {
        this.active = tagged === 'you' ? 'opponent' : 'you'
        this.phase = 'choose'
        this.message = `${tagged === 'you' ? 'You' : 'Opponent'} receive ${word[this.letters[tagged].length - 1]}. Choose a new shot.`
      }
    }
    return this.snapshot()
  }
  reset() {
    this.letters = { you: '', opponent: '' }
    this.active = 'you'
    this.phase = 'choose'
    this.lastShot = undefined
    this.message = 'Choose your first shot.'
    return this.snapshot()
  }
  restore(snapshot: HorseSnapshot) {
    if (!validSnapshot(snapshot)) return this.snapshot()
    this.letters = { ...snapshot.letters }
    this.active = snapshot.active
    this.phase = snapshot.phase
    this.lastShot = snapshot.lastShot
    this.message = snapshot.message
    return this.snapshot()
  }
}

/**
 * Compact touch-friendly scoreboard. The host supplies an attempt callback
 * which should resolve true/false from the live basketball simulation.
 */
export function createHorsePanel(attempt?: () => Promise<boolean> | boolean, changed?: (snapshot: HorseSnapshot) => void,
  canAct: (snapshot: HorseSnapshot) => boolean = () => true) {
  const game = new HorseGame()
  const root = document.createElement('section')
  root.id = 'horse-game'
  root.setAttribute('aria-label', 'Horse basketball game')
  root.innerHTML = `<header><strong>HORSE</strong><button type="button" data-close aria-label="Close">×</button></header>
    <div class="horse-score"><span data-you>You —</span><span data-opponent>Hoosier —</span></div>
    <p data-message>Timing challenge · tap when the marker reaches the gold zone.</p>
    <div class="horse-meter" aria-label="Shot timing meter"><i data-target></i><b data-marker></b></div>
    <button type="button" data-shot>Take shot</button><button type="button" data-reset>New game</button>`
  root.style.cssText = 'position:fixed;z-index:80;top:50%;left:50%;transform:translate(-50%,-50%);width:min(340px,calc(100vw - 30px));padding:16px;border-radius:16px;color:#fff;background:#18211ff2;border:1px solid #ffffff38;box-shadow:0 18px 70px #0008;font:600 15px system-ui;display:none;pointer-events:auto'
  const style = document.createElement('style')
  style.textContent = '#horse-game header,#horse-game .horse-score{display:flex;justify-content:space-between;align-items:center}#horse-game header strong{font-size:19px;letter-spacing:.12em;color:#f4b833}#horse-game button{border:1px solid #ffffff38;border-radius:10px;padding:10px 14px;background:#31443b;color:white;font:inherit;touch-action:manipulation}#horse-game [data-close]{padding:4px 10px;font-size:20px}#horse-game .horse-score{margin:16px 0}#horse-game [data-message]{line-height:1.45;min-height:42px}#horse-game [data-shot]{background:#9c1730}#horse-game [data-reset]{margin-left:8px}.horse-meter{height:18px;border-radius:99px;background:#293432;position:relative;overflow:hidden;margin:10px 0 16px}.horse-meter [data-target]{position:absolute;left:44%;width:12%;height:100%;background:#d79c25;border-radius:99px}.horse-meter [data-marker]{position:absolute;left:0;width:5px;height:100%;background:#fff;box-shadow:0 0 8px #fff;will-change:left}'
  document.head.append(style)
  document.body.append(root)
  let marker = 0, direction = 1, raf = 0, visible = false
  const animate = () => {
    if (!visible) return
    marker += direction * .72
    if (marker >= 95) { marker = 95; direction = -1 }
    if (marker <= 0) { marker = 0; direction = 1 }
    root.querySelector<HTMLElement>('[data-marker]')!.style.left = `${marker}%`
    raf = requestAnimationFrame(animate)
  }
  const paint = (s: HorseSnapshot) => {
    root.querySelector('[data-you]')!.textContent = `You ${s.letters.you || '—'}`
    root.querySelector('[data-opponent]')!.textContent = `Hoosier ${s.letters.opponent || '—'}`
    root.querySelector('[data-message]')!.textContent = s.message
    const button = root.querySelector<HTMLButtonElement>('[data-shot]')!
    button.textContent = s.phase === 'finished' ? 'Game over' : s.phase === 'copy' ? 'Copy shot' : 'Take shot'
    button.disabled = s.phase === 'finished' || !canAct(s)
  }
  root.querySelector('[data-shot]')!.addEventListener('click', async () => {
    const button = root.querySelector<HTMLButtonElement>('[data-shot]')!
    button.disabled = true
    try {
      const made = attempt ? await attempt() : Math.abs(marker - 50) <= 7
      const snapshot = game.shot(made)
      paint(snapshot)
      changed?.(snapshot)
    } finally { button.disabled = game.snapshot().phase === 'finished' || !canAct(game.snapshot()) }
  })
  root.querySelector('[data-reset]')!.addEventListener('click', () => { const snapshot = game.reset(); paint(snapshot); changed?.(snapshot) })
  root.querySelector('[data-close]')!.addEventListener('click', () => { visible = false; cancelAnimationFrame(raf); root.style.display = 'none' })
  return { game, setSnapshot: (s: HorseSnapshot) => paint(game.restore(s)), open: () => { root.style.display = 'block'; visible = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(animate); paint(game.snapshot()) }, close: () => { visible = false; cancelAnimationFrame(raf); root.style.display = 'none' }, dispose: () => { visible = false; cancelAnimationFrame(raf); root.remove(); style.remove() } }
}
