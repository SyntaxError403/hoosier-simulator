import { raceBestKey, raceClock, type Game } from './journalScore'
import './journal.css'
import { wellsSpot } from './traditionSites'

// Reuse settings destinations so the view, movement constraints and exits are
// always the same as if the player picked that destination in the main menu.
type Stop = {
  id: string
  label: string
  hint: string
  view: string | number
  here: (name: string, x: number, z: number) => boolean
}
const stops: Stop[] = [
  {
    id: 'gates',
    label: 'Sample Gates',
    hint: 'Start a walk along the Old Crescent',
    view: 2,
    here: (n) => n === 'Sample Gates',
  },
  {
    id: 'woods',
    label: 'Dunn’s Woods',
    hint: 'Follow the brick path under the trees',
    view: 14,
    here: (n) => n === 'Dunn’s Woods',
  },
  {
    id: 'wells',
    label: 'Herman B Wells Plaza',
    hint: 'Shake his hand for luck',
    view: 'WELLS',
    here: (_n, x, z) => Math.hypot(x - wellsSpot.x, z - wellsSpot.z) < 5,
  },
  {
    id: 'globe',
    label: 'Ballantine Hall',
    hint: 'Find the spinning globe in the north lobby',
    view: 72,
    here: (n, x, z) => n === 'Ballantine Hall' && Math.hypot(x - 447.35, z + 8.8) < 9,
  },
  {
    id: 'museum',
    label: 'Eskenazi Museum of Art',
    hint: 'Look for the red Indiana Arc',
    view: 68,
    here: (n) => n === 'Eskenazi Museum of Art',
  },
  {
    id: 'fountain',
    label: 'Showalter Fountain',
    hint: 'Cross Fine Arts Plaza',
    view: 23,
    here: (n, x, z) => n === 'Showalter Fountain' && Math.hypot(x - 659, z + 216) < 24,
  },
  {
    id: 'union',
    label: 'Indiana Memorial Union',
    hint: 'Visit the Union on Seventh Street',
    view: 21,
    here: (n) => n === 'Indiana Memorial Union',
  },
  {
    id: 'mcnutt',
    label: 'McNutt Quadrangle',
    hint: 'Explore the residence center',
    view: 'BL439',
    here: (n) => n === 'McNutt Quadrangle',
  },
  {
    id: 'dance',
    label: 'IU Dance Marathon',
    hint: 'Join the crowd at the Tennis Center',
    view: 'IUDM',
    here: (n) => n === 'IU Dance Marathon',
  },
  {
    id: 'vonlee',
    label: 'IU Innovates',
    hint: 'Stop by the Von Lee building',
    view: 41,
    here: (n) => n === 'IU Innovates',
  },
  {
    id: 'upstairs',
    label: 'The Upstairs Pub',
    hint: 'Walk out onto the terrace',
    view: 12,
    here: (n) => n === 'The Upstairs Pub',
  },
  {
    id: 'nicks',
    label: 'Nick’s English Hut',
    hint: 'Find the pub at 423 E Kirkwood',
    view: 'NICKS',
    here: (n) => n === 'Nick’s English Hut',
  },
  {
    id: 'mill',
    label: 'The Mill',
    hint: 'Explore the Trades District',
    view: 'MILL',
    here: (n) => n === 'The Mill' || n === 'The Mill · Event hall',
  },
]
type Challenge = {
  id: Game
  label: string
  hint: string
  view: string | number
  target: number
  unit: string
}
const challenges: Challenge[] = [
  {
    id: 'biz',
    label: 'Win at Sink the Biz',
    hint: 'Nick’s English Hut · Win two rounds',
    view: 'NICKS',
    target: 2,
    unit: '/2 rounds',
  },
  {
    id: 'bowling',
    label: 'Bowl 100 or better',
    hint: 'Indiana Memorial Union · Ten frames',
    view: 21,
    target: 100,
    unit: ' pts',
  },
  {
    id: 'bags',
    label: 'Score 3 in cornhole',
    hint: 'Red Lot · Four bags per game',
    view: 67,
    target: 3,
    unit: ' pts',
  },
  {
    id: 'field',
    label: 'Kick 3 field goals',
    hint: 'Memorial Stadium · Five attempts',
    view: 8,
    target: 3,
    unit: '/5 kicks',
  },
  {
    id: 'hoops',
    label: 'Make 3 in a row',
    hint: 'Assembly Hall · Basketball',
    view: 9,
    target: 3,
    unit: ' in a row',
  },
  {
    id: 'race',
    label: 'Finish the Little 500',
    hint: 'Armstrong Stadium · Two laps',
    view: 13,
    target: 0,
    unit: '',
  },
  {
    id: 'tennis',
    label: 'Win a tennis match',
    hint: 'Woodlawn · First to five',
    view: 'TENNIS',
    target: 5,
    unit: '/5 pts',
  },
  {
    id: 'pong',
    label: 'Clear all 6 cups',
    hint: 'House party · Ten throws',
    view: 'PONG',
    target: 6,
    unit: '/6 cups',
  },
  {
    id: 'founder',
    label: 'Earn a Demo Day point',
    hint: 'IU Innovates · Trades District',
    view: 49,
    target: 1,
    unit: '/3 pts',
  },
  {
    id: 'lemons',
    label: 'Land a lemon',
    hint: 'Upstairs · Aim for the lamppost',
    view: 16,
    target: 1,
    unit: ' landed',
  },
]

const key = (id: string) => (id === 'race' ? raceBestKey : 'bloomington.bucket.v1.' + id)
const entries = [...stops, ...challenges]
const valid = (id: string, score: number) =>
  id === 'race' ? Number.isFinite(score) && score > 0 : Number.isSafeInteger(score) && score >= 0

export function journal() {
  const settings = document.querySelector<HTMLDialogElement>('#settings')!
  const trigger = document.createElement('button')
  trigger.id = 'journalOpen'
  trigger.setAttribute('aria-haspopup', 'dialog')
  trigger.innerHTML = `
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 6l2 2 4-4m-6 9 2 2 4-4M13 6h8M13 13h8M13 20h8M4 20h2"/>
    </svg>Campus bucket list<span></span>`
  settings.querySelector('h2')!.after(trigger)

  const card = document.createElement('dialog')
  card.id = 'journal'
  card.setAttribute('aria-labelledby', 'journalTitle')
  card.innerHTML = `
    <div class="journal-head">
      <button type="button" id="journalClose" aria-label="Back to settings">×</button>
      <h2 id="journalTitle">Campus bucket list</h2>
      <div class="journal-count"><progress aria-label="Overall progress" max="${entries.length}"></progress><span></span></div>
    </div>
    <div class="journal-switch" role="group" aria-label="Choose a list">
      <button type="button">Places <span></span></button>
      <button type="button">Challenges <span></span></button>
    </div>
    <p>Pick a stop to travel there.</p>
    <div class="journal-rows"></div>
    <small>Progress is saved in this browser.</small>`
  document.body.append(card)
  const list = card.querySelector<HTMLElement>('.journal-rows')!
  const tabs = card.querySelectorAll<HTMLButtonElement>('.journal-switch button')
  const best = new Map<string, number>()
  const complete = (item: Stop | Challenge) =>
    (best.get(item.id) ?? -1) >= ('target' in item ? item.target : 1)

  // Use one value per achievement so visiting a new place in one tab can't
  // overwrite scores from another. Private browsing can disable storage.
  function load() {
    try {
      for (const { id } of entries) {
        const raw = localStorage.getItem(key(id))
        if (raw && valid(id, Number(raw))) best.set(id, Number(raw))
      }
    } catch {
      sessionOnly()
    }
  }
  function sessionOnly() {
    card.querySelector('small')!.textContent = 'Storage unavailable. Progress lasts for this session.'
  }
  function record(id: string, score: number) {
    if (!valid(id, score)) return
    const previous = best.get(id)
    if (previous !== undefined && (id === 'race' ? score >= previous : score <= previous)) return
    best.set(id, score)
    // Sprint already persists its fastest finish for the race HUD.
    if (id !== 'race') {
      try {
        localStorage.setItem(key(id), String(score))
      } catch {
        sessionOnly()
      }
    }
    refresh()
  }
  let games = false
  function refresh() {
    const visits = stops.filter(complete).length
    const wins = challenges.filter(complete).length
    const count = visits + wins + ' / ' + entries.length
    trigger.querySelector('span')!.textContent = count
    if (!card.open) return
    card.querySelector('progress')!.value = visits + wins
    card.querySelector('.journal-count span')!.textContent = count
    tabs[0].querySelector('span')!.textContent = visits + '/' + stops.length
    tabs[1].querySelector('span')!.textContent = wins + '/' + challenges.length
    for (const [i, tab] of tabs.entries()) tab.setAttribute('aria-pressed', String(games === (i === 1)))
    const rows = games ? challenges : stops
    list.replaceChildren(
      ...rows.map((item) => {
        const button = document.createElement('button')
        const done = complete(item)
        const value = best.get(item.id)
        const pb =
          'unit' in item && value !== undefined
            ? item.id === 'race'
              ? raceClock(value)
              : value + item.unit
            : ''
        const selector = typeof item.view === 'number' ? 'shot' : 'place'
        const destination = settings.querySelector<HTMLButtonElement>(
          '[data-' + selector + '="' + item.view + '"]',
        )
        button.dataset.done = String(done)
        button.dataset.goal = item.id
        button.setAttribute(
          'aria-label',
          `${item.label}. ${item.hint}. ${done ? 'Completed.' : 'Incomplete.'} ${pb ? 'Best ' + pb + '.' : ''} Travel here`,
        )
        button.innerHTML = `<i aria-hidden="true"></i><span>${item.label}<em>${item.hint}</em></span>
        ${pb ? '<strong>Best<em>' + pb + '</em></strong>' : ''}`
        if (destination && !destination.hidden)
          button.onclick = () => {
            card.close()
            destination.click()
          }
        else button.disabled = true
        return button
      }),
    )
  }
  trigger.onclick = () => {
    card.showModal()
    refresh()
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => {
      games = i === 1
      refresh()
      list.scrollTop = 0
    }
  })
  card.querySelector<HTMLButtonElement>('#journalClose')!.onclick = () => card.close()
  window.addEventListener('campus-score', (event) => {
    const data = (event as CustomEvent).detail
    if (data && challenges.some((c) => c.id === data.game)) record(data.game, data.score)
  })
  window.addEventListener('storage', (e) => {
    if (!entries.some((item) => key(item.id) === e.key)) return
    load()
    refresh()
  })
  load()
  refresh()
  return (place: string, x: number, z: number) => {
    for (const item of stops) if (!best.has(item.id) && item.here(place, x, z)) record(item.id, 1)
  }
}
