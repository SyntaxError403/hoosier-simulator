// A pour is measured in hundredths of the empty glass's nominal buoyancy.
// A moving rim gives a slight variation and rewards leaving a small margin.
export function pour(heldSeconds: number) {
  const t = Math.max(0, heldSeconds)
  return Math.min(100, 8 + Math.round(26 * t + 21 * t * t))
}
export function bizGame(moves: number[]) {
  const points = [0, 0]
  let fill = 0,
    sank = false,
    round = 1,
    winner = -1,
    limit = 100
  for (let i = 0; i < moves.length && winner < 0; i++) {
    if (sank) {
      round++
      fill = 0
    }
    // Liquid still rocking from the previous pour reduces the freeboard.
    limit = 100 - Math.round(((moves[i - 1] || 0) * fill) / 1700)
    fill += moves[i]
    sank = fill >= limit
    if (sank && ++points[1 - (i % 2)] === 2) winner = 1 - (i % 2)
  }
  return { points, fill, sank, round, winner, limit, turn: moves.length % 2 }
}
export function housePour(fill: number, rand = Math.random) {
  const room = 100 - fill
  return Math.max(8, Math.round(room > 45 ? 13 + rand() * 24 : room - 10 + rand() * 14))
}
