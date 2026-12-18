// Check the short screen edge once. Rotating the phone or opening the
// keyboard should not change the texture set halfway through loading.
// iPadOS Safari reports a Mac; a touch screen gives it away.
export const ios =
  typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1))
// Phones and iPads share the mobile budget. An iPad's tab is held to roughly
// the same memory as a phone's, and the desktop set needs about 1 GB.
export const phone =
  typeof window !== 'undefined' &&
  (ios ||
    (window.matchMedia?.('(pointer: coarse)').matches &&
      Math.min(window.screen?.width ?? window.innerWidth, window.screen?.height ?? window.innerHeight) <= 600))

// A killed Safari tab can reload without reporting document.wasDiscarded.
// Cover initial loading and the first walk. Only store a timestamp, and
// clear it on an ordinary reload, navigation, or a successful first minute.
// Count interrupted starts in a row: the second drops to the lite set.
let interruptions = 0
function interruptedStart() {
  if (!phone) return false
  const key = 'bloomington.starting',
    count = 'bloomington.interrupted'
  try {
    const age = Date.now() - Number(sessionStorage.getItem(key))
    const clear = () => sessionStorage.removeItem(key)
    clear()
    const interrupted = age >= 0 && age < 120000
    interruptions = interrupted ? Number(sessionStorage.getItem(count) || 0) + 1 : 0
    sessionStorage.setItem(count, String(interruptions))
    // Watch this start too, so a crash in safe mode escalates to lite.
    sessionStorage.setItem(key, String(Date.now()))
    window.addEventListener('pagehide', clear, { once: true })
    setTimeout(() => {
      clear()
      sessionStorage.removeItem(count)
    }, 60000)
    return interrupted
  } catch {
    // Storage can be unavailable in private or embedded browsing.
  }
  return false
}

// Decide before shared surface textures start loading.
// Always check for an interrupted start, so a crash in safe mode escalates.
const interrupted = typeof document !== 'undefined' && interruptedStart()
export const safeStart =
  typeof document !== 'undefined' &&
  typeof location !== 'undefined' &&
  (new URLSearchParams(location.search).get('safe') === '1' ||
    (document as Document & { wasDiscarded?: boolean }).wasDiscarded === true ||
    interrupted)

// Lowest set, for devices that crashed again in safe mode or that ask for it:
// no shadows and a smaller drawing buffer.
export const liteStart =
  typeof location !== 'undefined' && (new URLSearchParams(location.search).get('lite') === '1' || interruptions >= 2)

// Estimates reported by Three, not a measurement of all system/GPU memory.
// The optional JS heap reading is independent and must never be added to it.
export type Load = { fps: number; graphicsMB: number; heapRatio?: number }
export const profiles = [
  { name: 'Full', pixels: 4200000, scale: 1.12, fps: 60 },
  { name: 'Balanced', pixels: 2500000, scale: 1, fps: 60 },
  { name: 'Low power', pixels: 921600, scale: 0.7, fps: 30 },
]
// Schedule against the intended frame time. Restarting the interval at
// every late callback can halve the actual FPS on jittery displays.
export class FrameClock {
  private due = 0
  private interval = 0
  take(now: number, fps: number, restart = false) {
    const interval = 1000 / fps
    if (restart || interval !== this.interval || now - this.due >= interval) this.due = now
    this.interval = interval
    if (now + 1 < this.due) return false
    this.due += interval
    return true
  }
}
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
    const maxPixels = liteStart ? 330000 : tier === 2 ? 500000 : native ? 980000 : 760000
    return Math.min(
      dpr,
      liteStart ? 1 : tier === 2 ? 1.45 : native ? 2.35 : 1.9,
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
    this.softMB = mobile ? 285 : compact ? 700 : 1050
    this.tier = compact || mobile ? 1 : 0
  }
  get lowPower() {
    return this.forced
  }
  get targetFPS() {
    // Reducing world detail for slow desktop frames should let FPS climb
    // immediately. Keep explicit low power and phone thermal limits intact.
    if (this.mobile || this.forced) return 30
    return this.reason === 'Slow frames' ? 60 : profiles[this.tier].fps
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
    this.slow = fps < (this.mobile ? 23 : this.tier === 0 ? 35 : 26) ? this.slow + 1 : 0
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
