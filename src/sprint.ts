// The finish stripe bisects the home straight. Measure race progress along
// the inside line, but integrate wheel speed along each bike's actual radius.
const straight = 79.2
export const radius = 40.41
export const lap = 2 * (straight + Math.PI * radius)
export const laps = 2,
  playerIndex = 7,
  finishLine = laps * lap

function sector(distance: number) {
  return (((distance + straight / 2) % lap) + lap) % lap
}
function bendAt(u: number) {
  const k = Math.min(
    1,
    Math.max(0, 0.5 + (u <= straight ? Math.max(-u, u - straight) : Math.min(u - straight, lap / 2 - u)) / 9),
  )
  return k * k * (3 - 2 * k)
}
export function route(distance: number, r: number) {
  const s = sector(distance)
  const side = s >= lap / 2 ? -1 : 1
  const u = s % (lap / 2)
  const theta = Math.max(0, u - straight) / radius
  const x = u <= straight ? u - straight / 2 : straight / 2 + r * Math.sin(theta)
  return { x: side * x, z: side * r * Math.cos(theta), yaw: (side * Math.PI) / 2 + theta, bend: bendAt(u) }
}

export type Effort = { pedal: boolean; sprint: boolean; brake: boolean; steer: number }
const gap = (s: number) => s - lap * Math.round(s / lap)
const clearance = 1.96,
  shoulder = 0.68
const step = 1 / 60
export class Sprint {
  field = Array.from({ length: 33 }, (_, i) => {
    const row = Math.floor(i / 5),
      lane = i % 5
    return {
      station: -1.5 - row * 3.35 - lane * 0.29,
      width: 41.47 + lane * 1.53,
      line: 41.47 + lane * 1.53,
      speed: 0,
      advance: 0,
      lateral: 0,
      pace: 11.86 - row * 0.16 + lane * 0.127 + Math.sin(i * 4.9) * 0.19,
      finish: Infinity,
    }
  })
  rider = this.field[playerIndex]
  energy = 1
  boosting = false
  drafting = false
  blocked = false
  time = -3
  private remainder = 0
  get finished() {
    return Number.isFinite(this.rider.finish)
  }
  get place() {
    return (
      1 +
      this.field.filter((b) => (this.finished ? b.finish < this.rider.finish : b.station > this.rider.station))
        .length
    )
  }
  get lapNumber() {
    return Math.min(laps, 1 + Math.floor(Math.max(0, this.rider.station) / lap))
  }
  get remaining() {
    return Math.ceil(Math.max(0, finishLine - this.rider.station))
  }

  // A fixed step gives the 30 fps power profile the same race as 60 fps.
  update(dt: number, input: Effort) {
    this.remainder += dt
    while (this.remainder + 1e-10 >= step && !this.finished) {
      this.remainder -= step
      if (this.time >= -1e-9) this.advance(input)
      this.time += step
    }
  }
  private advance(input: Effort) {
    const bike = this.rider
    const pedal = (input.pedal || input.sprint) && !input.brake
    const lateral = input.steer * Math.min(bike.speed * 0.26, 2.45)
    bike.lateral += (lateral - bike.lateral) * 0.16
    let width = Math.max(radius, Math.min(48.5, bike.width + bike.lateral * step))
    if (width === bike.width) bike.lateral = 0
    let wheel = Infinity
    for (const other of this.field) {
      if (other === bike) continue
      const lead = gap(other.station - bike.station)
      if (Math.abs(lead) < clearance && Math.abs(width - other.width) < shoulder) {
        width = bike.width
        bike.lateral = 0
      }
      if (lead > 0 && Math.abs(other.width - bike.width) < 0.84) wheel = Math.min(wheel, lead)
    }
    bike.width = width
    this.drafting = wheel < 8 && bike.speed > 5
    this.boosting = input.sprint && pedal && this.energy > 0
    const energyRate = this.boosting ? -0.073 : input.sprint ? 0 : !pedal ? 0.05 : this.drafting ? 0.028 : 0.008
    this.energy = Math.min(1, Math.max(0, this.energy + step * energyRate))
    this.blocked = false
    for (const [i, b] of this.field.entries()) {
      const human = b === bike
      if (!human) {
        // A rider catching a slow or stopped player can take the gap between
        // files. Stay out until both wheels have passed, then ease back in.
        const ahead = gap(bike.station - b.station)
        const offset = bike.width - b.line
        const passing =
          Math.abs(offset) < 0.76 &&
          ahead > -2.6 &&
          ahead < 6 &&
          (b.width !== b.line || (ahead > 0 && bike.speed < b.speed - 0.75))
        const direction = b.width === b.line ? (offset >= 0 ? -1 : 1) : Math.sign(b.width - b.line)
        const goal = passing ? b.line + direction * 0.77 : b.line
        const next = b.width + Math.max(-1.34 * step, Math.min(1.34 * step, goal - b.width))
        const free =
          next === b.width ||
          !this.field.some(
            (o) =>
              o !== b &&
              Math.abs(next - o.width) < shoulder &&
              Math.abs(gap(o.station - b.station)) < clearance - 1e-6,
          )
        b.lateral = free ? (next - b.width) / step : 0
        b.width += b.lateral * step
      }
      const target = human
        ? pedal
          ? 11.14 + (this.boosting ? 3.66 : 0) + (this.drafting ? 0.63 : 0)
          : 0
        : b.pace +
          0.38 * Math.sin(this.time * 0.39 + i) +
          0.18 * Math.sin(this.time * 0.71 + i * 7) +
          (b.station > finishLine - 95 ? 0.58 : 0)
      const acceleration =
        human && input.brake
          ? -6.6
          : human && !pedal
            ? -0.82
            : Math.min(human ? 3.9 : 3.22, (target - b.speed) * 1.26)
      b.speed = Math.max(0, b.speed + acceleration * step)
      const bend = bendAt(sector(b.station) % (lap / 2))
      b.advance = (step * b.speed) / (1 + (b.width / radius - 1) * bend)
    }
    // Pack order is preserved within a file. Resolve constrained steps from
    // the front backwards, including lapped riders and a stopped player.
    for (const b of [...this.field].sort((a, b) => b.station - a.station)) {
      for (const other of this.field) {
        if (b === other || Math.abs(b.width - other.width) >= shoulder) continue
        const ahead = gap(other.station - b.station)
        if (ahead <= 0 || ahead > clearance + 0.3) continue
        const limit = Math.max(0, ahead - clearance + other.advance)
        if (b.advance > limit) {
          if (b === bike) this.blocked = true
          b.speed *= limit / b.advance
          b.advance = limit
        }
      }
    }
    for (const b of this.field) {
      if (b.station < finishLine && b.station + b.advance >= finishLine)
        b.finish = this.time + (step * (finishLine - b.station)) / b.advance
      b.station += b.advance
    }
  }
}
