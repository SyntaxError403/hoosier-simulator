// Sends startup failures, crashes and errors to /api/log, which writes them to
// Vercel's Runtime Logs. A tab that iOS kills for memory cannot report, so a
// breadcrumb in sessionStorage records the last loading stage and resource
// reading; when Safari reloads the tab, the next page reports it.
import { ios, liteStart, phone, safeStart } from './resources'

type Snapshot = Record<string, unknown>
const KEY = 'bloomington.trace'
const session = Math.random().toString(36).slice(2, 10)
const started = performance.now()
const params = new URLSearchParams(location.search)
const enabled = import.meta.env.PROD && !params.has('study') && !params.has('studyRealm')
let sent = 0
let stage = 'boot 0%'
let ready = false
let sample: () => Snapshot = () => ({})

// Keep only the view settings from the address; group invites and other
// parameters can carry private tokens.
function place() {
  const keep = new URLSearchParams()
  for (const k of ['place', 'view', 'safe', 'lite', 'gpu', 'hdr', 'time']) {
    const v = params.get(k)
    if (v !== null) keep.set(k, v.slice(0, 24))
  }
  const q = keep.toString()
  return location.pathname + (q ? '?' + q : '')
}
function device() {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const memory = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory
  return {
    ua: navigator.userAgent,
    touch: navigator.maxTouchPoints,
    screen: [screen.width, screen.height],
    viewport: [innerWidth, innerHeight],
    dpr: devicePixelRatio,
    cores: navigator.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    heapMB: memory ? Math.round(memory.usedJSHeapSize / 1e6) : undefined,
    phone,
    ios,
    safeStart,
    liteStart,
    webgpu: 'gpu' in navigator,
    page: place(),
  }
}
function safely<T>(f: () => T): T | undefined {
  try {
    return f()
  } catch {
    return undefined
  }
}

export function report(kind: string, detail: Snapshot = {}) {
  if (!enabled || sent >= 15) return
  sent++
  const body = JSON.stringify({
    kind,
    session,
    seconds: Math.round((performance.now() - started) / 100) / 10,
    stage,
    ready,
    ...detail,
    game: safely(sample),
    device: device(),
  }).slice(0, 11500)
  try {
    if (navigator.sendBeacon?.('/api/log', new Blob([body], { type: 'application/json' }))) return
  } catch {
    // Fall through to fetch.
  }
  fetch('/api/log', { method: 'POST', body, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {})
}

function save() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ session, stage, ready, at: Date.now(), up: Math.round(performance.now() - started), game: safely(sample) }))
  } catch {
    // Private or embedded browsing can refuse storage.
  }
}

// Report what the previous page in this tab was doing if it ended without
// unloading normally within two minutes of opening.
function previous() {
  try {
    const raw = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    if (!raw) return
    const last = JSON.parse(raw) as { session: string; stage: string; ready: boolean; at: number; up: number; game?: Snapshot }
    if (Date.now() - last.at > 120000) return
    report(last.ready ? 'crash-after-start' : 'boot-interrupted', {
      previous: { session: last.session, stage: last.stage, ready: last.ready, secondsOpen: Math.round(last.up / 1000), game: last.game },
    })
  } catch {
    // Ignore unreadable breadcrumbs.
  }
}

export function startTrace(read: () => Snapshot) {
  sample = read
  if (!enabled) return
  previous()
  save()
  // A normal close or navigation is not a crash.
  addEventListener('pagehide', () => {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      // Ignore.
    }
  })
  addEventListener('pageshow', (e) => {
    if ((e as PageTransitionEvent).persisted) save()
  })
  const beat = setInterval(save, 3000)
  setTimeout(() => clearInterval(beat), 150000)
  addEventListener('error', (e) =>
    report('error', {
      message: String(e.message).slice(0, 500),
      source: `${String(e.filename).split('/').pop()}:${e.lineno}:${e.colno}`,
      stack: (e.error as Error | undefined)?.stack?.slice(0, 3000),
    }),
  )
  addEventListener('unhandledrejection', (e) => {
    const r = e.reason as Error | undefined
    report('unhandled-rejection', { message: String(r?.message ?? r).slice(0, 500), stack: r?.stack?.slice(0, 3000) })
  })
}

export function traceStage(percent: number, message: string) {
  stage = `${message} ${percent}%`
  if (enabled) save()
}
export function traceReady() {
  ready = true
  if (!enabled) return
  save()
  // The tab can load and then crawl before iOS closes it: report a slow start.
  setTimeout(() => {
    const fps = Number((safely(sample) ?? {}).fps)
    if (fps > 0 && fps < 12) report('slow-after-start', { fps })
  }, 8000)
  // Stop treating a reload as a crash once the first walk is behind us.
  setTimeout(() => {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      // Ignore.
    }
  }, 150000)
}
