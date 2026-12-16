// Arcade singles. All distances are metres in one court's local frame.
// Choose a first bounce, then solve the launch velocity and the sliding
// rebound to meet the racket. Timing is measured in seconds, never frames.
export type Aim = -1 | 0 | 1
export type TennisCue = 'hit' | 'bounce' | 'won' | 'lost'
export type PointPhase = 'ready' | 'toss' | 'away' | 'incoming' | 'point' | 'over'
export const targetScore = 5
const reach = 0.91,
  contact = 10.74,
  gravity = 9.81
const approach = (x: number, y: number, delta: number) => x + Math.max(-delta, Math.min(delta, y - x))
const startBall = () => ({ x: -1.13, y: 1.02, z: 11.8 })
export class TennisGame {
  phase: PointPhase = 'ready'
  you = 0
  cpu = 0
  rally = 0
  age = 0
  player = -0.91
  opponent = 0.91
  playerSwing = 1
  opponentSwing = 1
  ball = startBall()
  message = ''
  private origin = startBall()
  private flight = 0
  private rebound = 0
  private targetX = 0
  private aim: Aim | undefined
  private failed = false
  private power = 0
  private serveAim: Aim = 1
  landing = { x: 0, z: 0 }
  constructor(private cue: (type: TennisCue, x: number, z: number) => void = () => {}) {}
  get untilContact() {
    return this.flight + this.rebound - this.age
  }
  get bounced() {
    return this.age >= this.flight
  }
  get canHit() {
    return (
      this.phase === 'incoming' &&
      !this.failed &&
      this.aim === undefined &&
      this.age >= this.flight - 0.075 &&
      this.age <= this.flight + this.rebound
    )
  }
  get committed() {
    return this.aim !== undefined
  }
  get serve() {
    return this.rally === 1
  }
  private state(p: PointPhase) {
    this.phase = p
    this.age = 0
  }
  swing(aim: Aim) {
    if (this.phase === 'over') {
      this.cpu = this.you = 0
      this.ready()
      return
    }
    if (this.phase === 'ready') {
      this.serveAim = aim || ((this.cpu + this.you) % 2 ? -1 : 1)
      this.state('toss')
      return
    }
    if (this.phase !== 'incoming' || this.committed || this.failed) return
    if (!this.canHit) {
      this.failed = true
      this.playerSwing = 0
      this.message = 'Too early'
      return
    }
    this.aim = aim || (this.opponent > reach ? -1 : 1)
    this.power = (aim === 0 ? 0.69 : 1) * (1 - Math.min(1, Math.abs(this.age - this.flight - 0.14) / 0.27))
  }
  private ready() {
    this.state('ready')
    this.ball = startBall()
    this.rally = 0
    this.player = -0.91
    this.opponent = 0.91
    this.message = ''
    this.aim = undefined
    this.failed = false
  }
  private send(towardPlayer: boolean, aim: Aim) {
    this.state(towardPlayer ? 'incoming' : 'away')
    this.rally++
    this.message = ''
    this.aim = undefined
    this.origin = { ...this.ball }
    const serve = this.serve
    if (towardPlayer) this.opponentSwing = 0
    else this.playerSwing = 0
    this.cue('hit', this.ball.x, this.ball.z)
    this.flight = serve
      ? 0.99
      : towardPlayer
        ? Math.max(0.98, 1.26 - 0.029 * this.rally)
        : 1.25 - 0.23 * this.power
    this.rebound = serve ? 0.41 : 0.36
    // A well-timed crosscourt return
    // gets behind an opponent recovering from the opposite sideline.
    const distance = serve
      ? 2.56
      : towardPlayer
        ? 2.85 + 0.55 * Math.sin(this.rally)
        : 2.85 + 1.03 * this.power
    const z = serve ? 5.65 : 6.72 + 0.38 * Math.sin(this.rally * 2.7)
    this.landing = { x: aim * distance, z: towardPlayer ? z : -z }
    const ratio = (contact - z) / (Math.abs(this.origin.z) + z)
    this.targetX = this.landing.x + (this.landing.x - this.origin.x) * ratio
  }
  private score(won: boolean) {
    if (won) this.you++
    else this.cpu++
    this.cue(won ? 'won' : 'lost', 0, 0)
    this.message = won ? 'Winner!' : this.failed ? 'Too early' : 'Missed return'
    this.state('point')
  }
  advance(dt: number) {
    while (dt > 0) {
      const h = Math.min(dt, 1 / 120)
      this.step(h)
      dt -= h
    }
  }
  private step(dt: number) {
    this.age += dt
    this.playerSwing += dt
    this.opponentSwing += dt
    if (this.phase === 'ready' || this.phase === 'over') return
    if (this.phase === 'point') {
      if (this.age >= 1.25) {
        if (Math.max(this.you, this.cpu) === targetScore) this.state('over')
        else this.ready()
      }
      return
    }
    if (this.phase === 'toss') {
      const t = Math.min(1, this.age / 0.55)
      this.ball.x = -1.13 + 0.63 * t
      this.ball.y = 1.02 + 1.4 * t + 1.48 * t * (1 - t)
      if (t === 1) this.send(false, this.serveAim)
      return
    }
    const incoming = this.phase === 'incoming'
    const t = Math.min(this.flight, this.age),
      after = Math.max(0, this.age - this.flight)
    const { landing, origin, ball } = this
    const travel = t / this.flight
    const extra = (contact - Math.abs(landing.z)) / (Math.abs(origin.z) + Math.abs(landing.z))
    const fraction = travel + (after / this.rebound) * extra
    ball.x = origin.x + (landing.x - origin.x) * fraction
    ball.z = origin.z + (landing.z - origin.z) * fraction
    const radius = 0.062
    const launch = (radius - origin.y) / this.flight + (gravity * this.flight) / 2
    const bounceVelocity = (gravity * this.flight - launch) * 0.69
    ball.y = after
      ? radius + after * (bounceVelocity - (gravity * after) / 2)
      : origin.y + t * (launch - (gravity * t) / 2)
    if (this.bounced && this.age - dt < this.flight) this.cue('bounce', ball.x, ball.z)
    if (incoming) {
      this.player = approach(this.player, this.targetX - reach, 6 * dt)
      if (this.age > 0.32) this.opponent = approach(this.opponent, reach, 1.57 * dt)
    } else {
      this.player = approach(this.player, -reach, 3.5 * dt)
      if (this.age > 0.275)
        this.opponent = approach(
          this.opponent,
          this.targetX + reach,
          Math.max(2.34, 4.68 - 0.25 * this.rally) * dt,
        )
    }
    if (after < this.rebound) return
    if (incoming) {
      if (this.aim !== undefined) this.send(false, this.aim)
      else this.score(false)
    } else if (Math.abs(this.opponent - reach - this.targetX) > 0.45) this.score(true)
    else {
      // Vary the direction of the reply; the receiver tracks its bounce.
      const choice = (this.rally + this.you * 3 + this.cpu * 2) % 5
      this.send(true, choice === 0 ? 0 : choice <= 2 ? -1 : 1)
    }
  }
}
