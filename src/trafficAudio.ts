import type { Vector3 } from 'three/webgpu'
import { clamp } from './site'

export type Vehicle = {
  p: Vector3
  dir: Vector3
  length: number
  car: boolean
  speed: number
}
type Voice = {
  engine: AudioBufferSourceNode
  mix: GainNode
  pan: StereoPannerNode
  muffling: BiquadFilterNode
  tires: GainNode
  passed: boolean
  previousSpeed: number
  pitch: number
}

// Only nearby active lanes feed the mixer. Use the actual vehicle identities,
// not visibility, so cars behind the camera still pass from ear to ear.
export class TrafficAudio {
  private voices = new Map<Vehicle, Voice>()
  private samples = new Map<string, AudioBuffer>()
  private nearby: Vehicle[] = []
  private nextUpdate = -1
  private retryAfter = 0
  constructor(private ctx: AudioContext) {}
  private preload() {
    this.retryAfter = this.ctx.currentTime + 30
    for (const key of ['car-engine', 'bus-engine', 'car-pass']) {
      if (this.samples.has(key)) continue
      fetch('/life/' + key + '.mp3')
        .then((r) => {
          if (!r.ok) throw Error('Audio request failed')
          return r.arrayBuffer()
        })
        .then((raw) => this.ctx.decodeAudioData(raw))
        .then((b) => this.samples.set(key, b))
        .catch(() => console.warn('Vehicle sound unavailable', key))
    }
  }

  private start(v: Vehicle, buffer: AudioBuffer): Voice {
    const c = this.ctx
    const engine = c.createBufferSource(),
      mix = c.createGain(),
      pan = c.createStereoPanner()
    const tires = c.createGain(),
      muffling = c.createBiquadFilter()
    muffling.type = 'lowpass'
    muffling.Q.value = -3
    engine.buffer = buffer
    engine.loop = true
    mix.gain.value = tires.gain.value = 0
    engine.connect(muffling).connect(mix).connect(pan).connect(c.destination)
    tires.connect(muffling)
    engine.start(0, Math.random() * buffer.duration)
    const voice = {
      engine,
      mix,
      pan,
      muffling,
      tires,
      passed: false,
      previousSpeed: v.speed,
      pitch: 0.89 + Math.random() * 0.18,
    }
    this.voices.set(v, voice)
    return voice
  }
  update(cars: Vehicle[] | undefined, x: number, z: number, heading: number) {
    const c = this.ctx,
      now = c.currentTime
    if (now < this.nextUpdate && cars) return
    this.nextUpdate = now + 0.035
    const near = this.nearby
    near.length = 0
    const distance = (v: Vehicle) => (v.p.x - x) ** 2 + (v.p.z - z) ** 2
    if (cars) for (const v of cars) if (v.car && distance(v) < 52 ** 2) near.push(v)
    if (near.length > 4) {
      const rank = (v: Vehicle) => distance(v) * (this.voices.has(v) ? 0.79 : 1)
      near.sort((a, b) => rank(a) - rank(b))
      near.length = 4
    }
    for (const [v, voice] of this.voices)
      if (!near.includes(v)) {
        voice.mix.gain.setTargetAtTime(0, now, 0.042)
        voice.engine.stop(now + 0.27)
        voice.engine.onended = () => voice.pan.disconnect()
        this.voices.delete(v)
      }
    if (near.length && this.samples.size < 3 && now >= this.retryAfter) this.preload()
    for (const v of near) {
      const bus = v.length > 8
      const buffer = this.samples.get(bus ? 'bus-engine' : 'car-engine')
      if (!buffer) continue
      const voice = this.voices.get(v) ?? this.start(v, buffer)
      const dx = v.p.x - x,
        dz = v.p.z - z
      const d = Math.max(1.5, Math.hypot(dx, dz))
      const along = -(dx * v.dir.x + dz * v.dir.z)
      const closing = (v.speed * along) / d
      const side = (dx * Math.cos(heading) + dz * Math.sin(heading)) / d
      const throttle = clamp((v.speed - voice.previousSpeed) * 3, 0, 1)
      voice.previousSpeed = v.speed
      // Idle while yielding, rev on pull-away, and fall in pitch on passing.
      const rpm = 1 + v.speed * (bus ? 0.069 : 0.096) + throttle * 0.34
      const pitch = (voice.pitch * rpm * 343) / (343 - closing)
      const attenuation = clamp((52 - d) / 19, 0, 1) / (1 + (d / 8) ** 1.65)
      const gain = (bus ? 0.59 : 0.44) * (0.51 + 0.49 * Math.min(1, v.speed / 6) + 0.32 * throttle)
      voice.engine.playbackRate.setTargetAtTime(pitch, now, 0.123)
      voice.muffling.frequency.setTargetAtTime(7500 / (1 + d * 0.102), now, 0.07)
      voice.mix.gain.setTargetAtTime(gain * attenuation, now, 0.06)
      voice.pan.pan.setTargetAtTime(clamp(side * 0.94, -1, 1), now, 0.04)
      voice.tires.gain.setTargetAtTime(0.82 * clamp((v.speed - 1) / 5, 0, 1), now, 0.13)
      // Trigger one recorded pass just before the vehicle draws level.
      if (along > 23) voice.passed = false
      const pass = this.samples.get('car-pass')
      if (pass && !voice.passed && v.speed > 2.8 && along > 0 && along < 2 * v.speed && d < 26) {
        voice.passed = true
        const src = c.createBufferSource()
        src.buffer = pass
        src.playbackRate.value = bus ? 0.89 : voice.pitch
        src.connect(voice.tires)
        src.start(now, Math.max(0, 2 - along / v.speed))
      }
    }
  }
}
