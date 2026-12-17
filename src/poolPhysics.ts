// Nine-foot American table. Distances are in metres, speed in m/s.
export const radius = 0.028575,
  halfWidth = 0.635,
  halfLength = 1.27
const step = 1 / 240
const xRail = halfWidth - radius,
  zRail = halfLength - radius
const diameter = 2 * radius
function ball(id: number, x: number, z: number) {
  return { id, x, z, vx: 0, vz: 0, down: false }
}
function triangle() {
  const balls = [ball(0, 0, 0.635)]
  const order = [1, 11, 6, 14, 8, 3, 2, 12, 7, 10, 9, 4, 5, 13, 15]
  const spacing = diameter + 0.00015
  for (let i = 0; i < 5; i++)
    for (let j = 0; j <= i; j++) {
      balls.push(
        ball(order[balls.length - 1], (j - i * 0.5) * spacing, -0.635 - i * spacing * Math.sqrt(0.75)),
      )
    }
  return balls
}
export class PoolRack {
  balls = triangle()
  moving = false
  strokes = 0
  scratch = false
  private elapsed = 0
  get remaining() {
    return this.balls.reduce((n, b) => n + Number(b.id !== 0 && !b.down), 0)
  }
  shoot(angle: number, power: number) {
    if (this.moving || !this.remaining || !Number.isFinite(angle + power)) return false
    const speed = 0.34 + 5.8 * Math.max(0, Math.min(1, power))
    // Quantize once at cue impact. Different engines can differ in the last
    // bits of sin/cos, which can amplify through a tightly coupled break.
    this.balls[0].vx = Math.round(speed * Math.sin(angle) * 1e9) / 1e9
    this.balls[0].vz = Math.round(-speed * Math.cos(angle) * 1e9) / 1e9
    this.strokes++
    this.moving = true
    this.scratch = false
    return true
  }
  // Distance along the shot to the first contact with an object ball or cushion.
  aim(angle: number) {
    const cue = this.balls[0],
      dx = Math.sin(angle),
      dz = -Math.cos(angle)
    let t = Math.min(
      dx ? (Math.sign(dx) * xRail - cue.x) / dx : Infinity,
      dz ? (Math.sign(dz) * zRail - cue.z) / dz : Infinity,
    )
    for (const b of this.balls) {
      if (!b.id || b.down) continue
      const u = b.x - cue.x,
        v = b.z - cue.z
      const along = dx * u + dz * v,
        across = dx * v - dz * u
      if (along > 0 && Math.abs(across) < diameter)
        t = Math.min(t, along - Math.sqrt(diameter ** 2 - across ** 2))
    }
    return Math.max(t, 0)
  }
  private replaceCue() {
    // Prefer the head spot, then search the kitchen for space between balls.
    for (let i = 0; i < 16; i++)
      for (let j = 0; j <= 16; j++) {
        const x = Math.ceil(j / 2) * (j % 2 ? -0.066 : 0.066),
          z = 0.635 + i * 0.066
        if (z > zRail) break
        if (this.balls.every((b) => b.down || (b.x - x) ** 2 + (b.z - z) ** 2 > diameter ** 2)) {
          Object.assign(this.balls[0], ball(0, x, z))
          return
        }
      }
  }
  tick(dt: number) {
    if (!this.moving) return 0
    let impact = 0
    this.elapsed += dt
    // Fixed substeps keep the fastest break under one ball radius per step.
    while (this.moving && this.elapsed >= step) {
      this.elapsed -= step
      for (const b of this.balls) {
        if (b.down) continue
        b.x += b.vx * step
        b.z += b.vz * step
        const ax = Math.abs(b.x),
          az = Math.abs(b.z)
        if ((halfWidth - ax) ** 2 + Math.min(az, halfLength - az) ** 2 < 0.064 ** 2) {
          b.down = true
          b.vx = b.vz = 0
          if (!b.id) this.scratch = true
          continue
        }
        if (ax > xRail) {
          b.x = Math.sign(b.x) * xRail
          b.vx = -Math.sign(b.x) * Math.abs(b.vx) * 0.79
        }
        if (az > zRail) {
          b.z = Math.sign(b.z) * zRail
          b.vz = -Math.sign(b.z) * Math.abs(b.vz) * 0.79
        }
        const speed = Math.sqrt(b.vx * b.vx + b.vz * b.vz)
        if (speed > 0) {
          const decay = Math.max(0, 1 - ((0.37 + 0.11 * speed) * step) / speed)
          b.vx *= decay
          b.vz *= decay
        }
      }
      for (let i = 0; i < this.balls.length; i++) {
        const a = this.balls[i]
        if (a.down) continue
        for (let j = i + 1; j < this.balls.length; j++) {
          const b = this.balls[j]
          if (b.down) continue
          const dx = b.x - a.x,
            dz = b.z - a.z,
            d2 = dx * dx + dz * dz
          if (d2 >= diameter * diameter || !d2) continue
          const d = Math.sqrt(d2),
            nx = dx / d,
            nz = dz / d,
            push = (diameter - d) * 0.5
          a.x -= push * nx
          a.z -= push * nz
          b.x += push * nx
          b.z += push * nz
          const speed = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz
          if (speed <= 0) continue
          impact = Math.max(impact, speed)
          const impulse = speed * 0.973
          a.vx -= impulse * nx
          a.vz -= impulse * nz
          b.vx += impulse * nx
          b.vz += impulse * nz
        }
      }
      if (this.balls.every((b) => !b.vx && !b.vz)) {
        this.moving = false
        this.elapsed = 0
        if (this.scratch) this.replaceCue()
      }
    }
    return impact
  }
}

// Pack the direction and 3–100% power into one integer for a table turn.
// Both sides, including the shooter, simulate the decoded value.
export function packShot(angle: number, power: number) {
  const turn = Math.round((angle / (2 * Math.PI)) * 65536) & 0xffff
  return turn * 100 + Math.round(Math.min(100, Math.max(3, power * 100))) - 1
}

export class PoolDuel {
  rack = new PoolRack()
  scores = [0, 0]
  private before = 15
  advance(moves: readonly number[], limit: number) {
    if (this.rack.moving || this.finished(limit) || this.rack.strokes >= moves.length) return false
    const v = moves[this.rack.strokes]
    this.before = this.rack.remaining
    return this.rack.shoot((Math.floor(v / 100) * 2 * Math.PI) / 65536, ((v % 100) + 1) / 100)
  }
  tick(dt: number) {
    const { rack } = this
    if (!rack.moving) return 0
    const impact = rack.tick(dt)
    if (!rack.moving) this.scores[(rack.strokes - 1) % 2] += this.before - rack.remaining
    return impact
  }
  finished(limit: number) {
    return !this.rack.moving && (Math.max(...this.scores) >= 8 || this.rack.strokes >= limit)
  }
}
