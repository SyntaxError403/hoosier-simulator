import type { SupabaseClient, RealtimeChannel } from '@supabase/supabase-js'
import type { Spot } from './groupNetwork'

// A visible avatar is at most 68 m away. A slightly wider subscription apron
// leaves time for the next channel to join when riding a scooter.
const cell = 384
const apron = 88
type Location = Pick<Spot, 'space' | 'x' | 'z'>
const index = (x: number) => Math.floor(x / cell + 0.5)
export function movementZone(p: Location) {
  return p.space === 'campus' ? index(p.x) + '.' + index(p.z) : p.space
}
export function watchedZones(p: Location) {
  if (p.space === 'busy') return []
  if (p.space !== 'campus') return [p.space]
  const zones: string[] = []
  for (let i = index(p.x - apron); i <= index(p.x + apron); i++) {
    for (let j = index(p.z - apron); j <= index(p.z + apron); j++) zones.push(i + '.' + j)
  }
  return zones
}

// Use the same presence snapshot at both ends, never the most recent
// (local-only) movement packet. Busy areas split only their fast pose
// traffic. All players still get the roster, table invitations and chat.
export function crowdRoutes(roster: Iterable<Location & { id: string }>) {
  const counts = new Map<string, number>()
  for (const p of roster) {
    for (const key of watchedZones(p)) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return (key: string, id: string) => {
    const count = counts.get(key) ?? 0
    if (count <= 16) return key
    // Stable UUID suffixes keep existing subscriptions across most joins.
    const groups = 2 ** Math.ceil(Math.log2(count / 8))
    return key + '.part.' + (parseInt(id.slice(-8), 16) % groups)
  }
}

const configured = Number(import.meta.env?.VITE_REALTIME_MOTION_BUDGET)
const target = Number.isFinite(configured) && configured > 0 ? configured : 64

// Split an estimated movement budget between senders and their audiences.
// Burst events (chat, name changes, table turns) never wait on this timer.
export function motionDelay(players: number, audience: number) {
  return Math.max(200, Math.ceil((players * Math.max(1, audience) * 1000) / target))
}

// Reserve additional room for player status changes and chat alongside
// movement. Keep rapid table moves off the slower presence path.
export function rosterDelay(players: number) {
  return Math.max(5500, Math.ceil((3000 * players * players) / target))
}

export function motionZones(client: SupabaseClient, topic: string, receive: (body: unknown) => void) {
  const active = new Map<string, { channel: RealtimeChannel; ready: boolean }>()
  const pending = new Set<string>()
  function update(desired: string[]) {
    for (const [key, { channel }] of active) {
      if (desired.includes(key)) continue
      active.delete(key)
      pending.add(key)
      void client
        .removeChannel(channel)
        .catch(() => {})
        .finally(() => pending.delete(key))
    }
    for (const key of desired) {
      if (active.has(key) || pending.has(key)) continue
      const channel = client.channel(topic + '.motion.' + key, {
        config: { broadcast: { ack: true, self: false } },
      })
      const slot = { channel, ready: false }
      active.set(key, slot)
      channel
        .on('broadcast', { event: 'move' }, ({ payload }) => {
          if (active.get(key) === slot) receive(payload?.body)
        })
        .subscribe((status) => {
          slot.ready = status === 'SUBSCRIBED'
        })
    }
  }
  return {
    update,
    sender(key: string) {
      const slot = active.get(key)
      return slot?.ready ? slot.channel : undefined
    },
  }
}
