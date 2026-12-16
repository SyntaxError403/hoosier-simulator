// Forward distances from the foul line in metres. Deterministic, fixed-rate
// impulses let players make the same shot at 30 or 60 frames per second.
export const deck = 18.288
const step = 1 / 180
function body(x: number, z: number, ball = false) {
  return {
    x,
    z,
    dx: 0,
    dz: 0,
    radius: ball ? 0.108 : 0.061,
    mass: ball ? 6.8 : 1.55,
    down: 0,
    heading: 0,
    cleared: false,
  }
}
type Body = ReturnType<typeof body>
export function rack() {
  const pins: Body[] = []
  for (let row = 0; row < 4; row++)
    for (let p = 0; p <= row; p++)
      pins.push(body(0.3048 * (p - row / 2), deck + row * 0.3048 * Math.sqrt(0.75)))
  return pins
}

// Score settled frames only. Unresolved strikes and spares stay open until
// the appropriate one or two bonus deliveries arrive, including frame ten.
export function scorecard(rolls: number[]) {
  let points = 0,
    i = 0,
    frame = 1,
    standing = 10,
    over = false
  const totals: (number | undefined)[] = []
  for (; frame <= 10; frame++) {
    const a = rolls[i],
      b = rolls[i + 1],
      c = rolls[i + 2]
    if (a === undefined) break
    const strike = a === 10,
      extra = strike || a + b === 10
    if (b !== undefined && (!extra || c !== undefined)) {
      points += a + b + (extra ? c : 0)
      totals.push(points)
    } else totals.push(undefined)
    if (frame === 10) {
      over = b !== undefined && (!extra || c !== undefined)
      if (!over && b !== undefined) standing = strike && b < 10 ? 10 - b : 10
      else if (!over && !strike) standing = 10 - a
      break
    }
    if (!strike && b === undefined) {
      standing = 10 - a
      break
    }
    i += strike ? 1 : 2
  }
  const fresh =
    rolls.length === i ||
    (frame === 10 && (rolls.length === i + 1 ? rolls[i] === 10 : rolls[i] < 10 || rolls[i + 1] === 10))
  return { points, frame, standing, fresh, over, totals }
}

function collide(a: Body, b: Body) {
  if (a.cleared || b.cleared) return
  const x = b.x - a.x,
    z = b.z - a.z,
    dist = Math.hypot(x, z)
  if (dist >= a.radius + b.radius || dist === 0) return
  const nx = x / dist,
    nz = z / dist
  const closing = (a.dx - b.dx) * nx + (a.dz - b.dz) * nz
  if (closing <= 0) return
  const impulse = (1.56 * closing) / (1 / a.mass + 1 / b.mass)
  a.dx -= (nx * impulse) / a.mass
  a.dz -= (nz * impulse) / a.mass
  b.dx += (nx * impulse) / b.mass
  b.dz += (nz * impulse) / b.mass
  for (const p of [a, b]) {
    if (p.mass < 2 && !p.down && Math.hypot(p.dx, p.dz) > 0.55) {
      p.down = step
      p.heading = Math.atan2(p.dx, -p.dz)
    }
  }
}
export class TenPin {
  pins = rack()
  ball = body(0, 0, true)
  rolls: number[] = []
  rolling = false
  gutter = false
  result = ''
  private tick = 0
  private remaining = 0
  get card() {
    return scorecard(this.rolls)
  }
  roll(aim: number) {
    if (this.rolling || this.card.over || !Number.isFinite(aim)) return
    this.ball = body(0.14, 0, true)
    this.gutter = false
    this.ball.dz = 8.9
    this.ball.dx = ((aim - this.ball.x) * this.ball.dz) / deck
    this.rolling = true
    this.remaining = this.tick = 0
    this.result = ''
  }
  update(dt: number) {
    if (!this.rolling) return
    this.remaining += dt
    while (this.remaining >= step && this.rolling) {
      this.remaining -= step
      this.tick++
      const b = this.ball
      b.x += b.dx * step
      b.z += b.dz * step
      if (Math.abs(b.x) > 0.536 && b.z < deck) {
        this.gutter = true
        b.x = 0.639 * Math.sign(b.x)
        b.dx = 0
      }
      if (b.z < deck - 0.18) continue
      for (let i = 0; i < this.pins.length; i++) {
        const p = this.pins[i]
        if (p.cleared) continue
        if (!this.gutter) collide(b, p)
        for (let j = i + 1; j < this.pins.length; j++) collide(p, this.pins[j])
        p.x += p.dx * step
        p.z += p.dz * step
        p.dx *= 0.991
        p.dz *= 0.991
        if (p.down) {
          p.down += step
          // A tipping pin sweeps a larger area than its upright base.
          p.radius = 0.061 + 0.07 * Math.min(1, p.down * 9)
          if (Math.abs(p.x) > 0.66 || p.z > deck + 1.16) p.cleared = true
        }
      }
      if (this.tick * step >= 3.02) {
        this.rolling = false
        const count = this.pins.filter((p) => p.down).length
        const cleared = this.card.standing === count
        this.result = this.gutter
          ? 'Gutter'
          : count === 10 && this.card.fresh
            ? 'Strike!'
            : cleared
              ? 'Spare!'
              : count + (count === 1 ? ' pin' : ' pins')
        this.rolls.push(count)
        this.pins = this.card.standing === 10 ? rack() : this.pins.filter((p) => !p.down)
        return count
      }
    }
  }
}
