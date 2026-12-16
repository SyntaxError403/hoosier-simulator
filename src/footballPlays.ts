import { yard } from './kickingPhysics'

// The game uses a common clock so visitors see the same snap. Each drive is
// a sequence of designed plays. All distances in the playbook are in yards.
type Call = 'sweep' | 'pass' | 'incomplete'
type Play = {
  call: Call
  gain: number
  home: boolean
  quarter: number
  down: number
  at: number
  sticks: number
  side: number
  dir: number
  score: number[]
  td: boolean
  turnover: boolean
  catchAt: number
  receiver: number
}
export const snap = 1.65
export const release = snap + 1.95
export const handoff = snap + 0.87
export const whistle = 6.44
export const playLength = 12
const drives = [
  [5, 16, 0, 8, 12, 24, 10],
  [13, 4, 0, 3, 0],
  [19, 6, 11, 4, 5],
  [8, 14, 0, 16, 7, 11, 12, 7],
  [22, 0, 7, 9, 15, 5, 17],
  [6, 11, 5, 8, 19, 0, 18, 8],
  [14, 7, 18, 0, 12, 5, 19],
  [5, 20, 7, 9, 14, 0, 8, 12],
]
const plays: Play[] = []
const score = [0, 0]
let start = 25
for (const [drive, gains] of drives.entries()) {
  const home = drive % 2 === 0
  let at = start,
    down = 1,
    sticks = Math.min(100, at + 10)
  for (const value of gains) {
    const gain = Math.min(100 - at, value)
    const call = gain === 0 ? 'incomplete' : value <= 9 ? 'sweep' : 'pass'
    const td = at + gain === 100,
      turnover = down === 4 && at + gain < sticks
    const side = (plays.length * 7 + drive) % 5 < 3 ? -1 : 1
    const receiver = call === 'sweep' ? 6 : side < 0 ? 7 : 8
    const catchAt = release + 0.88 + (gain || 16) * 0.021
    plays.push({
      call,
      gain,
      side,
      home,
      quarter: 1 + Math.floor(drive / 2),
      down,
      at,
      sticks,
      dir: home ? -1 : 1,
      score: score.slice(),
      td,
      turnover,
      catchAt,
      receiver,
    })
    at += gain
    if (td || turnover) {
      // Skip the conversion and kickoff between possessions.
      if (td) score[home ? 0 : 1] += 7
      start = td ? 25 : 100 - at
      break
    }
    if (at >= sticks) {
      down = 1
      sticks = Math.min(100, at + 10)
    } else down++
  }
}
export const gameLength = plays.length * playLength
const quarters = [1, 2, 3, 4].map((q) => {
  const first = plays.findIndex((p) => p.quarter === q)
  return { first, count: plays.filter((p) => p.quarter === q).length }
})
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const frac = (t: number) => Math.max(0, Math.min(1, t))
const smooth = (t: number) => frac(t) ** 2 * (3 - 2 * frac(t))
const fade = (t: number, a: number, b: number) => smooth((t - a) / (b - a))
const glide = (t: number, a: number, b: number) => {
  const k = frac((t - a) / (b - a))
  return k * 0.69 + smooth(k) * 0.31
}
type Point = [number, number]
const formation: Point[] = [
  [-3.05, -0.68],
  [-1.54, -0.66],
  [0, -0.52],
  [1.54, -0.66],
  [3.05, -0.68],
  [0, -4.15],
  [1.58, -4.6],
  [-18, -0.42],
  [17, -0.5],
  [-10, -1.52],
  [4.57, -0.67],
  [-3.62, 0.69],
  [-1.22, 0.72],
  [1.31, 0.66],
  [3.4, 0.69],
  [-4.1, 4.1],
  [1.3, 4.67],
  [7.1, 6.3],
  [-18, 3],
  [17, 3.6],
  [-10, 3.4],
  [-1.25, 12.1],
]
const los = (p: Play) => p.dir * (p.at - 50) * yard
function initial(p: Play, i: number): Point {
  const [x, f] = formation[i]
  return [i === 6 ? -p.side * x : i === 9 || i === 10 || i === 17 || i === 20 ? -p.side * x : x, f]
}
const offensive = (p: Play, i: number) => (p.home ? i : i < 11 ? i + 11 : i - 11)
// Motion in local field metres, relative to the line of scrimmage. The
// receiver breaks out towards the boundary, the safeties take pursuit angles.
function route(p: Play, i: number, t: number): Point {
  const [x, f] = initial(p, i)
  if (t <= snap) return [x, f]
  const action = glide(t, snap, whistle),
    side = p.side
  const run = p.call === 'sweep'
  const finish = p.gain * yard
  const width = side * (run ? 10 + (p.at % 6) : 19 + (p.at % 3))
  const depth = (p.gain || 16) * yard
  const target = depth - (p.gain ? Math.min(4.4, depth * 0.28) : 0)
  if (i < 5 || (i >= 11 && i < 15)) {
    const onLine = i < 5
    const burst = fade(t, snap, snap + 0.55)
    const pocket = (run ? 1.77 : -1.58) * action
    return [
      x + (run ? side * 1.65 : Math.sign(x) * 1.02) * action + Math.sin(i * 9 + t * 3) * 0.13 * burst,
      mix(f, onLine ? -0.38 : 0.37, burst) + pocket + 0.14 * Math.sin(i + t * 4) * burst,
    ]
  }
  if (i === 5)
    return [
      side * (run ? -0.57 : -1.24) * fade(t, snap, snap + 1.53),
      f - (run ? 0.45 : 1.9) * fade(t, snap, release) + fade(t, release, whistle),
    ]
  if (i === 6) {
    if (!run) return [mix(x, side * 6.9, action), mix(f, 2.4, action)]
    const step = glide(t, snap, handoff)
    const sweep = glide(t, handoff, whistle)
    return [mix(x, -side * 0.16, step) + width * sweep, mix(f, -4.32, step) + (finish + 4.32) * sweep ** 1.26]
  }
  const primary = !run && (i === p.receiver || i === p.receiver + 11)
  if (primary) {
    const back = i >= 11
    const stem = glide(t, snap, p.catchAt)
    const after = glide(t, p.catchAt, whistle)
    const onTop = p.call === 'incomplete' || p.td
    const gap = back ? (onTop ? 2.45 : 0.57) : 0
    return [
      mix(x, width, glide(t, snap + 0.88, p.catchAt)) -
        side * (back ? 1.72 * stem + after * (gap - 1.72) : 0),
      mix(f, target, stem) +
        (back ? 1.13 * stem - 0.86 * after : 0) +
        (p.gain ? finish - target : 3.4) * after,
    ]
  }
  if (i === 15 || i === 16 || i === 17 || i === 21) {
    const chase = run ? i === (side < 0 ? 15 : 17) : i === 21
    const read = fade(t, snap, snap + 0.99)
    const pursue = glide(t, snap + 0.86, whistle)
    const offset = chase ? (p.td ? 2.47 : 0.38) : i === 21 ? 3.1 : i === 16 ? 6.65 : i === 17 ? 14 : 10
    return [
      mix(x, width - side * offset, pursue),
      mix(
        f + (run ? -1.7 : 1.5) * read,
        depth + (chase ? (p.td ? -1.6 : 0.6) : i === 21 ? 3 : i === 16 ? -0.28 : -2.5),
        pursue,
      ),
    ]
  }
  const slot = i === 9 || i === 20
  const b = i >= 11
  const cut = glide(t, snap + 1.36, whistle)
  return [
    x + (slot ? -side * 11.7 : i === 10 ? -side * 4 : side * 3.4) * cut + (b ? 0.72 * side * action : 0),
    mix(f, Math.min((100 - p.at) * yard + 3, slot ? 12.2 : i === 10 ? 7.8 : 17.2) + (b ? 1.2 : 0), action),
  ]
}

function position(p: Play, next: Play, id: number, t: number): Point {
  const i = offensive(p, id)
  const [x, f] = route(p, i, Math.min(whistle, t))
  const z = los(p) + f * p.dir
  if (t <= whistle + 0.67) return [x, z]
  const [u, v] = initial(next, offensive(next, id))
  const jog = glide(t, whistle + 0.67 + (id % 5) * 0.097, playLength - 0.38 + (id % 3) * 0.14)
  return [mix(x, u, jog), mix(z, los(next) + v * next.dir, jog)]
}
export function gameAt(seconds: number) {
  const time = ((seconds % gameLength) + gameLength) % gameLength
  const index = Math.floor(time / playLength)
  const p = plays[index],
    next = plays[(index + 1) % plays.length],
    t = time - index * playLength
  const run = p.call === 'sweep',
    miss = p.call === 'incomplete'
  const dead = t >= whistle
  const result = dead
    ? p.td
      ? 'Touchdown'
      : p.turnover
        ? 'Turnover on downs'
        : miss
          ? 'Incomplete'
          : p.at + p.gain >= p.sticks
            ? 'First down'
            : p.gain + ' yd gain'
    : ''
  const resultOver = t > whistle + 2.14
  const final = resultOver && index === plays.length - 1
  const shown = resultOver && !final ? next : p
  const points = p.score.slice()
  if (p.td && dead) points[p.home ? 0 : 1] += t < whistle + 1.38 ? 6 : 7
  const q = quarters[p.quarter - 1]
  const clock = final ? 0 : Math.max(1, Math.ceil(900 * (1 - (index - q.first + t / playLength) / q.count)))
  const qb = offensive(p, 5),
    target = offensive(p, p.receiver)
  const center = los(p)
  const stance = 1 - fade(t, snap, snap + 0.46) + fade(t, playLength - 0.58, playLength)
  const players = formation.map((_, id) => {
    const i = offensive(p, id)
    const [x, z] = position(p, next, id, t)
    const [u, v] = position(p, next, id, Math.max(0, t - 0.045))
    const [a, b] = position(p, next, id, Math.min(playLength, t + 0.045))
    const speed = Math.hypot(a - u, b - v) / 0.09
    const lineman = i < 5 || (i >= 11 && i < 15)
    const offense = i < 11
    const face = p.dir * (offense ? 1 : -1)
    const jogging = t > whistle + 0.69 && t < playLength - 0.12
    const takingSnap = !run && i === 5 && t < release + 0.35
    const engaged = lineman && t > snap && !dead
    const facingForward = !jogging && (lineman || takingSnap || t < snap + 0.1)
    const yaw =
      facingForward || speed < 0.23
        ? Math.atan2(-x * (lineman ? 0.025 : 0.049), face)
        : Math.atan2(a - u, b - v)
    const wrap =
      !p.td &&
      !miss &&
      (id === target || i === (run ? (p.side < 0 ? 15 : 17) : 21) || (!run && i === p.receiver + 11))
    const down = wrap
      ? fade(t, whistle - 0.19, whistle + 0.33) * (1 - fade(t, whistle + 0.48, whistle + 1.13))
      : 0
    const raising =
      id === target && !run
        ? fade(t, p.catchAt - 0.51, p.catchAt - 0.09) * (1 - fade(t, p.catchAt + 0.02, p.catchAt + 0.41))
        : 0
    const throwArm =
      i === 5 && !run
        ? fade(t, release - 0.58, release - 0.2) * (1 - fade(t, release + 0.01, release + 0.3))
        : 0
    const holding =
      (id === qb && t >= snap + 0.25 && t < (run ? handoff : release)) ||
      (id === target && !miss && t >= (run ? handoff : p.catchAt) && t < whistle + 0.57)
    const celebrate =
      p.td && dead && i < 11
        ? fade(t, whistle, whistle + 0.38) * (1 - fade(t, whistle + 0.7, whistle + 1.33))
        : 0
    return {
      id,
      x,
      z,
      yaw,
      speed,
      down,
      raising,
      throwArm,
      holding,
      celebrate,
      engaged,
      crouch: stance * (lineman ? 1 : i === 5 ? 0.16 : 0.42),
      lineman,
    }
  })
  const passer = players[qb],
    receiver = players[target]
  const flight = frac((t - release) / (p.catchAt - release))
  const snapTravel = fade(t, snap, snap + 0.29)
  const transfer = run ? fade(t, handoff - 0.28, handoff + 0.04) : flight
  const air = !run && t >= release && t < p.catchAt
  const missed = miss && flight === 1
  const [catchX, catchF] = route(p, p.receiver, p.catchAt)
  const direct = run || (!miss && flight === 1)
  const aimX = direct ? receiver.x : catchX + (miss ? p.side * 2.22 : 0)
  const aimZ = direct ? receiver.z : center + catchF * p.dir
  const toss = run ? 0 : 4 * flight * (1 - flight) * (2.4 + p.gain * 0.079)
  const lift = fade(t, release - 0.4, release)
  const fall = missed ? frac((t - p.catchAt) / 0.52) : 0
  const ball = {
    x: mix(mix(0, passer.x + 0.19 * p.dir, snapTravel), aimX, transfer),
    y:
      mix(
        mix(0.105, run ? 1.13 : 1.22 + 0.71 * lift, snapTravel),
        run ? 1.24 : 1.28 + 0.36 * (1 - fade(t, p.catchAt, p.catchAt + 0.25)),
        transfer,
      ) +
      toss -
      (missed ? 1.17 * fall : 0.92 * receiver.down),
    z: mix(mix(center, passer.z + 0.29 * p.dir, snapTravel), aimZ, transfer) + fall * p.dir * 1.42,
    air,
    visible: t < whistle + 0.76 || t > playLength - 0.62,
  }
  // The runner tucks the catch against the near arm, clear of the jersey.
  if (direct) {
    const tuck = transfer * (1 - receiver.down) * (run ? 1 : fade(t, p.catchAt, p.catchAt + 0.25))
    ball.x += tuck * (0.26 * Math.sin(receiver.yaw) + 0.19 * Math.cos(receiver.yaw))
    ball.z += tuck * (0.26 * Math.cos(receiver.yaw) - 0.19 * Math.sin(receiver.yaw))
  }
  if (t > playLength - 0.62) {
    ball.x = 0
    ball.z = los(next)
    ball.y = 0.105
  }
  const reform = fade(t, whistle + 0.39, playLength - 0.22)
  const focus = {
    x: mix(ball.x, 0, reform),
    z: mix(t > playLength - 0.62 ? los(next) : ball.z, los(next), reform),
    y: 1.24 + Math.max(0, ball.y - 1.7) * 0.48,
  }
  return {
    index,
    t,
    players,
    ball,
    focus,
    clock,
    quarter: p.quarter,
    points,
    home: shown.home,
    down: shown.down,
    at: shown.at,
    distance: shown.sticks - shown.at,
    stickZ: (shown.sticks - 50) * yard * shown.dir,
    los: los(shown),
    play: final
      ? 'Final'
      : air
        ? 'Pass in flight'
        : resultOver
          ? 'Lining up'
          : dead
            ? result
            : t < snap
              ? 'At the line'
              : run
                ? 'Rush'
                : t < release
                  ? 'In the pocket'
                  : miss
                    ? 'Incomplete'
                    : 'Complete',
    result,
    td: p.td,
    call: p.call,
  }
}
export type GameFrame = ReturnType<typeof gameAt>
