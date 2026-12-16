import type { Member } from './groupNetwork'

export type WorldPlayers = {
  read: () => Iterable<Member> | undefined
  position: (player: Member) => number[]
  meet: (player: Member) => void
}

type Cluster = { x: number; y: number; players: Member[] }

// A separate DOM layer lets player positions change without rasterizing the
// campus again. It only reads the existing world channel while the map is open.
export function mapPlayers(
  dialog: HTMLDialogElement,
  world: WorldPlayers,
  screen: (x: number, z: number) => number[],
  locate: (x: number, z: number) => void,
) {
  const layer = dialog.querySelector<HTMLElement>('.playerPins')!
  const count = dialog.querySelector<HTMLButtonElement>('.playerCount')!
  const list = dialog.querySelector<HTMLElement>('#playerList')!
  const rows = list.querySelector<HTMLElement>('.playerRows')!
  const pins = new Map<string, HTMLButtonElement>()
  let width = 0, height = 0
  let members = new Map<string, Member>()
  let selected: Set<string> | undefined
  let previous = ''

  function hide() {
    list.hidden = true
    count.setAttribute('aria-expanded', 'false')
    selected = undefined
  }
  function renderList() {
    if (list.hidden) return
    const shown = Array.from(members.values()).filter(p => !selected || selected.has(p.id))
    if (!shown.length) return hide()
    const key = JSON.stringify(shown.map(p => [p.id, p.name, p.place, p.space]))
    if (key === previous) return
    previous = key
    rows.replaceChildren()
    for (const p of shown) {
      const row = document.createElement('div')
      const find = document.createElement('button')
      const place = document.createElement('small')
      place.textContent = p.place
      find.textContent = p.name
      find.title = 'Show on map'
      find.append(place)
      find.onclick = () => {
        const player = members.get(p.id)
        if (!player) return
        const [x, z] = world.position(player)
        hide()
        locate(x, z)
      }
      row.append(find)
      if (p.space !== 'busy') {
        const meet = document.createElement('button')
        meet.textContent = 'Meet'
        meet.onclick = () => {
          const player = members.get(p.id)
          if (!player || player.space === 'busy') return
          dialog.close()
          world.meet(player)
        }
        row.append(meet)
      }
      rows.append(row)
    }
  }
  function show(group?: Member[]) {
    selected = group && new Set(group.map(p => p.id))
    list.hidden = false
    count.setAttribute('aria-expanded', 'true')
    renderList()
    rows.scrollTop = 0
  }
  count.onclick = () => list.hidden || selected ? show() : hide()
  list.querySelector('button')!.onclick = hide
  dialog.querySelector('canvas')!.addEventListener('pointerdown', hide)

  function update(w = width, h = height) {
    width = w
    height = h
    if (!dialog.open || !width || !height || document.hidden) return
    const clusters: Cluster[] = []
    members = new Map()
    for (const player of world.read() ?? []) {
      members.set(player.id, player)
      const [east, south] = world.position(player)
      const [x, y] = screen(east, south)
      if (x < 0 || y < 0 || x > width || y > height) continue
      const near = clusters.find(c => (c.x - x) ** 2 + (c.y - y) ** 2 < 34 ** 2)
      if (near) near.players.push(player)
      else clusters.push({ x, y, players: [player] })
    }
    count.hidden = members.size === 0
    const title = 'Players · ' + members.size
    if (count.textContent !== title) count.textContent = title
    const remaining = new Set(pins.keys())
    for (const { x, y, players } of clusters) {
      const first = players[0]
      remaining.delete(first.id)
      let marker = pins.get(first.id)
      if (!marker) {
        marker = document.createElement('button')
        pins.set(first.id, marker)
        layer.append(marker)
      }
      const label = players.length > 1 ? players.length + ' players' : first.name + ' · ' + first.place
      if (marker.title !== label) {
        marker.title = label
        marker.setAttribute('aria-label', label)
        marker.textContent = players.length > 1 ? String(players.length) : ''
      }
      // Leave the local player's teal arrow visible at shared spawn points.
      const left = Math.max(17, Math.min(width - 17, x))
      const top = y < 40 ? y + 25 : y - 25
      marker.classList.toggle('below', y < 40)
      marker.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)'
      marker.onclick = () => show(players)
    }
    for (const id of remaining) {
      pins.get(id)!.remove()
      pins.delete(id)
    }
    renderList()
  }
  const timer = window.setInterval(() => update(), 500)
  return { update, dispose: () => clearInterval(timer) }
}
