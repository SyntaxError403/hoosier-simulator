import { match } from './tableMatch'
import type { PerspectiveCamera, Scene } from 'three/webgpu'
import {
  realtimeConfigured,
  clean,
  validDisplayName,
  newInvite,
  readInvite,
  connect,
  type Spot,
  type Member,
  type Status,
} from './groupNetwork'
import { visitors } from './groupPlayers'
import './group.css'

type Room = {
  channel?: ReturnType<typeof connect>
  status: Status
  lines: [string, string][]
  unread: number
  draft: string
}
const empty = (): Room => ({ status: 'connecting', lines: [], unread: 0, draft: '' })
function preference(key: string, value?: string) {
  try {
    if (value !== undefined) localStorage.setItem('bloomington.' + key, value)
    return localStorage.getItem('bloomington.' + key)
  } catch {
    return null
  }
}

export function groups(
  spot: () => Spot,
  meet: (p: Member) => void,
  reset: () => void,
  available: () => boolean,
) {
  const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as E
  const trigger = $('groupButton'),
    panel = $('groupPanel'),
    roster = $('roster'),
    log = $('groupLog')
  const nick = $<HTMLInputElement>('nickname'),
    draft = $<HTMLInputElement>('draft'),
    copy = $('copyInvite'),
    send = $<HTMLButtonElement>('sendChat')
  const render = visitors(),
    muted = new Set<string>(),
    horseListeners = new Set<(packet: unknown) => void>(),
    world = empty(),
    party = empty()
  let invite = readInvite(),
    solo = !realtimeConfigured || preference('solo') === 'yes' || !crypto.subtle,
    cooldown = 0
  let savedName = clean(preference('name') || '', 20)
  if (savedName && !validDisplayName(savedName)) {
    savedName = ''
    preference('name', '')
  }
  let name =
    savedName ||
    'Hoosier-' + (1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000))
  nick.value = name
  preference('name', name)
  let room = world
  const count = (r: Room) => (r.channel?.peers.size || 0) + (r.status === 'online' && r.channel ? 1 : 0)
  const tab = (r: Room, title: string) =>
    title + (r.unread ? ' (' + r.unread + ')' : r.channel ? ' · ' + count(r) : '')
  function refresh() {
    const pub = room === world,
      unread = world.unread + party.unread
    const connected = world.status === 'online' && !solo
    $('groupLabel').textContent = solo
      ? 'Solo'
      : connected
        ? 'World · ' + count(world)
        : world.status === 'connecting'
          ? 'Joining…'
          : 'Offline'
    $('groupBadge').hidden = !unread
    $('groupBadge').textContent = String(Math.min(unread, 99))
    trigger.setAttribute(
      'aria-label',
      'World chat, ' + count(world) + ' online' + (unread ? ', ' + unread + ' unread' : ''),
    )
    $('worldTab').textContent = tab(world, 'World')
    $('groupTab').textContent = tab(party, 'Group')
    $('worldTab').setAttribute('aria-pressed', String(pub))
    $('groupTab').setAttribute('aria-pressed', String(!pub))
    $('joinButton').textContent = invite ? 'Join group' : 'Create group'
    $('startOwn').hidden = !invite
    $('groupHelp').textContent = invite
      ? 'You have a group invite. Join to chat with the other members.'
      : 'Share an invite link for a separate conversation while you explore the world.'
    $('groupHeading').textContent = pub ? 'World chat' : 'Group chat'
    $('groupJoin').hidden = pub || !!party.channel || solo
    $('groupActions').hidden = pub
    $('groupRoom').hidden = !pub && !party.channel
    $('offline').hidden = !realtimeConfigured
    $('offline').textContent = solo ? 'Join the world' : 'Play solo'
    $('privacy').textContent = solo
      ? 'You are exploring offline.'
      : pub
        ? 'Your name, in-game location and world chat are public. Names are unverified. Messages clear when you leave.'
        : 'Anyone with the link can read new group messages. Your avatar stays in the public world.'
    const connectedHere = !!room.channel && room.status === 'online'
    $('groupStatus').textContent = solo
      ? 'Solo mode'
      : {
          online: 'Online as ' + name,
          connecting: 'Connecting…',
          reconnecting: 'Reconnecting…',
          unavailable: 'Connection unavailable. Solo play is still available.',
        }[room.status]
    draft.placeholder = pub ? 'Message the world' : 'Message the group'
    draft.disabled = !connectedHere
    send.disabled = draft.disabled
    if (panel.hidden) return
    const names = new Map([[name, 1]])
    for (const p of room.channel?.peers.values() ?? []) names.set(p.name, (names.get(p.name) ?? 0) + 1)
    roster.replaceChildren()
    for (const p of room.channel?.peers.values() ?? []) {
      const row = document.createElement('div'),
        title = document.createElement('span'),
        loc = document.createElement('small')
      title.textContent = names.get(p.name)! > 1 ? p.name + ' · ' + p.id.slice(0, 4) : p.name
      loc.textContent = p.place
      title.append(loc)
      row.append(title)
      function action(text: string, fn: () => void) {
        const button = document.createElement('button')
        button.textContent = text
        button.onclick = fn
        row.append(button)
      }
      if (p.space !== 'busy')
        action('Meet', () => {
          const current = room.channel?.peers.get(p.id)
          if (current && current.space !== 'busy') {
            close()
            reset()
            meet(current)
          }
        })
      action(muted.has(p.id) ? 'Unmute' : 'Mute', () => {
        if (muted.has(p.id)) muted.delete(p.id)
        else muted.add(p.id)
        refresh()
      })
      roster.append(row)
    }
    if (connectedHere && !roster.children.length)
      roster.textContent = pub
        ? 'You’re first here. Invite friends with the Group tab.'
        : 'Copy the invite link to bring friends here.'
  }
  function append(author: string, text: string) {
    const item = document.createElement('div'),
      from = document.createElement('strong')
    from.textContent = author
    item.append(from, document.createTextNode(text))
    log.append(item)
    if (log.childElementCount > 80) log.firstElementChild?.remove()
    log.scrollTop = log.scrollHeight
  }
  function line(r: Room, author: string, text: string) {
    r.lines.push([author, text])
    if (r.lines.length > 80) r.lines.shift()
    if (r === room) append(author, text)
    if (panel.hidden || r !== room) {
      r.unread++
      refresh()
    }
  }
  function select(r: Room) {
    room.draft = draft.value
    room = r
    draft.value = r.draft
    r.unread = 0
    $('groupNotice').textContent = ''
    $('inviteLink').hidden = true
    log.replaceChildren()
    refresh()
    for (const [author, text] of r.lines) append(author, text)
    log.scrollTop = log.scrollHeight
  }
  function close() {
    panel.hidden = true
    roster.replaceChildren()
    trigger.setAttribute('aria-expanded', 'false')
    $('view').focus({ preventScroll: true })
  }
  function open() {
    if (!available()) return
    reset()
    panel.hidden = false
    trigger.setAttribute('aria-expanded', 'true')
    select(room)
    if (!draft.disabled && !matchMedia('(pointer: coarse)').matches) draft.focus()
    else $('closeGroup').focus({ preventScroll: true })
  }
  function setHash() {
    const url = new URL(location.href)
    url.hash = invite ? 'group=' + invite : ''
    history.replaceState(history.state, '', url)
  }
  function disconnect(r: Room) {
    r.channel?.leave()
    r.channel = undefined
    if (r === room) draft.value = ''
    Object.assign(r, empty())
  }
  let refreshQueued = false
  function scheduleRefresh() {
    if (refreshQueued) return
    refreshQueued = true
    requestAnimationFrame(() => {
      refreshQueued = false
      refresh()
    })
  }
  function join(r: Room, token = '') {
    if (r.channel || solo) return
    r.channel = connect(token, () => name, {
      spot,
      refresh: scheduleRefresh,
      status(s) {
        r.status = s
        refresh()
      },
      chat(p, text) {
        if (muted.has(p.id)) return
        line(r, p.name === name ? p.name + ' · ' + p.id.slice(0, 4) : p.name, text)
      },
      game(packet) { for (const listener of horseListeners) listener(packet) },
    })
    refresh()
  }
  trigger.onclick = () => (panel.hidden ? open() : close())
  $('closeGroup').onclick = close
  $('worldTab').onclick = () => select(world)
  $('groupTab').onclick = () => select(party)
  $('leaveGroup').onclick = $('startOwn').onclick = () => {
    disconnect(party)
    invite = ''
    setHash()
    select(party)
  }
  $('offline').onclick = () => {
    if (!crypto.subtle) {
      $('groupStatus').textContent = 'Open the HTTPS site or localhost to play online.'
      return
    }
    solo = !solo
    preference('solo', solo ? 'yes' : 'no')
    if (solo) {
      disconnect(world)
      disconnect(party)
      muted.clear()
      invite = ''
      setHash()
    } else join(world)
    select(solo || !invite ? world : party)
  }
  $('profile').onsubmit = (e) => {
    e.preventDefault()
    const newName = clean(nick.value, 20)
    if (!newName || !validDisplayName(newName)) {
      nick.value = name
      nick.setCustomValidity(newName ? 'Please choose a name without profanity.' : 'Enter a name.')
      nick.select()
      return
    }
    nick.setCustomValidity('')
    nick.value = name = newName
    preference('name', name)
    void world.channel?.rename()
    void party.channel?.rename()
    refresh()
    if (!draft.disabled) draft.focus()
  }
  $('joinButton').onclick = () => {
    if (solo) return
    invite = invite || newInvite()
    setHash()
    join(party, invite)
    select(party)
  }
  copy.onclick = async () => {
    const text = location.origin + location.pathname + '#group=' + invite
    const field = $<HTMLInputElement>('inviteLink')
    try {
      await navigator.clipboard.writeText(text)
      copy.textContent = 'Copied'
      setTimeout(() => (copy.textContent = 'Copy invite'), 1800)
    } catch {
      field.hidden = false
      field.value = text
      field.select()
    }
  }
  $('groupComposer').onsubmit = async (e) => {
    e.preventDefault()
    const r = room,
      text = clean(draft.value, 280),
      conn = r.channel
    if (!conn || !text || send.disabled) return
    if (performance.now() < cooldown) {
      $('groupNotice').textContent = 'Wait a moment before sending again.'
      return
    }
    cooldown = performance.now() + 900
    draft.value = ''
    draft.focus()
    $('groupNotice').textContent = ''
    const ok = await conn.chat(text)
    if (r.channel !== conn) return
    if (ok) line(r, 'You', text)
    else if (room === r) {
      if (!draft.value) draft.value = text
      $('groupNotice').textContent = 'Message failed. Try again.'
    }
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (document.querySelector('dialog[open]')) return
      if (!panel.hidden) {
        e.stopPropagation()
        if (e.key === 'Escape') {
          e.preventDefault()
          close()
        }
      } else if (
        e.key === 'Enter' &&
        available() &&
        (e.target === document.body || e.target === $('view')) &&
        !e.repeat
      ) {
        e.preventDefault()
        e.stopPropagation()
        open()
      }
    },
    true,
  )
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (!panel.hidden && !panel.contains(e.target as Node) && !trigger.contains(e.target as Node)) close()
    },
    true,
  )
  window.addEventListener('focusin', (e) => {
    if (!panel.hidden && !panel.contains(e.target as Node) && e.target !== trigger) close()
  })
  window.addEventListener('hashchange', () => {
    const next = readInvite()
    if (next !== invite) {
      disconnect(party)
      invite = next
      select(next && !solo ? party : world)
      if (invite) open()
    }
  })
  window.addEventListener('pagehide', () => {
    disconnect(world)
    disconnect(party)
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      join(world)
      select(world)
    }
  })
  join(world)
  refresh()
  if (invite) {
    select(solo ? world : party)
    open()
  }
  const broadcast = () => { void world.channel?.turn() }
  let shown = false
  function update(dt: number, scene: Scene, camera: PerspectiveCamera, compact: boolean) {
    match.sync(world.status === 'online' && !!world.channel, world.channel?.peers.values() ?? [], broadcast)
    if (world.channel?.peers.size || shown) render(dt, scene, camera, spot(), world.channel?.peers, compact)
    shown = !!world.channel?.peers.size
  }
  return {
    update,
    horseTransport: () => ({
      playerId: world.channel?.id,
      send: (packet: unknown) => world.channel?.game(packet) ?? Promise.resolve(false),
      subscribe: (listener: (packet: unknown) => void) => {
        horseListeners.add(listener)
        return () => horseListeners.delete(listener)
      },
    }),
    profile: () => ({ name, online: !solo && world.status === 'online' }),
    worldPlayers: () => world.status === 'online' ? world.channel?.peers.values() : undefined,
  }
}
