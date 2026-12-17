import './cade.css'
export const titles = ['B-Line Dash', 'Orbit Patrol', 'Stacks After Dark', 'Firefly Flight']
export const colors = ['#76ffb1', '#5bdfff', '#ff82bc', '#ffd160']
const goals = [
  'Reach the far curb three times',
  'Clear the descending fleet',
  'Collect every book and dodge the guards',
  'Dodge the dives and hold Fire to clear the swarm',
]
const vectors: Record<string, number[]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}
export function arcade() {
  const play = document.createElement('button'),
    dialog = document.createElement('dialog')
  play.id = 'cadePlay'
  play.hidden = true
  dialog.id = 'cadeGame'
  dialog.innerHTML = `<section class="cadeTitle"><strong></strong><button type="button" aria-label="Close game">×</button></section>
    <div></div><canvas width="400" height="400"></canvas><footer></footer><small>Arrows or WASD · Space to fire · Esc to leave</small>`
  document.body.append(play, dialog)
  const canvas = dialog.querySelector('canvas')!,
    c = canvas.getContext('2d')!
  const held = new Set<string>()
  let id = -1,
    frame = 0,
    action = (key: string) => {}
  dialog.querySelector('button')!.onclick = () => dialog.close()
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    held.clear()
  }
  function start() {
    cancelAnimationFrame(frame)
    held.clear()
    const tint = colors[id],
      dash = id === 0,
      maze = id === 2,
      dive = id === 3
    dialog.style.setProperty('--neon', tint)
    dialog.querySelector('strong')!.textContent = titles[id]
    dialog.querySelector('div')!.textContent = goals[id]
    const footer = dialog.querySelector('footer')!
    footer.replaceChildren()
    const keys =
      maze || dash ? ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'] : ['ArrowLeft', 'Space', 'ArrowRight']
    for (const key of keys) {
      const b = document.createElement('button')
      b.textContent = (
        { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'FIRE' } as Record<
          string,
          string
        >
      )[key]
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId)
        held.add(key)
        action(key)
      }
      b.onlostpointercapture = () => held.delete(key)
      footer.append(b)
    }
    let t = 0,
      last = performance.now(),
      score = 0,
      x = 200,
      y = 365,
      over = '',
      cool = 0,
      beat = 0
    const shots: { x: number; y: number; v: number }[] = []
    const fleet = Array.from({ length: 24 }, (_, i) => ({ i, x: 0, y: 0 }))
    const wall = (a: number, b: number) =>
      a < 0 ||
      b < 0 ||
      a >= 15 ||
      b >= 15 ||
      (b % 4 === 1 && a % 5 !== 2 && a !== 0 && a !== 14) ||
      (b % 4 === 3 && a % 4 === 2)
    const dots = new Set<number>()
    const guards = [
      [14, 0],
      [0, 14],
    ]
    if (maze) {
      x = y = 7
      for (let i = 0; i < 225; i++) if (!wall(i % 15, Math.floor(i / 15))) dots.add(i)
    }
    action = (key) => {
      if (over) {
        if (key === 'Space') start()
        return
      }
      const dir = vectors[key]
      if (!dash && !maze) {
        if (key === 'Space' && t >= cool) {
          shots.push({ x, y: y - 10, v: -330 })
          cool = t + 0.18
        }
        if (dir) x = Math.max(12, Math.min(388, x + dir[0] * 7))
        return
      }
      if (!dir) return
      if (maze) {
        if (!wall(x + dir[0], y + dir[1])) {
          x += dir[0]
          y += dir[1]
        }
      } else {
        x = Math.max(20, Math.min(380, x + dir[0] * 30))
        y = Math.max(45, Math.min(365, y + dir[1] * 40))
        if (y === 45) {
          score += 100
          y = 365
          if (score === 300) over = 'Safe across!'
        }
      }
    }
    function rect(color: string, a: number, b: number, w: number, h: number) {
      c.fillStyle = color
      c.fillRect(Math.round(a), Math.round(b), w, h)
    }
    function sprite(a: number, b: number, color: string, rows: string[], s = 3) {
      rows.forEach((row, j) =>
        [...row].forEach((p, i) => {
          if (p === '1') rect(color, a + (i - row.length / 2) * s, b + (j - rows.length / 2) * s, s, s)
        }),
      )
    }
    const player = ['00100', '01110', '10101', '11111', '01010']
    function loop(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt
      rect('#090a22', 0, 0, 400, 400)
      c.font = 'bold 16px monospace'
      c.textAlign = 'left'
      c.fillStyle = tint
      c.fillText('SCORE ' + score, 12, 20)
      if (dash) {
        for (const v of [45, 365]) rect('#23404a', 0, v - 18, 400, 36)
        for (let i = 0; i < 7; i++) {
          const z = 85 + i * 40
          for (let j = 0; j < 400; j += 35) rect('#494864', j, z + 19, 16, 2)
          for (let j = 0; j < 3; j++) {
            const a = ((((i * 79 + j * 170 + (i % 2 ? -1 : 1) * t * (61 + i * 13)) % 510) + 510) % 510) - 55
            rect(colors[i % 4], a, z - 10, 51, 20)
            rect('#252041', a + 11, z - 8, 25, 16)
            rect('#fff', a + (i % 2 ? 1 : 46), z - 8, 4, 5)
            if (y === z && x > a - 6 && x < a + 57) over = 'Caught in traffic'
          }
        }
        sprite(x, y, tint, ['01110', '01010', '11111', '01110', '10001'])
      } else if (maze) {
        const pos = (n: number) => 32 + n * 24
        for (let i = 0; i < 225; i++) {
          const a = pos(i % 15),
            b = pos(Math.floor(i / 15)) + 11
          if (wall(i % 15, Math.floor(i / 15))) rect('#6245a5', a - 11, b - 11, 22, 22)
          else if (dots.has(i)) rect('#ffdc8b', a - 3, b - 4, 6, 8)
        }
        if (dots.delete(y * 15 + x)) score += 10
        if (!dots.size) over = 'Library cleared!'
        for (const g of guards) {
          if (g[0] === x && g[1] === y) over = 'Spotted!'
          if (t > beat) {
            const opts = Object.values(vectors).filter(([a, b]) => !wall(g[0] + a, g[1] + b))
            const cost = ([a, b]: number[]) => Math.abs(g[0] + a - x) + Math.abs(g[1] + b - y)
            opts.sort((a, b) => cost(a) - cost(b))
            const d = opts[Math.random() < 0.65 ? 0 : Math.floor(Math.random() * opts.length)]
            g[0] += d[0]
            g[1] += d[1]
          }
          sprite(pos(g[0]), pos(g[1]) + 11, '#ff674e', ['11111', '10001', '01110', '11011'])
          if (g[0] === x && g[1] === y) over = 'Spotted!'
        }
        if (t > beat) beat = t + 0.52
        sprite(pos(x), pos(y) + 11, tint, player)
      } else {
        for (let i = 0; i < 65; i++) rect('#777da0', (i * 59) % 400, 30 + ((i * 31 + t * 24) % 364), 2, 2)
        x = Math.min(
          388,
          Math.max(12, x + dt * 245 * (Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft')))),
        )
        if (held.has('Space')) action('Space')
        sprite(x, y, tint, player, 4)
        for (const f of fleet) {
          f.x = 60 + 40 * (f.i % 8) + Math.sin(t * 1.8) * 36
          f.y = 49 + Math.floor(f.i / 8) * 34
          if (dive) {
            // Every round starts in formation. Alternate columns on each sortie.
            const elapsed = t - 1.6 - ((f.i * 7) % 24) * 0.36
            if (elapsed >= 0) {
              const phase = (elapsed % 8.64) / 2.8
              if (phase < 1) {
                f.x += Math.sin(phase * Math.PI * 2) * (f.i % 2 ? 20 : -20)
                f.y += (418 - f.y) * phase
              }
            }
          } else f.y += Math.floor(t / 2) * 12
          sprite(
            f.x,
            f.y,
            colors[f.i % 4],
            dive ? ['10001', '11011', '01110', '00100'] : ['01110', '11011', '11111', '10001'],
            4,
          )
          if (dive ? Math.hypot(x - f.x, y - f.y) < 19 : f.y > 345) over = 'Hull breached'
        }
        if (!dive && t > beat && fleet.length) {
          const f = fleet[Math.floor(Math.random() * fleet.length)]
          shots.push({ x: f.x, y: f.y, v: 146 })
          beat = t + 0.78
        }
        for (let i = shots.length - 1; i >= 0; i--) {
          const b = shots[i]
          b.y += dt * b.v
          rect(b.v < 0 ? tint : '#f54', b.x - 2, b.y - 6, 4, 12)
          if (b.v > 0 && Math.hypot(x - b.x, y - b.y) < 13) over = 'Hull breached'
          const hit =
            b.v < 0 ? fleet.findIndex((f) => Math.abs(f.x - b.x) < 12 && Math.abs(f.y - b.y) < 14) : -1
          if (hit >= 0) {
            fleet.splice(hit, 1)
            score += 25
          }
          if (hit >= 0 || b.y < 25 || b.y > 410) shots.splice(i, 1)
        }
        if (!fleet.length) over = 'Sky cleared!'
      }
      if (over) {
        rect('#07071af2', 0, 150, 400, 100)
        c.fillStyle = tint
        c.textAlign = 'center'
        c.font = 'bold 22px monospace'
        c.fillText(over, 200, 192)
        c.fillText('Score ' + score, 200, 226)
        const replay = document.createElement('button')
        replay.textContent = 'Play again · Space'
        replay.onclick = start
        footer.replaceChildren(replay)
      } else frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
  }
  const code = (e: KeyboardEvent) =>
    (({ KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyD: 'ArrowRight', KeyS: 'ArrowDown' }) as Record<string, string>)[
      e.code
    ] ?? e.code
  dialog.onkeydown = (e) => {
    const key = code(e)
    if (key in vectors || key === 'Space') {
      e.preventDefault()
      held.add(key)
      if (!e.repeat || key !== 'Space') action(key)
    }
  }
  dialog.onkeyup = (e) => held.delete(code(e))
  play.onclick = () => {
    if (id < 0 || document.querySelector('dialog[open],#groupPanel:not([hidden])')) return
    document.exitPointerLock?.()
    dialog.showModal()
    start()
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        id >= 0 &&
        !e.repeat &&
        e.code === 'KeyF' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !dialog.open &&
        !document.querySelector('dialog[open],#groupPanel:not([hidden])') &&
        !(e.target instanceof Element && e.target.closest('input,textarea,[contenteditable]'))
      ) {
        e.preventDefault()
        e.stopPropagation()
        play.click()
      }
    },
    true,
  )
  return {
    near(i: number) {
      if (id === i) return
      id = i
      play.hidden = i < 0
      if (i >= 0) play.textContent = 'Play ' + titles[i] + ' · F'
    },
    leave() {
      id = -1
      play.hidden = true
      dialog.close()
    },
  }
}
