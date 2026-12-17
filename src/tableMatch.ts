// Repeated presence snapshots carry a compact turn log. A missed packet or
// reordered frame is harmless: both seats rebuild the same game from scratch.
export type Table = 'biz' | 'bags' | 'pool'
export const poolLimit = 40
const cap = (kind: Table) => (kind === 'pool' ? poolLimit : kind === 'biz' ? 48 : 8)
function allowedMove(kind: Table, n: number) {
  if (!Number.isInteger(n)) return false
  if (kind === 'pool') return n >= 0 && n < 65536 * 100 && n % 100 >= 2
  return kind === 'biz' ? n >= 8 && n <= 100 : n >= 0 && n < 1000000
}
export type Seat = {
  kind: Table
  token: string
  against: string
  moves: number[]
  table?: number
  round?: number
  ready?: boolean
}
const validToken = (s: unknown) => typeof s === 'string' && /^[a-f0-9]{16}$/.test(s)
export function readSeat(s?: Seat): Seat | undefined {
  if (
    !s ||
    (s.kind !== 'biz' && s.kind !== 'bags' && s.kind !== 'pool') ||
    (s.kind === 'pool' &&
      (!Number.isInteger(s.table) ||
        s.table! < 1 ||
        s.table! > 6 ||
        !Number.isSafeInteger(s.round) ||
        s.round! < 0 ||
        (s.ready !== undefined && s.ready !== true) ||
        (!s.against && (s.moves?.length || s.ready || s.round)))) ||
    !validToken(s.token) ||
    (s.against !== '' && (!validToken(s.against) || s.against === s.token)) ||
    !Array.isArray(s.moves) ||
    s.moves.length > cap(s.kind) ||
    !s.moves.every((n) => allowedMove(s.kind, n))
  )
    return
  return {
    kind: s.kind,
    token: s.token,
    against: s.against,
    moves: s.moves.slice(),
    ...(s.kind === 'pool' ? { table: s.table, round: s.round, ready: s.ready } : {}),
  }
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
    const second = this.seat && this.seat.token > this.seat.against
    // Change the break on each agreed rematch.
    return !!second !== !!((this.seat?.round ?? 0) % 2) ? 1 : 0
  }
  get turn() {
    return this.playing && this.seat!.moves.length % 2 === this.side
  }
  get moves() {
    return this.seat?.moves ?? []
  }
  start(kind: Table, table?: number) {
    if (!this.online || (kind === 'pool' && (!Number.isInteger(table) || table! < 1 || table! > 6))) return
    this.clear()
    this.notice = 'Waiting for another player…'
    this.seat = {
      kind,
      token: crypto.randomUUID().replaceAll('-', '').slice(-16),
      against: '',
      moves: [],
      ...(kind === 'pool' ? { table, round: 0 } : {}),
    }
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
  rematch() {
    const s = this.seat
    if (!this.playing || s?.kind !== 'pool' || s.ready) return
    s.ready = true
    this.notify()
  }
  play(value: number) {
    if (
      !this.turn ||
      this.seat!.ready ||
      this.moves.length >= cap(this.seat!.kind) ||
      !allowedMove(this.seat!.kind, value)
    )
      return false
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
    const eligible = [...peers].filter(
      (p) => p.seat?.kind === s.kind && p.seat.token !== s.token && p.seat.table === s.table,
    )
    if (s.kind === 'pool' && eligible.length >= 2) {
      // If two pairs claim the same vacant table before their updates cross,
      // all four clients resolve the tie by the same ordering of seat tokens.
      const own = s.against && s.against < s.token ? s.against : s.token
      for (const { seat } of eligible) {
        if (!seat?.against || seat.token > seat.against || (this.paired && seat.token > own)) continue
        if (eligible.some(({ seat: q }) => q?.token === seat.against && q.against === seat.token))
          return this.clear('Table in use')
      }
    }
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
    if (s.kind === 'pool') {
      // Both seats must consent. The second acknowledgement can arrive as
      // the new round, even when a presence packet overtakes a broadcast.
      const peer = p.seat!
      if (s.ready && ((peer.ready && peer.round === s.round) || peer.round === s.round! + 1)) {
        s.round = s.round! + 1
        s.moves = []
        delete s.ready
        notify()
      }
      if (peer.round !== s.round) return
    }
    const other = p.seat!.moves
    // Accept exactly the other seat's next throw/pour, never a rewritten past.
    if (!this.turn && other.length === s.moves.length + 1 && s.moves.every((n, i) => other[i] === n)) {
      s.moves.push(other.at(-1)!)
      notify()
    }
  }
}
export const match = new TableMatch()
