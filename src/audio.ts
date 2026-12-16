// Local synthesis. No microphone, external samples or audio until user interaction.
import { field, surface } from './site'
export class PlazaAudio {
  private ctx?: AudioContext
  private noise?: AudioBuffer
  private traffic?: GainNode
  private direction?: StereoPannerNode
  private breeze?: GainNode
  private stride = 0
  private enabled = false
  private initialize() {
    const ctx = (this.ctx = new AudioContext())
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
    const buf = this.noise.getChannelData(0)
    for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 2 - 1
    const layer = (frequency: number) => {
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        gain = ctx.createGain()
      src.buffer = this.noise!
      src.loop = true
      filter.type = 'lowpass'
      filter.frequency.value = frequency
      gain.gain.value = 0
      src.connect(filter).connect(gain)
      src.start(0, Math.random() * 4)
      return gain
    }
    this.traffic = layer(235)
    this.direction = ctx.createStereoPanner()
    this.traffic.connect(this.direction).connect(ctx.destination)
    this.breeze = layer(1770)
    this.breeze.connect(ctx.destination)
  }
  async toggle() {
    if (!this.ctx) this.initialize()
    this.enabled = !this.enabled
    if (this.enabled) await this.ctx!.resume()
    else await this.ctx!.suspend()
    return this.enabled
  }
  move(x: number, z: number, angle: number, distance: number, court = false) {
    if (!this.enabled || !this.ctx) return
    const c = this.ctx,
      t = c.currentTime
    const venue = court || Math.hypot(x - field[0], z - field[1]) < 157
    const roadDistance = Math.hypot(x + 28, Math.max(0, Math.abs(z) - 75))
    this.traffic!.gain.setTargetAtTime(venue ? 0.002 : 0.12 / (1 + roadDistance / 8), t, 0.13)
    this.direction!.pan.setTargetAtTime(-Math.tanh((x + 28) * 0.17) * Math.cos(angle), t, 0.11)
    this.breeze!.gain.setTargetAtTime(
      court ? 0.001 : 0.008 + 0.003 * Math.sin(t * 0.82) + 0.001 * Math.cos(t * 2.8),
      t,
      0.2,
    )
    this.stride += distance
    if (this.stride < 0.774) return
    this.stride %= 0.774
    const ground = court ? 'wood' : surface(x, z)
    for (const [when, hz, volume, decay] of [
      [0, 152, 0.28, 0.092],
      [0.023, court ? 1900 : ground === 'street' ? 2100 : ground === 'brick' ? 1300 : 950, 0.036, 0.064],
      [0.09, 480, 0.056, 0.068],
    ]) {
      const src = c.createBufferSource(),
        filter = c.createBiquadFilter(),
        gain = c.createGain()
      src.buffer = this.noise!
      src.playbackRate.value = 0.88 + 0.24 * Math.random()
      filter.frequency.value = hz * (ground === 'turf' ? 0.52 : 1)
      filter.type = 'lowpass'
      gain.gain.setValueAtTime(0, t + when)
      gain.gain.linearRampToValueAtTime(volume, t + when + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + when + decay * 1.6)
      src.connect(filter).connect(gain).connect(c.destination)
      if (venue) {
        const distance = court ? 18 : Math.max(6, 34 - Math.abs(x - field[0]))
        const echo = c.createDelay(1),
          wet = c.createGain()
        echo.delayTime.value = (distance * 2) / 343
        wet.gain.value = 0.14
        gain.connect(echo).connect(wet).connect(c.destination)
      }
      src.start(t + when, Math.random() * 4)
      src.stop(t + when + decay * 2)
    }
  }
}
