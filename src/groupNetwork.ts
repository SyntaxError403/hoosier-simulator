import { readSeat, type Seat } from './tableMatch'
import type { RealtimeChannel } from '@supabase/supabase-js'

export type Spot = {
  x: number
  y: number
  z: number
  yaw: number
  look?: number
  pose?: 'read'|'dance'
  seat?: Seat
  space: 'nicks' | 'union' | 'dorm' | 'campus' | 'office' | 'hall' | 'pub' | 'busy'
  place: string
  riding?: boolean
}
export type Member = Spot & { id: string; name: string; seen: number; seq: number; spoke: number }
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
function validate(p: Packet): Packet | undefined {
  if (
    !p ||
    typeof p.id !== 'string' ||
    !/^[-a-f0-9]{36}$/.test(p.id) ||
    typeof p.name !== 'string' ||
    !clean(p.name, 20) ||
    typeof p.place !== 'string' ||
    !Number.isSafeInteger(p.seq) ||
    p.seq < 1 ||
    !Number.isSafeInteger(p.at) ||
    Math.abs(Date.now() - p.at) > 120000 ||
    !['hello', 'chat', 'move', 'leave'].includes(p.type) ||
    !['nicks','union','dorm','campus', 'office', 'hall', 'pub', 'busy'].includes(p.space) ||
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
  return {
    ...p,
    seat: readSeat(p.seat),
    look: Number.isInteger(p.look) && p.look! >= 0 && p.look! < 6 ? p.look : undefined,
    pose: p.pose === 'read' || p.pose === 'dance' ? p.pose : undefined,
    riding: p.space === 'campus' && p.riding === true,
    name: clean(p.name, 20),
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
  async function send(type: Packet['type'], text?: string) {
    if (!channel || !cipher || !online || closed) return false
    try {
      const body = await cipher.seal(packet(type, text))
      if (!channel || !online || (closed && type !== 'leave')) return false
      return (await channel.send({ type: 'broadcast', event: 'group', payload: { body } })) === 'ok'
    } catch {
      return false
    }
  }
  async function receive(body: unknown) {
    if (!cipher || closed) return
    const p = await cipher.open(body)
    if (closed || !p || p.id === id) return
    const prev = peers.get(p.id)
    if (prev && prev.seq >= p.seq) return
    if (p.type === 'leave') {
      if (peers.delete(p.id)) h.refresh()
      return
    }
    if (!prev && peers.size >= (invite ? 16 : 96)) return
    const now = performance.now()
    const member = { ...p, seen: now, spoke: prev?.spoke ?? -Infinity }
    peers.set(p.id, member)
    if (!prev || prev.name !== p.name || prev.place !== p.place || prev.space !== p.space) h.refresh()
    if (p.type === 'hello' && now - lastReply > 350) {
      lastReply = now
      void send('move')
    }
    if (p.type === 'chat' && now - member.spoke > 650) {
      member.spoke = now
      h.chat(member, p.text!)
    }
  }
  const timer = window.setInterval(() => {
    const now = performance.now()
    let changed = false
    for (const [id, p] of peers)
      if (now - p.seen > 18000) {
        peers.delete(id)
        changed = true
      }
    if (changed) h.refresh()
    if (!online || closed || sending) return
    const d = now - lastSent
    // Pace movement to audience size. Invites share the same world avatar,
    // so only the public channel needs to stream live movement.
    if (d < Math.min(4600, Math.max(195, peers.size * (peers.size + 1) * 14))) return
    const snapshot = JSON.stringify(h.spot())
    if (d < 4800 && (invite || !peers.size || previous === snapshot || document.hidden)) return
    previous = snapshot
    lastSent = now
    sending = true
    void send('move').finally(() => (sending = false))
  }, 100)
  async function start() {
    h.status('connecting')
    const [client, room] = await Promise.all([getClient(), invite ? roomCipher(invite) : publicRoom()])
    if (closed) return
    cipher = room
    channel = client.channel(room.topic, { config: { broadcast: { ack: true, self: false } } })
    channel
      .on('broadcast', { event: 'group' }, (msg) => {
        void receive(msg.payload?.body)
      })
      .subscribe((status) => {
        if (closed) return
        online = status === 'SUBSCRIBED'
        h.status(online ? 'online' : 'reconnecting')
        if (online) {
          lastSent = performance.now()
          void send('hello')
        }
      })
    cleanup = async () => {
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
    peers,
    rename: () => send('move'),
    chat: (text: string) => send('chat', text),
    leave() {
      if (closed) return
      const done = send('leave')
      closed = true
      clearInterval(timer)
      peers.clear()
      void done.then(() => cleanup()).catch(() => {})
    },
  }
}
