// Kicker coordinates in metres. Forward is -Z, right is +X at either end.
// Match the end lines and the radii of football.ts's rails and field plane.
export const yard = 0.9144
export const goal = { z: -60 * yard, half: 2.8194, bar: 3.048, top: 12.19 }
export const turf = 0.015
export const ballLength = 0.14,
  ballRadius = 0.085
const step = 1 / 240
const kickAngle = (37 * Math.PI) / 180
const mph = 0.44704

export type Spot = { yards: number; hash: number; wind: number; south: boolean; green: number }
export const challenge: Spot[] = [
  { yards: 25, hash: 0, wind: 0, south: false, green: 0.47 },
  { yards: 32, hash: -6.4, wind: 6, south: false, green: 0.59 },
  { yards: 40, hash: 6.4, wind: -10, south: true, green: 0.72 },
  { yards: 46, hash: -6.4, wind: -16, south: true, green: 0.82 },
  { yards: 53, hash: 0, wind: 19, south: false, green: 0.93 },
]

export const startZ = (spot: Spot) => goal.z + spot.yards * yard

// Power sweeps back if held too long. The target band narrows with distance.
export function kickPower(seconds: number) {
  return 1 - Math.abs(((seconds / 1.35) % 2) - 1)
}

export function goalResult(x: number, y: number, extent: number) {
  const side = Math.abs(x)
  const nearBar = Math.abs(y - goal.bar) < extent + 0.081
  if (nearBar && side <= goal.half + ballRadius) return 'Crossbar'
  if (y < goal.bar) return 'Too low'
  if (y < goal.top + extent && Math.abs(side - goal.half) < ballRadius + 0.065) return 'Upright'
  if (side + ballRadius > goal.half) return x < 0 ? 'Wide left' : 'Wide right'
  return 'Good'
}

export class Kick {
  x: number
  y = turf + ballLength
  z: number
  vx: number
  vy: number
  vz: number
  yaw: number
  spin = 0.085
  age = 0
  result = ''
  resolvedAt = 0
  private rotation: number
  private wind: number
  private remainder = 0

  // 'aim' is the horizontal target on the goal plane before wind drift.
  constructor(spot: Spot, aim: number, power: number) {
    this.x = spot.hash
    this.z = startZ(spot)
    this.yaw = Math.atan2(aim - this.x, this.z - goal.z)
    this.wind = spot.wind * mph
    const speed = 11 + 17 * power
    this.vx = Math.sin(this.yaw) * speed * Math.cos(kickAngle)
    this.vz = -Math.cos(this.yaw) * speed * Math.cos(kickAngle)
    this.vy = speed * Math.sin(kickAngle)
    this.rotation = 2 * Math.PI * (1.8 + power * 3.3)
  }

  get visible() {
    // Retire shots before reaching the grandstands at the back of the end zone.
    return this.z > goal.z - 14 && (!this.result || this.age - this.resolvedAt < 1.3)
  }

  update(dt: number) {
    this.remainder += dt
    while (this.remainder + 1e-10 >= step && this.visible) {
      this.remainder -= step
      this.integrate()
    }
  }

  private integrate() {
    // Quadratic drag relative to the moving air, with a fixed substep even
    // under power saving. Include the current tumbling radius in contacts.
    const ux = this.vx - this.wind
    const drag = 0.006 * Math.hypot(ux, this.vy, this.vz)
    this.vx -= step * drag * ux
    this.vy -= step * (9.81 + drag * this.vy)
    this.vz -= step * drag * this.vz
    this.x += step * this.vx
    this.y += step * this.vy
    this.z += step * this.vz
    this.age += step
    this.spin -= step * this.rotation
    const extent = Math.hypot(ballLength * Math.cos(this.spin), ballRadius * Math.sin(this.spin))

    // Interpolate the instant of crossing so a low effort can't tunnel through
    // the bar. A rebound never awards points after initial contact.
    if (!this.result && this.z <= goal.z) {
      const after = (this.z - goal.z) / this.vz
      this.result = goalResult(this.x - after * this.vx, this.y - after * this.vy, extent)
      this.resolvedAt = this.age
      if (this.result === 'Upright' || this.result === 'Crossbar') {
        this.vz *= -0.32
        this.rotation *= -0.68
        if (this.result === 'Upright') this.vx += Math.sign(this.x) * 4.2
        else this.vy = Math.abs(this.vy) * 0.51
      }
    }
    if (this.y <= turf + extent) {
      if (!this.result) {
        this.result = 'Short'
        this.resolvedAt = this.age
      }
      this.y = turf + extent
      this.vy = Math.abs(this.vy) * 0.46
      this.vz *= 0.68
      this.vx *= 0.76
      this.rotation *= 0.76
    }
  }
}
