// Repeated presence snapshots carry a compact turn log. A missed packet or
// reordered frame is harmless: both seats rebuild the same game from scratch.
export type Table = 'biz' | 'bags'
export type Seat = { kind: Table; token: string; against: string; moves: number[] }
const validToken = (s: unknown) => typeof s === 'string' && /^[a-f0-9]{16}$/.test(s)
export function readSeat(s?: Seat): Seat | undefined {
  if (
    !s ||
    (s.kind !== 'biz' && s.kind !== 'bags') ||
    !validToken(s.token) ||
    (s.against !== '' && (!validToken(s.against) || s.against === s.token)) ||
    !Array.isArray(s.moves) ||
    s.moves.length > (s.kind === 'biz' ? 48 : 8) ||
    !s.moves.every(
      (n) => Number.isInteger(n) && (s.kind === 'biz' ? n >= 8 && n <= 100 : n >= 0 && n < 1000000),
    )
  )
    return
  return { kind: s.kind, token: s.token, against: s.against, moves: s.moves.slice() }
}

export type Player = { name: string; id: string; seat?: Seat }
export class TableMatch {
  seat?: Seat
  private partner = ''
  private paired = false
  private notify = () => {}
  private online = false
  private until = 0
  notice = ''
  opponent = ''
  get connected() {
    return this.online
  }
  get playing() {
    return !!this.seat && this.paired
  }
  get side() {
    return this.seat && this.seat.token > this.seat.against ? 1 : 0
  }
  get turn() {
    return this.playing && this.seat!.moves.length % 2 === this.side
  }
  get moves() {
    return this.seat?.moves ?? []
  }
  start(kind: Table) {
    if (!this.online) return
    this.clear()
    this.notice = 'Waiting for another player…'
    this.seat = { kind, token: crypto.randomUUID().replaceAll('-', '').slice(-16), against: '', moves: [] }
    this.notify()
  }
  clear(message = '') {
    const live = this.seat
    this.seat = undefined
    this.opponent = this.partner = ''
    this.notice = message
    this.paired = false
    if (live) this.notify()
  }
  play(value: number) {
    if (!this.turn) return false
    this.seat!.moves.push(value)
    this.notify()
    return true
  }
  sync(online: boolean, peers: Iterable<Player>, notify: () => void) {
    this.notify = notify
    this.online = online
    const s = this.seat
    if (!s) return
    if (!online) return this.clear('Connection lost')
    const eligible = [...peers].filter((p) => p.seat?.kind === s.kind && p.seat.token !== s.token)
    if (!this.partner) {
      const p =
        eligible.find((p) => p.seat!.against === s.token) ||
        eligible.filter((p) => !p.seat!.against).sort((a, b) => a.seat!.token.localeCompare(b.seat!.token))[0]
      if (!p) return
      this.partner = p.id
      this.until = performance.now() + 8500
      s.against = p.seat!.token
      notify()
    }
    const p = eligible.find((p) => p.id === this.partner && p.seat!.token === s.against)
    if (!p || p.seat!.against !== s.token) {
      if (this.paired) return this.clear('Opponent left the table')
      if (!p || p.seat!.against || performance.now() > this.until) {
        this.partner = s.against = ''
        notify()
      }
      return
    }
    this.paired = true
    this.notice = ''
    this.opponent = p.name
    const other = p.seat!.moves
    // Accept exactly the other seat's next throw/pour, never a rewritten past.
    if (!this.turn && other.length === s.moves.length + 1 && s.moves.every((n, i) => other[i] === n)) {
      s.moves.push(other.at(-1)!)
      notify()
    }
  }
}
export const match = new TableMatch()
