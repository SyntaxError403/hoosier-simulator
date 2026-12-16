// Read once, before shared surface textures start loading. Some browsers
// signal that the previous instance of this tab was evicted under pressure.
export const safeStart =
  typeof document !== 'undefined' &&
  typeof location !== 'undefined' &&
  (new URLSearchParams(location.search).get('safe') === '1' ||
    (document as Document & { wasDiscarded?: boolean }).wasDiscarded === true)

// Check the short screen edge once. Rotating the phone or opening the
// keyboard should not change the texture set halfway through loading.
export const phone =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(pointer: coarse)').matches &&
  Math.min(window.screen?.width ?? window.innerWidth, window.screen?.height ?? window.innerHeight) <= 600

// Estimates reported by Three, not a measurement of all system/GPU memory.
// The optional JS heap reading is independent and must never be added to it.
export type Load = { fps: number; graphicsMB: number; heapRatio?: number }
export const profiles = [
  { name: 'Full', pixels: 4200000, scale: 1.12, fps: 60 },
  { name: 'Balanced', pixels: 2500000, scale: 1, fps: 60 },
  { name: 'Low power', pixels: 921600, scale: 0.7, fps: 30 },
]
export function pixelRatio(
  width: number,
  height: number,
  dpr: number,
  tier: number,
  native: boolean,
  mobile = phone,
) {
  const { pixels, scale } = profiles[tier]
  const budget = native && tier === 0 ? 3840 * 2160 : native && tier === 1 ? 3300000 : pixels
  if (mobile) {
    const maxPixels = tier === 2 ? 500000 : native ? 1500000 : 980000
    return Math.min(
      dpr,
      tier === 2 ? 1.45 : native ? 2.35 : 1.9,
      Math.sqrt(maxPixels / Math.max(1, width * height)),
    )
  }
  return Math.min(
    Math.max(tier === 0 && !native ? scale : 0, dpr * Math.min(1, scale)),
    Math.sqrt(budget / Math.max(width * height, 1)),
    4096 / Math.max(width, height, 1),
  )
}

// Sample once per second of active play. Fast backoff, slow recovery.
// Avoid resizing on isolated compilation stalls or bouncing between modes.
export class ResourceBudget {
  readonly softMB: number
  tier: number
  reason = ''
  private slow = 0
  private stable = 0
  private forced = false
  readonly mobile: boolean
  constructor(compact: boolean, mobile = phone) {
    this.mobile = mobile
    this.softMB = mobile ? 420 : compact ? 700 : 1050
    this.tier = compact || mobile ? 1 : 0
  }
  get lowPower() {
    return this.forced
  }
  set lowPower(on: boolean) {
    this.forced = on
    this.stable = this.slow = 0
    if (on) {
      this.tier = 2
      this.reason = 'Selected'
    } else {
      this.tier = 1
      this.reason = 'Monitoring'
    }
  }
  sample({ fps, graphicsMB, heapRatio = 0 }: Load) {
    if (this.forced) return
    const pressure = graphicsMB / this.softMB
    const critical = pressure >= 1.23 || heapRatio >= 0.87
    const high = pressure >= 1 || heapRatio >= 0.73
    if (this.tier === 2 && critical) this.reason = 'Memory pressure'
    this.slow = fps < 23 ? this.slow + 1 : 0
    if (critical || (this.tier < 2 && ((high && (this.tier === 0 || this.mobile)) || this.slow >= 3))) {
      this.tier = critical ? 2 : this.tier + 1
      this.reason = high ? 'Memory pressure' : 'Slow frames'
      this.slow = this.stable = 0
      return
    }
    // A steady full view already fills ~90% of the desktop budget. Leave
    // room for the larger color buffers without making recovery unreachable.
    const recovered = pressure < 0.94 && heapRatio < 0.58 && fps >= (this.tier === 2 ? 28 : 39)
    this.stable = recovered && this.tier > (this.mobile ? 1 : 0) ? this.stable + 1 : 0
    if (this.stable >= 15) {
      this.tier--
      this.stable = 0
      this.reason = ''
    }
  }
}
