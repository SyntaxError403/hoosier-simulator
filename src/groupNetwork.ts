import { crowdRoutes, rosterDelay, motionDelay, movementZone, watchedZones, motionZones } from './motionZones'
import { poolAt } from './poolSite'
import { readSeat, type Seat } from './tableMatch'
import type { RealtimeChannel } from '@supabase/supabase-js'

const spaces = ['nicks', 'union', 'dorm', 'media', 'wright', 'read', 'vid', 'bluebird', 'brothers', 'yogis', 'taco', 'sports', 'srsc', 'alley', 'cellar', 'campus', 'office', 'hall', 'pub', 'busy'] as const
export type Spot = {
  x: number
  y: number
  z: number
  yaw: number
  look?: number
  pose?: 'read' | 'dance'
  seat?: Seat
  space: typeof spaces[number]
  place: string
  riding?: boolean
}
export type Member = Spot & {
  id: string
  name: string
  seen: number
  seq: number
  spoke: number
  chatSeq?: number
}
type Packet = Spot & {
  id: string
  name: string
  seq: number
  at: number
  type: 'hello' | 'move' | 'chat' | 'leave'
  text?: string
}
const encoder = new TextEncoder(),
  decoder = new TextDecoder()
function bytes(s: string) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
}
const encode = (b: Uint8Array) => btoa(String.fromCharCode(...b))
export const newInvite = () =>
  encode(crypto.getRandomValues(new Uint8Array(32)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .slice(0, 43)
export const readInvite = () => /^#group=([\w-]{43})$/.exec(location.hash)?.[1] || ''
export function clean(t: string, n: number) {
  return t
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ' ')
    .trim()
    .slice(0, n)
}

// Keep the short denylist centralized so local names and names received over
// multiplayer use the same checks. Normalize common leetspeak before matching.
const nameProfanity = /(?:^|[^a-z0-9])(?:ass(?:hole)?|bastard|bitch(?:es)?|bullshit|cunt|dick(?:head)?|fag(?:got)?s?|fuck(?:er|ing|s)?|motherfucker|nigg(?:a|er)s?|piss|shit(?:head|ty|s)?|slut|whore)(?=$|[^a-z0-9])/i
export function validDisplayName(value: string) {
  const normalized = value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
    .replaceAll('0','o').replaceAll('1','i').replace(/[3]/g,'e').replaceAll('4','a')
    .replaceAll('5','s').replaceAll('7','t').replaceAll('$','s').replaceAll('@','a')
  return !nameProfanity.test(normalized)
}

// The invite is a bearer secret in the URL fragment. Only a digest becomes
// the Realtime topic. Even coordinates and display names travel encrypted.
export async function roomCipher(invite: string) {
  const seed = bytes(invite.replaceAll('-', '+').replaceAll('_', '/'))
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', seed))
  const key = await crypto.subtle.importKey('raw', seed, 'AES-GCM', false, ['encrypt', 'decrypt'])
  return {
    topic: 'iu.v1.' + Array.from(digest, (n) => n.toString(16).padStart(2, '0')).join(''),
    async seal(p: Packet) {
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        encoder.encode(JSON.stringify(p)),
      )
      return encode(iv) + encode(new Uint8Array(encrypted))
    },
    async open(body: unknown): Promise<Packet | undefined> {
      if (typeof body !== 'string' || body.length > 4096 || body.length < 40) return
      try {
        const plain = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: bytes(body.slice(0, 16)) },
          key,
          bytes(body.slice(16)),
        )
        const p = JSON.parse(decoder.decode(plain))
        return validate(p)
      } catch {
        return
      }
    },
  }
}
function validate(p: Packet, presence = false): Packet | undefined {
  if (
    !p ||
    typeof p.id !== 'string' ||
    !/^[-a-f0-9]{36}$/.test(p.id) ||
    typeof p.name !== 'string' ||
    !clean(p.name, 20) ||
    !validDisplayName(clean(p.name,20)) ||
    typeof p.place !== 'string' ||
    !Number.isSafeInteger(p.seq) ||
    p.seq < 1 ||
    !Number.isSafeInteger(p.at) ||
    (!presence && Math.abs(Date.now() - p.at) > 120000) ||
    !['hello', 'chat', 'move', 'leave'].includes(p.type) ||
    !spaces.includes(p.space) ||
    ![p.x, p.y, p.z, p.yaw].every(Number.isFinite) ||
    Math.abs(p.y) > 200 ||
    Math.abs(p.yaw) > 7 ||
    p.x < -1102 ||
    p.x > 2852 ||
    p.z < -2602 ||
    p.z > 552 ||
    (p.type === 'chat' && (typeof p.text !== 'string' || !clean(p.text, 280)))
  )
    return
  const seat = readSeat(p.seat)
  const wrongTable = seat?.kind === 'pool' && (p.space !== 'vid' || poolAt(p.x,p.y,p.z) !== seat.table)
  return {
    type: p.type,
    id: p.id,
    seq: p.seq,
    at: p.at,
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: p.yaw,
    space: p.space,
    seat: wrongTable ? undefined : seat,
    look: Number.isInteger(p.look) && p.look! >= 0 && p.look! < 6 ? p.look : undefined,
    pose: p.pose === 'read' || p.pose === 'dance' ? p.pose : undefined,
    riding: p.space === 'campus' && p.riding === true,
    name: validDisplayName(clean(p.name,20)) ? clean(p.name, 20) : 'Hoosier',
    place: clean(p.place, 48),
    text: p.type === 'chat' ? clean(p.text!, 280) : undefined,
  }
}
// The public realm is intentionally discoverable. A separate namespace keeps
// local development and automated test clients out of the live world.
function publicRoom() {
  const namespace = new URLSearchParams(location.search).get('studyRealm')
  const id = namespace && /^[a-f0-9]{16}$/.test(namespace) ? 'test.' + namespace : location.host
  return {
    topic: 'campus.world.v1.' + id,
    async seal(packet: Packet) {
      return JSON.stringify(packet)
    },
    async open(body: unknown) {
      if (typeof body !== 'string' || body.length > 2600) return
      try {
        return validate(JSON.parse(body))
      } catch {
        return
      }
    },
  }
}
export type Status = 'connecting' | 'online' | 'reconnecting' | 'unavailable'
type Hooks = {
  spot: () => Spot
  status: (s: Status) => void
  refresh: () => void
  chat: (member: Member, text: string) => void
  game?: (packet: unknown) => void
}
export const realtimeConfigured = !!(
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.startsWith('sb_publishable_')
)
let shared: Promise<import('@supabase/supabase-js').SupabaseClient> | undefined
export function getClient() {
  const url = import.meta.env.VITE_SUPABASE_URL,
    key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!realtimeConfigured) throw Error('Missing public settings')
  shared ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    }),
  )
  return shared
}
export function connect(invite: string, name: () => string, h: Hooks) {
  const peers = new Map<string, Member>(),
    id = crypto.randomUUID()
  let channel: RealtimeChannel | undefined, cipher: Awaited<ReturnType<typeof roomCipher>> | undefined
  let regions: ReturnType<typeof motionZones> | undefined
  let published: Packet | undefined,
    trackedAt = -Infinity,
    nextZoneCheck = 0,
    tracking = false
  let live = new Set<string>()
  let route = crowdRoutes([])
  function subscribeHere(spot: Spot) {
    regions?.update(watchedZones(spot).map((key) => route(key, id)))
  }
  let seq = 0,
    closed = false,
    online = false,
    lastSent = 0,
    previous = '',
    lastReply = -Infinity,
    sending = false
  const packet = (type: Packet['type'], text?: string): Packet => ({
    ...h.spot(),
    id,
    name: name(),
    type,
    seq: ++seq,
    at: Date.now(),
    text,
  })
  async function send(type: Packet['type'], text?: string, zone?: RealtimeChannel) {
    if (!channel || !cipher || !online || closed) return false
    try {
      const body = await cipher.seal(packet(type, text))
      if (!channel || !online || (closed && type !== 'leave')) return false
      return (
        (await (zone ?? channel).send({
          type: 'broadcast',
          event: zone ? 'move' : 'group',
          payload: { body },
        })) === 'ok'
      )
    } catch {
      return false
    }
  }
  async function receive(body: unknown, motion = false) {
    if (!cipher || closed) return
    const p = await cipher.open(body)
    if (closed || !p || p.id === id || (motion && p.type !== 'move')) return
    accept(p)
  }
  function accept(p: Packet) {
    const prev = peers.get(p.id)
    // Movement and chat arrive on different channels. A newer position
    // must not discard a chat message or be overwritten by its older pose.
    if (prev && prev.seq >= p.seq) {
      if (p.type === 'chat') message(prev, p)
      return
    }
    if (p.type === 'leave') {
      if (peers.delete(p.id)) h.refresh()
      return
    }
    if (!prev && peers.size >= (invite ? 16 : 256)) return
    const now = performance.now()
    const member = { ...p, seen: now, spoke: prev?.spoke ?? -Infinity, chatSeq: prev?.chatSeq ?? 0 }
    peers.set(p.id, member)
    if (!prev || prev.name !== p.name || prev.place !== p.place || prev.space !== p.space) h.refresh()
    if (
      !invite &&
      prev &&
      movementZone(prev) !== movementZone(p) &&
      watchedZones(p).includes(movementZone(h.spot()))
    )
      previous = ''
    if (invite && p.type === 'hello' && now - lastReply > 350) {
      lastReply = now
      void send('move')
    }
    if (p.type === 'chat') message(member, p)
  }
  function message(member: Member, p: Packet) {
    if (p.seq <= (member.chatSeq ?? 0)) return
    member.chatSeq = p.seq
    const now = performance.now()
    if (now - member.spoke > 650) {
      member.spoke = now
      h.chat(member, p.text!)
    }
  }
  // Public presence is a server-maintained roster. One join no longer asks
  // the whole world to rebroadcast. Only a coarse location, never chat, is
  // retained for late joiners until this connection leaves.
  function syncRoster() {
    if (!channel || closed || invite) return
    const next = new Set<string>()
    const state = channel.presenceState<{ player: Packet }>()
    const keyHere = movementZone(h.spot())
    const roster: Packet[] = []
    let joined = false
    for (const [key, items] of Object.entries(state)) {
      const p = validate(items[0]?.player, true)
      if (!p || key !== p.id || p.type !== 'move') continue
      roster.push(p)
      if (key === id) continue
      next.add(key)
      const last = peers.get(key)
      if (
        watchedZones(p).includes(keyHere) &&
        (!live.has(key) || !last || !watchedZones(last).includes(keyHere))
      )
        joined = true
      accept(p)
    }
    let changed = false
    for (const key of live) if (!next.has(key) && peers.delete(key)) changed = true
    live = next
    const before = route(keyHere, id)
    route = crowdRoutes(roster)
    if (joined || route(keyHere, id) !== before) previous = ''
    if (changed) h.refresh()
  }
  async function track() {
    if (!channel || closed || !online || invite) return
    if (tracking) return
    const p = packet('move')
    p.seat = readSeat(p.seat)
    tracking = true
    trackedAt = performance.now()
    try {
      const result = await channel.track({ player: p })
      if (result === 'ok') published = p
    } catch {
      // Retry in the normal roster cadence. The game still works offline.
    } finally {
      tracking = false
    }
  }
  const timer = window.setInterval(() => {
    const now = performance.now()
    let changed = false
    for (const [key, p] of peers)
      if (!live.has(key) && now - p.seen > 18000) {
        peers.delete(key)
        changed = true
      }
    if (changed) h.refresh()
    if (!online || closed || sending || document.hidden) return
    const elapsed = now - lastSent
    if (invite) {
      // Invite channels remain encrypted, including their membership.
      if (elapsed < 6000) return
    } else {
      const spot = h.spot()
      if (now >= nextZoneCheck) {
        subscribeHere(spot)
        nextZoneCheck = now + 450
      }
      const far =
        !published ||
        spot.space !== published.space ||
        Math.hypot(spot.x - published.x, spot.z - published.z) > 48
      // Presence has its own low per-client quota. Coalesce roster changes,
      // including multiple table turns, and keep the snapshot immutable.
      if (
        !tracking &&
        now - trackedAt > rosterDelay(live.size + 1) &&
        (far ||
          published?.place !== spot.place ||
          published?.name !== name() ||
          published?.seat?.token !== spot.seat?.token ||
          published?.seat?.against !== spot.seat?.against ||
          published?.seat?.round !== spot.seat?.round ||
          published?.seat?.ready !== spot.seat?.ready ||
          published?.seat?.moves.length !== spot.seat?.moves.length)
      )
        void track()
      if (spot.space === 'busy' || !peers.size || elapsed < 195) return
      const key = movementZone(spot)
      const snapshot = JSON.stringify(spot)
      if (snapshot === previous) return
      const local = route(key, id)
      const zone = regions?.sender(local)
      if (!zone) return
      let audience = 1
      for (const p of peers.values())
        if (route(key, p.id) === local && watchedZones(p).includes(key)) audience++
      if (elapsed + 5 < motionDelay(live.size + 1, audience)) return
      lastSent = now
      sending = true
      previous = snapshot
      void send('move', undefined, zone)
        .then((ok) => {
          if (!ok) previous = ''
        })
        .finally(() => {
          sending = false
        })
      return
    }
    lastSent = now
    sending = true
    void send('move').finally(() => {
      sending = false
    })
  }, 100)
  async function start() {
    h.status('connecting')
    const [client, room] = await Promise.all([getClient(), invite ? roomCipher(invite) : publicRoom()])
    if (closed) return
    cipher = room
    channel = client.channel(room.topic, {
      config: {
        broadcast: { ack: true, self: false },
        ...(!invite ? { presence: { key: id, enabled: true } } : {}),
      },
    })
    if (!invite) {
      regions = motionZones(client, room.topic, (body) => void receive(body, true))
      channel.on('presence', { event: 'sync' }, syncRoster)
    }
    channel
      .on('broadcast', { event: 'group' }, (msg) => {
        void receive(msg.payload?.body)
      })
    .on('broadcast', { event: 'horse' }, (msg) => {
      if (!invite) h.game?.(msg.payload?.packet)
    })
      .subscribe((status) => {
        if (closed) return
        online = status === 'SUBSCRIBED'
        h.status(online ? 'online' : 'reconnecting')
        if (online) {
          lastSent = performance.now()
          if (invite) void send('hello')
          else {
            previous = ''
            subscribeHere(h.spot())
            void track()
          }
        }
      })
    cleanup = async () => {
      regions?.update([])
      if (channel) await client.removeChannel(channel)
    }
  }
  let cleanup = async () => {}
  void start().catch((e) => {
    clearInterval(timer)
    console.warn('Group connection unavailable', e?.message)
    if (!closed) h.status('unavailable')
  })
  return {
    id,
    peers,
    game(packet: unknown) {
      if (!channel || !online || closed || invite) return Promise.resolve(false)
      try {
        return channel.send({ type: 'broadcast', event: 'horse', payload: { packet } }).then((result) => result === 'ok').catch(() => false)
      } catch { return Promise.resolve(false) }
    },
    rename: () => send('move'),
    turn: () => {
      // Announce an open or vacated seat to the world. Once paired,
      // use a single shared local channel if possible. At crowded tables
      // always keep turns on the world channel across movement groups.
      const spot = h.spot()
      const key = movementZone(spot)
      const local =
        spot.seat?.against && spot.seat.moves.length && route(key, id) === key
          ? regions?.sender(key)
          : undefined
      return send('move', undefined, local)
    },
    chat: (text: string) => send('chat', text),
    leave() {
      if (closed) return
      const done = invite ? send('leave') : Promise.resolve(true)
      closed = true
      clearInterval(timer)
      peers.clear()
      void done.then(() => cleanup()).catch(() => {})
    },
  }
}
