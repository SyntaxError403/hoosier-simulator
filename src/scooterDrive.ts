import { clamp } from './site'

// Distances are in world metres. Roll to a stop on release, brake harder on
// opposite input. Limited reverse makes it possible to back out of corners.
export const cruise = 16.2
export class ScooterDrive {
  speed = 0
  lean = 0
  // Top speed: scooters cruise at 16.2 m/s, bikes are pedalled slower.
  top = cruise

  stop() {
    this.speed = this.lean = 0
  }

  travel(
    x: number,
    z: number,
    heading: number,
    dt: number,
    clear: (x: number, z: number) => boolean,
    ground: (x: number, z: number) => number,
  ) {
    const length = this.speed * dt
    if (!length) return { x, z }
    // Sweep from the leading wheel in short intervals, including a curb
    // height check so the scooter can't jump onto raised platforms.
    const count = Math.ceil(Math.abs(length) / 0.1)
    const sx = Math.sin(heading) * Math.sign(length),
      sz = -Math.cos(heading) * Math.sign(length)
    const advance = Math.abs(length) / count
    for (let i = 0; i < count; i++) {
      const u = x + sx * advance,
        v = z + sz * advance
      const a = u + sx * 0.54,
        b = v + sz * 0.54
      if (!clear(u, v) || !clear(a, b) || Math.abs(ground(a, b) - ground(x, z)) > 0.36) {
        this.stop()
        break
      }
      x = u
      z = v
    }
    return { x, z }
  }

  step(dt: number, throttle: number, steering: number, brake: boolean) {
    const target = brake ? 0 : clamp(throttle, -1, 1) * (throttle < 0 ? 3.25 : this.top)
    const rate = brake ? 38 : this.speed * target < 0 ? 29 : Math.abs(target) < Math.abs(this.speed) ? 19 : 11
    this.speed += clamp(target - this.speed, -rate * dt, rate * dt)
    const turn = clamp(steering, -1, 1)
    this.lean += ((turn * this.speed) / this.top - this.lean) * (1 - Math.exp(-9 * dt))
    return turn * dt * (2.25 - (0.84 * Math.abs(this.speed)) / this.top)
  }
}
