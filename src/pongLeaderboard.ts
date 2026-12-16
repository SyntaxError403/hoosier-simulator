import { clean, getClient } from './groupNetwork'
import './pongLeaderboard.css'

export type Profile = () => { name: string; online: boolean } | undefined
type Round = { hits: number; throws: number }
type Entry = Round & { player: string; place: number; mine: boolean }
type Local = Round & { at: number }

const key = 'bloomington.pong.rounds.v1'
const guestKey = 'bloomington.pong.guest.v1'
const compare = (a: Round, b: Round) => b.hits - a.hits || a.throws - b.throws

function history(): Local[] {
  try {
    const rows = JSON.parse(localStorage.getItem(key) || '[]')
    return rows
      .filter(
        (r: Local) =>
          Number.isInteger(r.hits) &&
          r.hits >= 0 &&
          r.hits <= 6 &&
          Number.isInteger(r.throws) &&
          r.throws >= 6 &&
          r.throws <= 10 &&
          (r.hits === 6 || r.throws === 10) &&
          Number.isFinite(new Date(r.at).getTime()),
      )
      .sort(compare)
      .slice(0, 10)
  } catch {
    return []
  }
}

function browserKey() {
  const existing = localStorage.getItem(guestKey)
  if (existing) return existing
  const id = crypto.randomUUID()
  localStorage.setItem(guestKey, id)
  return id
}

const trophy = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M6 3h12v5c0 9-12 9-12 0zM6 5H2c0 4 1 6 5 6m11-6h4c0 4-1 6-5 6m-5 4v4m-4 2h8m-6-1h4"/>
</svg>`

export function pongLeaderboard(button: HTMLButtonElement, profile: Profile, reset: () => void) {
  const hud = document.createElement('div')
  hud.id = 'pongHud'
  const show = document.createElement('button')
  show.id = 'pongRanks'
  show.innerHTML = trophy + 'Leaderboard'
  show.setAttribute('aria-haspopup', 'dialog')
  hud.append(show, button)
  const dialog = document.createElement('dialog')
  dialog.id = 'pongBoard'
  dialog.setAttribute('aria-labelledby', 'pongTitle')
  dialog.innerHTML = `<div class="pong-head">
    <div>Beer pong &nbsp; / &nbsp; All four tables</div>
    <h2 id="pongTitle">Leaderboard</h2>
    <button type="button" aria-label="Close leaderboard">×</button>
  </div>
  <div class="pong-body">
    <div class="pong-scope"><button id="pongWorld">World</button><button id="pongLocal">This device</button></div>
    <p class="pong-best"></p>
    <table><thead><tr><th>#</th><th>Player</th><th>Cups</th><th>Throws</th></tr></thead><tbody></tbody></table>
    <p class="pong-message" role="status"></p>
    <button id="pongPost" hidden></button>
    <button id="pongRemove" hidden>Remove my public score</button>
  </div>`
  document.body.append(hud, dialog)
  const find = (selector: string) => dialog.querySelector<HTMLElement>(selector)!
  const body = dialog.querySelector('tbody')!,
    post = find('#pongPost'),
    remove = find('#pongRemove')
  const world = find('#pongWorld'),
    local = find('#pongLocal'),
    note = find('.pong-message')
  const params = new URLSearchParams(location.search)
  const testing = params.has('study') || params.has('studyRealm')
  let rounds = history(),
    request = 0,
    temporary = false
  const date = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

  function render(global: boolean, entries: Entry[], message: string) {
    world.setAttribute('aria-pressed', String(global))
    local.setAttribute('aria-pressed', String(!global))
    find('th:nth-child(2)').textContent = global ? 'Player' : 'Round'
    body.replaceChildren()
    for (const r of entries) {
      const row = body.insertRow()
      if (r.mine) row.className = 'pong-you'
      for (const value of [r.place, clean(r.player, 32) + (r.mine ? ' · You' : ''), r.hits, r.throws]) {
        row.insertCell().textContent = String(value)
      }
    }
    const best = rounds[0]
    find('.pong-best').textContent = best
      ? 'Your best · ' + best.hits + '/6 cups in ' + best.throws + ' throws'
      : 'Clear six cups in ten throws or fewer.'
    note.textContent = message
    post.hidden = remove.hidden = true
  }

  function onDevice(reason = '') {
    ++request
    let place = 1
    const rows = rounds.map((r, i) => {
      if (i > 0 && compare(rounds[i - 1], r) !== 0) place = i + 1
      return { ...r, player: date.format(r.at), mine: false, place }
    })
    render(
      false,
      rows,
      reason ||
        (temporary
          ? 'Scores last for this session.'
          : rows.length
            ? 'Top ten rounds on this device. Fewer throws break ties.'
            : 'Finish a round to enter your first score.'),
    )
  }

  async function rankings(action: 'read' | 'post' | 'remove' = 'read') {
    const user = profile()
    if (testing || !user?.online) return onDevice()
    const id = ++request
    const best = rounds[0]
    render(true, [], action === 'read' ? 'Loading standings…' : 'Updating standings…')
    try {
      const guest = browserKey()
      const client = await getClient()
      if (id !== request) return
      if (!profile()?.online) return onDevice('Connection lost. Select World to retry.')
      const args =
        action === 'post'
          ? { guest, nickname: user.name, cups: best.hits, shots: best.throws }
          : { guest, withdraw: action === 'remove' }
      const { data, error } = await client.rpc('pong_board', args).abortSignal(AbortSignal.timeout(7500))
      if (id !== request) return
      if (error || !Array.isArray(data)) throw error
      const rows = data as Entry[]
      const mine = rows.find((r) => r.mine)
      render(
        true,
        rows,
        rows.length
          ? 'Top ten players · Fewer throws break ties.'
          : 'No scores yet. Be the first to post a round.',
      )
      if (mine) {
        note.textContent = 'Your world rank is #' + mine.place + '. Fewer throws break ties.'
        remove.hidden = false
      }
      if (
        best &&
        (!mine || compare(best, mine) < 0 || (compare(best, mine) === 0 && mine.player !== user.name))
      ) {
        post.hidden = false
        post.textContent = 'Post best publicly as ' + user.name
      }
    } catch {
      if (id === request) onDevice('World standings unavailable. Select World to retry.')
    }
  }
  show.onclick = () => {
    reset()
    const online = !testing && !!profile()?.online
    find('.pong-scope').hidden = !online
    dialog.showModal()
    if (online) void rankings()
    else onDevice()
  }
  find('.pong-head button').onclick = () => dialog.close()
  dialog.onclose = () => {
    ++request
    show.innerHTML = trophy + 'Leaderboard'
  }
  local.onclick = () => onDevice()
  world.onclick = () => void rankings()
  post.onclick = () => void rankings('post')
  remove.onclick = () => void rankings('remove')
  return {
    finish(hits: number, throws: number) {
      const entry = { hits, throws, at: Date.now() }
      const record = !rounds.length || compare(entry, rounds[0]) < 0
      rounds = [entry, ...rounds].sort(compare).slice(0, 10)
      try {
        localStorage.setItem(key, JSON.stringify(rounds))
      } catch {
        temporary = true
      }
      show.innerHTML = trophy + (record ? 'New best · ' : '') + 'Leaderboard'
    },
  }
}
