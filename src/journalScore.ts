export type Game =
  | 'biz'
  | 'bowling'
  | 'bags'
  | 'hoops'
  | 'field'
  | 'tennis'
  | 'race'
  | 'pong'
  | 'lemons'
  | 'founder'
export const raceBestKey = 'bloomington.armstrong.sprint.v1'

export function raceClock(seconds: number) {
  const cs = Math.floor(100 * Math.max(seconds, 0))
  return (
    Math.floor(cs / 6000) +
    ':' +
    String(Math.floor(cs / 100) % 60).padStart(2, '0') +
    '.' +
    String(cs % 100).padStart(2, '0')
  )
}

// Keep scorekeeping independent from the settings UI and the public realm.
export function recordScore(game: Game, score: number) {
  window.dispatchEvent(new CustomEvent('campus-score', { detail: { game, score } }))
}
