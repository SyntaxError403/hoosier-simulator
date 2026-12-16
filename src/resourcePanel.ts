import { profiles, ResourceBudget, safeStart } from './resources'

const $ = (id: string) => document.getElementById(id)!
const trigger = $('meter') as HTMLButtonElement
const panel = $('resources')
const mode = $('economy') as HTMLInputElement
const close = () => {
  trigger.setAttribute('aria-expanded', 'false')
  panel.hidden = true
}
trigger.onclick = () => {
  if (!panel.hidden) return close()
  trigger.setAttribute('aria-expanded', 'true')
  panel.hidden = false
}
document.addEventListener('pointerdown', (event) => {
  if (!panel.hidden && !panel.contains(event.target as Node) && !trigger.contains(event.target as Node)) close()
})
document.addEventListener('keydown', (event) => {
  if (event.code === 'Escape' && !panel.hidden) {
    event.stopImmediatePropagation()
    close()
    trigger.focus()
  }
})
const small =
  ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4 ||
  matchMedia('(pointer: coarse)').matches ||
  innerWidth < 750
export const budget = new ResourceBudget(small)
if (safeStart) budget.lowPower = mode.checked = true
export function watchPower(change: () => void) {
  mode.onchange = () => {
    budget.lowPower = mode.checked
    change()
    // Keep this choice on refresh without reloading the player's walk.
    const url = new URL(location.href)
    if (mode.checked) url.searchParams.set('safe', '1')
    else url.searchParams.delete('safe')
    history.replaceState(history.state, '', url)
    $('powerHint').textContent =
      mode.checked === safeStart
        ? ''
        : mode.checked
          ? 'Reload for smaller textures.'
          : 'Reload for full-size textures.'
  }
}
type Reading = {
  backend: string
  fps: number
  graphicsMB: number
  texturesMB: number
  width: number
  height: number
  resident: number
  maxTiles: number
  draws: number
  triangles: number
}
export function renderMeter(r: Reading, sample = true) {
  const heap = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } })
    .memory
  const heapRatio = heap?.jsHeapSizeLimit ? heap.usedJSHeapSize / heap.jsHeapSizeLimit : undefined
  if (sample) budget.sample({ ...r, heapRatio })
  const profile = profiles[budget.tier]
  trigger.dataset.level = String(budget.tier)
  $('rate').textContent = r.fps + ' fps'
  $('used').textContent = r.graphicsMB + ' MB'
  $('mode').textContent = profile.name
  $('reason').textContent = budget.reason || 'Automatic'
  $('backend').textContent = r.backend + ' · ' + r.width + ' × ' + r.height
  $('allocation').textContent = r.graphicsMB + ' MB'
  $('mapsUsed').textContent = r.texturesMB + ' MB'
  $('heap').textContent =
    heapRatio === undefined ? 'Unavailable' : Math.round(heap!.usedJSHeapSize / 1e6) + ' MB'
  $('resident').textContent = r.maxTiles ? r.resident + ' / ' + r.maxTiles : 'Released'
  $('work').textContent = r.draws + ' · ' + (r.triangles / 1e6).toFixed(2) + 'M'
}
