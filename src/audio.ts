// Start the Web Audio graph and load local recordings only on user input.
import type { TennisCue } from './tennisGame'
import { TrafficAudio, type Vehicle } from './trafficAudio'
import { cruise } from './scooterDrive'
import { field, surface } from './site'
import { parties, inMarathon } from './eventSites'
export class PlazaAudio {
  private ctx?: AudioContext
  private noise?: AudioBuffer
  private traffic?: TrafficAudio
  private breeze?: GainNode
  private crowd?: GainNode
  private motor?: OscillatorNode
  private motorVolume?: GainNode
  private nextChirp = 0
  private stride = 0
  private enabled = false
  private music?: GainNode
  private retryAt = 0
  private eventMusic(c: AudioContext, x: number, z: number, musicZ?: number) {
    const hall = inMarathon(x, z)
    // Fade toward the stage or lounge and return to outdoor distances on exit.
    let volume = hall ? 0.48 : 0
    if (musicZ !== undefined) volume = 0.085 + 0.36 * Math.max(0, Math.min(1, (3 - musicZ) / 6))
    else if (!hall)
      for (const p of parties) {
        const d = Math.hypot(x - p.x, z - p.z)
        volume = Math.max(volume, 0.38 * Math.max(0, Math.min(1, (22 - d) / 18)) ** 2)
      }
    if (volume > 0 && !this.music && c.currentTime >= this.retryAt) {
      const gain = (this.music = c.createGain())
      gain.gain.value = 0
      gain.connect(c.destination)
      // Original montage instrumental, fetched only within earshot.
      fetch('/life/campus-beat.mp3')
        .then((r) => {
          if (!r.ok) throw new Error('Event music request failed')
          return r.arrayBuffer()
        })
        .then((b) => c.decodeAudioData(b))
        .then((buffer) => {
          const source = c.createBufferSource()
          source.buffer = buffer
          source.loop = true
          source.connect(gain)
          source.start()
        })
        .catch(() => {
          gain.disconnect()
          this.music = undefined
          this.retryAt = c.currentTime + 30
          console.warn('Event music unavailable')
        })
    }
    this.music?.gain.setTargetAtTime(volume, c.currentTime, 0.12)
  }
  private tone(start: number, from: number, to: number, duration: number, volume: number, pan = 0) {
    const c = this.ctx!,
      src = c.createOscillator(),
      gain = c.createGain(),
      stereo = c.createStereoPanner()
    stereo.pan.value = pan
    src.frequency.setValueAtTime(from, start)
    src.frequency.exponentialRampToValueAtTime(to, start + duration * 0.65)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    src.connect(gain).connect(stereo).connect(c.destination)
    src.start(start)
    src.stop(start + duration + 0.02)
  }
  tennis(cue: TennisCue, x: number, z: number) {
    if (!this.enabled || !this.ctx || !this.noise) return
    const ctx = this.ctx, t = ctx.currentTime
    if (cue === 'won' || cue === 'lost') {
      const f = cue === 'won' ? 660 : 330
      this.tone(t, 440, 440, .14, .075)
      this.tone(t+.095, f, f, .25, .08)
      return
    }
    const hit = cue === 'hit', pan = x * .092, gain = z < 0 ? .56 : 1
    this.tone(t, hit ? 405 : 209, hit ? 176 : 94, hit ? .105 : .13, .21 * gain, pan)
    const noise = ctx.createBufferSource(), filter = ctx.createBiquadFilter()
    const volume = ctx.createGain(), stereo = ctx.createStereoPanner()
    noise.buffer = this.noise
    filter.type = 'bandpass'
    filter.frequency.value = hit ? 1670 : 610
    stereo.pan.value = pan
    volume.gain.setValueAtTime(gain * (hit ? .39 : .22), t)
    volume.gain.exponentialRampToValueAtTime(.0001, t+.075)
    noise.connect(filter).connect(volume).connect(stereo).connect(ctx.destination)
    noise.start(t, Math.random() * 4, .08)
  }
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
    this.traffic = new TrafficAudio(ctx)
    this.breeze = layer(1770)
    this.breeze.connect(ctx.destination)
    this.crowd = layer(950)
    const stadium = ctx.createBiquadFilter()
    stadium.type = 'highpass'
    stadium.frequency.value = 315
    this.crowd.connect(stadium).connect(ctx.destination)
  }
  async toggle() {
    if (!this.ctx) this.initialize()
    this.enabled = !this.enabled
    if (this.enabled) {
      await this.ctx!.resume()
      const now = this.ctx!.currentTime
      this.tone(now, 523, 523, 0.31, 0.12)
      this.tone(now + 0.12, 784, 784, 0.48, 0.094)
      this.nextChirp = now + 1.35
    } else await this.ctx!.suspend()
    return this.enabled
  }
  vehicles(cars: Vehicle[] | undefined, x: number, z: number, heading: number) {
    if (this.enabled) this.traffic?.update(cars, x, z, heading)
  }
  private cheerUntil = 0
  whistle(touchdown: boolean) {
    if (!this.enabled || !this.ctx) return
    const now = this.ctx.currentTime
    this.cheerUntil = now + (touchdown ? 3 : 1.15)
    for (const hz of [2890, 3038]) {
      this.tone(now, hz, hz * 1.04, .22, .018, .17)
      this.tone(now + .155, hz * 1.04, hz, .21, .012, .16)
    }
  }
  billiards(force: number, pocket = false) {
    if (!this.enabled || !this.ctx) return
    const t = this.ctx.currentTime
    this.tone(t, pocket ? 260 : 1740, pocket ? 92 : 920, pocket ? .11 : .034, .115 * force)
    this.tone(t + .008, pocket ? 137 : 730, 185, .046, .086 * force)
  }
  handshake() {
    if (!this.enabled || !this.ctx) return
    const t = this.ctx.currentTime
    for (const [i, hz] of [659, 784, 1047].entries()) this.tone(t + i * 0.11, hz, hz, 0.34, 0.07)
  }
  splash() {
    if (!this.enabled || !this.ctx || !this.noise) return
    const ctx = this.ctx, t = ctx.currentTime
    const noise = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain()
    noise.buffer = this.noise
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(2200, t)
    filter.frequency.exponentialRampToValueAtTime(420, t + 0.8)
    gain.gain.setValueAtTime(0.5, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
    noise.connect(filter).connect(gain).connect(ctx.destination)
    noise.start(t, Math.random() * 4, 1)
  }
  glass(sank = false) {
    if(!this.enabled||!this.ctx)return
    const t=this.ctx.currentTime
    if(sank){
      for(let i=0;i<7;i++)this.tone(t+i*.046,390-i*31,185-i*13,.102,.046)
    }else{
      this.tone(t,1560,1510,.2,.031)
      this.tone(t+.03,2106,2056,.18,.016)
    }
  }
  move(x: number, z: number, distance: number, court = false, ridingSpeed = 0, indoors=false, musicZ?: number) {
    if (!this.enabled || !this.ctx) return
    const c = this.ctx,
      t = c.currentTime
    this.eventMusic(c, x, z, musicZ)
    const rolling = Math.min(1, Math.abs(ridingSpeed) / cruise)
    if (rolling && !this.motor) {
      this.motor = c.createOscillator()
      this.motorVolume = c.createGain()
      this.motorVolume.gain.value = 0
      this.motor.type = 'triangle'
      this.motor.connect(this.motorVolume).connect(c.destination)
      this.motor.start()
    }
    this.motor?.frequency.setTargetAtTime(82 + rolling * 204, t, 0.07)
    this.motorVolume?.gain.setTargetAtTime(0.029 * rolling, t, 0.065)
    const stands = Math.min(Math.hypot(x - field[0], z - field[1]), Math.hypot(x - 1040, z + 1580))
    const venue = court || indoors || stands < 157
    const cheering = court ? 0.62 : Math.min(1, Math.max(0, (172 - stands) / 80))
    this.crowd!.gain.setTargetAtTime(
      cheering * (0.16 + Math.min(.26, Math.max(0, this.cheerUntil - t) * .122) + 0.048 * Math.sin(0.87 * t) + 0.041 * Math.sin(2.09 * t)),
      t,
      0.23,
    )
    if (!venue && !inMarathon(x, z) && t > this.nextChirp) {
      const pitch = 1710 + Math.random() * 620,
        side = Math.random() * 1.6 - 0.8
      this.tone(t, pitch, pitch * 1.44, 0.14, 0.021, side)
      this.tone(t + 0.15, pitch * 1.29, pitch * 0.88, 0.198, 0.019, side)
      if (Math.random() < 0.6) this.tone(t + 0.41, pitch * 1.23, pitch * 1.61, 0.103, 0.013, side)
      this.nextChirp = t + 5 + Math.random() * 10
    }
    this.breeze!.gain.setTargetAtTime(
      court || indoors || inMarathon(x, z)
        ? 0.001
        : 0.015 + 0.022 * rolling + 0.006 * Math.sin(t * 0.82) + 0.003 * Math.cos(t * 2.8),
      t,
      0.2,
    )
    this.stride += distance
    if (this.stride < 0.774) return
    this.stride %= 0.774
    const ground = court || indoors ? 'wood' : surface(x, z)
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
      gain.gain.linearRampToValueAtTime(volume * 4.5, t + when + 0.008)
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
