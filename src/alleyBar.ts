import * as T from 'three/webgpu'
import { RoomKit, paint, pattern, seeded, wood, finish, glowing } from './campusFurniture'
import { guests, litPrint, small } from './walnutDining'
import './alleyBar.css'

// 210 W Kirkwood. https://alleybarbloomington.com/ records the hardwood,
// original pull-tab tradition and later backbar remodel. The paneled walls,
// 1945 team print, stool shapes, string lights and enclosed patio are from
// https://www.restaurantji.com/in/bloomington/alley-bar-/photos/.
// The room dimensions and the patio connection are estimates.
const pi = Math.PI,
  cream = 0xf2dcb6,
  mahogany = 0x381e19,
  wine = 0x9d2430,
  blue = 0x214169
const machine = { x: -1.94, z: -4.45 }

// A souvenir version of 13's. Every ticket is dealt locally before the first
// pull. The five numbers are the whole game. Nothing is bought, paid or saved.
function pullTabs() {
  const play = document.createElement('button')
  play.id = 'alleyPlay'
  play.hidden = true
  play.type = 'button'
  play.innerHTML = '13’s pull tabs <span> · F</span>'
  play.setAttribute('aria-label', 'Play 13’s pull tabs')
  play.setAttribute('aria-keyshortcuts', 'F')
  const dialog = document.createElement('dialog')
  dialog.id = 'alleyTicket'
  dialog.setAttribute('aria-labelledby', 'alleyTitle')
  dialog.setAttribute('aria-describedby', 'alleyHow')
  dialog.innerHTML = `
 <div class="tabFrame">
 <button type="button" class="tabExit" aria-label="Close pull tabs">×</button>
 <div class="tabHouse">THE ALLEY BAR</div>
 <h2 id="alleyTitle"><span aria-hidden="true">✦</span>13’s<span aria-hidden="true">✦</span></h2>
 <div class="tabStreet">210 W KIRKWOOD · BLOOMINGTON</div>
 <p id="alleyHow">Pull each tab. Look for numbers ending in <strong>13</strong>.</p>
 <div class="tabRow"></div>
 <div class="tabResult">
 <output aria-live="polite"></output>
 <button type="button" class="tabAgain" hidden>New ticket</button>
 </div>
 </div>
 <div class="tabStamp"><span>Free play · No stakes or prizes</span><span class="tabSerial"></span></div>`
  const holder = dialog.querySelector<HTMLElement>('.tabRow')!,
    report = dialog.querySelector('output')!,
    again = dialog.querySelector<HTMLButtonElement>('.tabAgain')!,
    serial = dialog.querySelector<HTMLElement>('.tabSerial')!
  const tabs: Array<HTMLButtonElement> = []
  let nextTicket = 210,
    count = 0,
    hits = 0
  function focusNext() {
    const target = tabs.find((t) => !t.disabled) ?? again
    target.focus({ preventScroll: true })
  }
  function deal() {
    holder.replaceChildren()
    tabs.length = 0
    count = hits = 0
    serial.textContent = 'Nº ' + String(nextTicket++).padStart(5, '0')
    again.hidden = true
    report.textContent = '0 of 5 opened'
    const numbers: number[] = []
    for (let i = 0; i < 5; i++) {
      const prefix = Math.floor(Math.random() * 18)
      // Themed number mix for the simulator, independent of any real ticket stock.
      const suffix = Math.random() < 0.14 ? 13 : Math.floor(Math.random() * 100)
      let value = 100 * prefix + suffix
      while (numbers.includes(value)) value = (value + 100) % 1800
      numbers.push(value)
    }
    for (const n of numbers) {
      const i = tabs.length + 1
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'tabStrip'
      button.setAttribute('aria-label', 'Pull tab ' + i)
      button.innerHTML =
        '<span class="tabNumber"></span><span class="tabFlap"><i>0' +
        i +
        '</i><b>PULL</b><span aria-hidden="true">›››</span></span>'
      const digits = String(n).padStart(4, '0')
      button.querySelector('.tabNumber')!.textContent = digits
      // The flap can be peeled by dragging, or simply pressed. Let a short
      // cancelled gesture spring back without opening another strip.
      const flap = button.querySelector<HTMLElement>('.tabFlap')!
      let drag = -1,
        start = 0
      function release() {
        drag = -1
        flap.style.removeProperty('transform')
        flap.style.removeProperty('transition')
      }
      button.onpointerdown = (event) => {
        if (!event.isPrimary || event.button !== 0 || button.disabled) return
        drag = event.pointerId
        start = event.clientX
        button.setPointerCapture(drag)
      }
      button.onpointermove = (event) => {
        if (event.pointerId !== drag || button.disabled) return
        const dx = Math.max(0, event.clientX - start)
        if (dx < 3) return
        flap.style.transition = 'none'
        flap.style.transform = 'translateX(' + dx + 'px)'
        if (dx > button.clientWidth * 0.52) {
          release()
          button.click()
        }
      }
      button.onpointerup = button.onpointercancel = button.onlostpointercapture = release
      button.onclick = () => {
        if (button.disabled) return
        const hit = n % 100 === 13
        release()
        button.disabled = true
        button.classList.toggle('tabHit', hit)
        button.setAttribute('aria-label', 'Tab ' + i + ' · ' + digits + (hit ? ' · Match' : ''))
        count++
        if (hit) hits++
        again.hidden = count !== 5
        report.textContent =
          count < 5
            ? count + ' of 5 opened' + (hits ? ' · ' + hits + ' matched' : '')
            : hits === 0
              ? 'No 13’s this time'
              : hits === 1
                ? 'Found one 13!'
                : 'Found ' + hits + ' matches!'
        focusNext()
      }
      holder.append(button)
      tabs.push(button)
    }
  }
  dialog.querySelector<HTMLButtonElement>('.tabExit')!.onclick = () => dialog.close()
  again.onclick = () => {
    deal()
    focusNext()
  }
  play.onclick = () => {
    if (play.hidden || document.querySelector('dialog[open], #groupPanel:not([hidden])')) return
    if (!tabs.length) deal()
    dialog.showModal()
    focusNext()
  }
  dialog.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const n = Number(e.key)
    if (e.code !== 'KeyF' && !(n >= 1 && n <= 5)) return
    e.preventDefault()
    if (!e.repeat) (e.code === 'KeyF' ? tabs.find((t) => !t.disabled) : tabs[n - 1])?.click()
  }
  function key(e: KeyboardEvent) {
    if (
      e.code !== 'KeyF' ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      dialog.open ||
      e.defaultPrevented ||
      document.querySelector('dialog[open], #groupPanel:not([hidden])') ||
      (e.target instanceof Element && e.target.closest('input,textarea,[contenteditable]'))
    )
      return
    e.preventDefault()
    e.stopPropagation()
    if (!e.repeat) play.click()
  }
  function offer(near: boolean) {
    if (play.hidden === !near) return
    play.hidden = !near
    if (near) document.addEventListener('keydown', key, true)
    else document.removeEventListener('keydown', key, true)
  }
  document.body.append(play, dialog)
  return {
    tick(position: T.Vector3, still: boolean) {
      offer(Math.hypot(position.x - machine.x, position.z - machine.z) < 2.95)
      if (dialog.classList.contains('tabStill') !== still) dialog.classList.toggle('tabStill', still)
    },
    leave() {
      offer(false)
      if (dialog.open) dialog.close()
    },
  }
}

function surfaces() {
  const rnd = seeded(210)
  const metal = paint(256, 256, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#eab67a')
    grad.addColorStop(0.5, '#ac653d')
    grad.addColorStop(1, '#cf8452')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    // Embossed square tin tile with a pressed flower and a pair of raised beads.
    for (let i = 0; i < 2; i++) {
      c.save()
      c.translate(128 + i * 3, 128 + i * 3)
      c.lineWidth = 4
      c.strokeStyle = i ? '#74432cbd' : '#ffe0abcb'
      for (const size of [124, 115, 105]) c.strokeRect(-size, -size, size * 2, size * 2)
      for (const r of [12, 36, 99]) {
        c.beginPath()
        c.arc(0, 0, r, 0, pi * 2)
        c.stroke()
      }
      for (let j = 0; j < 8; j++) {
        c.rotate(pi / 4)
        c.beginPath()
        c.ellipse(65, 0, 28, 15, 0, 0, pi * 2)
        c.stroke()
      }
      c.restore()
    }
    for (let i = 0; i < 2800; i++) {
      c.fillStyle = rnd() < 0.5 ? '#88552e45' : '#ffe1b528'
      c.fillRect(rnd() * 256, rnd() * 256, rnd() * 2, rnd() * 4)
    }
  })
  const tile = pattern(metal, 13, 31, 0xf8d2af, 0.5)
  tile.metalness = 0.18
  const brick = pattern(
    paint(256, 256, (c) => {
      c.fillStyle = '#735443'
      c.fillRect(0, 0, 256, 256)
      for (let j = 0; j < 8; j++)
        for (let i = -1; i < 4; i++) {
          c.fillStyle = ['#9b5e3e', '#a76b49', '#905842', '#784530'][Math.floor(rnd() * 4)]
          c.fillRect(i * 64 + (j % 2) * 32, 32 * j, 62, 30)
        }
      for (let i = 0; i < 4600; i++) {
        c.fillStyle = i % 2 ? '#66433444' : '#ffc59228'
        c.fillRect(rnd() * 256, rnd() * 256, rnd() * 4, rnd() * 2)
      }
    }),
    7,
    1,
  )
  const slats = wood(0xe6d2b4, 8, 0.53, 9, 1)
  const rail = wood(0xb6652e, 6, 0.25, 2, 1)
  const lumber = wood(0x8c522d, 12, 0.52, 4, 5)
  const flooring = pattern(
    paint(384, 384, (c) => {
      c.fillStyle = '#704f38'
      c.fillRect(0, 0, 384, 384)
      // Interleaved pavers in the enclosed sidewalk patio.
      for (let i = -1; i < 7; i++)
        for (let j = -1; j < 7; j++) {
          for (const [x, z, w, d] of (i + j) % 2
            ? [
                [0, 0, 64, 32],
                [0, 32, 64, 32],
              ]
            : [
                [0, 0, 32, 64],
                [32, 0, 32, 64],
              ]) {
            c.fillStyle = ['#ba7850', '#a15a46', '#93563e', '#9c735c'][Math.floor(rnd() * 4)]
            c.fillRect(64 * i + x, 64 * j + z, w - 1, d - 1)
          }
        }
      for (let i = 0; i < 6000; i++) {
        c.fillStyle = i % 2 ? '#311f141c' : '#f6d99928'
        c.fillRect(rnd() * 384, rnd() * 384, 2, 3)
      }
    }),
    3.8,
    3.2,
  )
  return { rail, slats, brick, tile, lumber, flooring }
}

type Mats = ReturnType<typeof surfaces>
type People = ReturnType<typeof guests>

// Street beyond the large front light. Use different street details and
// foreground trim for the dark, rain-speckled plastic around the patio.
function glass(patio: boolean) {
  const rnd = seeded(patio ? 1961 : 1977)
  return litPrint(768, 384, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#18213f')
    sky.addColorStop(0.6, '#6b6c85')
    sky.addColorStop(0.62, '#534649')
    sky.addColorStop(1, '#242630')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 6; i++) {
      const a = i * 136,
        y = 60 + rnd() * 70
      c.fillStyle = i % 2 ? '#5d4037' : '#836a5e'
      c.fillRect(a, y, 132, 236 - y)
      c.fillStyle = '#b59e7b'
      c.fillRect(a, y, 132, 5)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = rnd() < 0.34 ? '#fac68d' : '#463344'
        c.fillRect(a + 12 + j * 30, y + 13, 16, 33)
        c.fillStyle = rnd() < 0.66 ? '#d88d56' : '#685248'
        c.fillRect(a + 6 + j * 31, 184, 25, 47)
      }
      c.fillStyle = i % 2 ? '#612531' : '#325056'
      c.fillRect(a + 3, 170, 126, 13)
    }
    for (const x of [30, 278, 677]) {
      c.fillStyle = '#262324'
      c.fillRect(x, 104, 6, 157)
      const halo = c.createRadialGradient(x, 100, 3, x, 100, 67)
      halo.addColorStop(0, '#ffefaf')
      halo.addColorStop(0.2, '#ffcf7a95')
      halo.addColorStop(1, '#eea25900')
      c.fillStyle = halo
      c.fillRect(x - 68, 32, 136, 136)
    }
    for (let i = 0; i < 22; i++) {
      const x = w * rnd(),
        y = 192 + rnd() * 100
      const color = ['#ffad44', '#ff6454', '#44dcff', '#ffeebc'][i % 4]
      c.fillStyle = color
      c.beginPath()
      c.arc(x, y, rnd() * 5 + 1, 0, 2 * pi)
      c.fill()
      c.fillStyle = color + '39'
      c.fillRect(x - 3, y + 12, 7, 26 + rnd() * 63)
    }
    if ('filter' in c) {
      c.filter = patio ? 'blur(7px)' : 'blur(3px)'
      c.drawImage(c.canvas, 0, 0)
      c.filter = 'none'
    }
    c.fillStyle = patio ? '#181b31b9' : '#15132147'
    c.fillRect(0, 0, w, h)
    if (patio)
      for (let i = 0; i < 3600; i++) {
        c.fillStyle = i % 2 ? '#d4e5fb47' : '#07042160'
        c.fillRect(rnd() * w, rnd() * h, rnd() * 2, 1 + rnd() * 4)
      }
  })
}

function architecture(k: RoomKit, m: Mats) {
  k.flat(m.lumber, -1.2, 0, -5.6, 6.2, 14.4, 0, -pi / 2)
  k.flat(m.tile, -1.2, 3.24, -5.6, 6.2, 14.4, 0, pi / 2)
  for (const x of [-4.3, 1.9]) {
    const s = x < 0 ? 1 : -1,
      yaw = (s * pi) / 2
    k.flat(m.slats, x, 1.62, -5.6, 14.4, 3.24, yaw)
    k.flat(m.brick, x + 0.012 * s, 0.46, -5.6, 14.4, 0.92, yaw)
    for (const y of [0.08, 0.94, 3.18]) k.box(mahogany, x + 0.04 * s, y, -5.6, 0.095, 0.077, 14.4)
  }
  k.box(mahogany, -2.18, 1.62, -12.87, 4.24, 3.24, 0.14)
  k.box(mahogany, 1.68, 1.62, -12.87, 0.44, 3.24, 0.14)
  k.box(mahogany, 0.7, 2.81, -12.87, 1.52, 0.86, 0.14)
  k.block(-2.18, -12.87, 4.24, 0.14)
  k.block(1.68, -12.87, 0.44, 0.14)
  k.label('PATIO', 0.7, 2.63, -12.79, 0.63, 0.183, 0, '#175244', '#f9f1d6', '800 71px Arial')
  k.label('EXIT', 0.7, 2.63, -12.95, 0.51, 0.189, pi, '#a32929')
  k.box(0xb49c7c, -2.11, 1.54, -12.751, 4.08, 3.06, 0.094)
  k.box(mahogany, -2.99, 1.19, -12.68, 1.28, 2.38, 0.131)
  k.label('COOLER', -2.99, 1.69, -12.609, 0.594, 0.142, 0, '#543c2c')
  k.box(k.silver, -2.52, 1.18, -12.58, 0.045, 0.48, 0.078)
  k.box(mahogany, -0.06, 1.23, -12.76, 0.12, 2.46, 0.19)
  k.box(mahogany, 1.45, 1.23, -12.76, 0.12, 2.46, 0.19)

  // Kirkwood frontage. The entry is on the right when facing in.
  const street = glass(false)
  k.box(0x957b62, -1.2, 1.62, 1.72, 6.2, 3.24, 0.24)
  k.flat(street, -2.075, 1.853, 1.575, 4.21, 2.375, pi)
  for (const x of [-4.176, -3.162, -2.112, 0.026]) k.box(cream, x, 1.85, 1.518, 0.075, 2.438, 0.111)
  for (const y of [0.66, 2.49, 3.05]) k.box(cream, -2.078, y, 1.499, 4.34, 0.081, 0.19)
  k.box(wine, 0.815, 1.26, 1.541, 1.34, 2.52, 0.11)
  k.flat(street, 0.815, 1.706, 1.471, 1.14, 1.358, pi)
  k.box(k.silver, 0.816, 1.131, 1.411, 1.267, 0.085, 0.076)
  k.label('EXIT', 0.815, 2.798, 1.48, 0.501, 0.194, pi, '#ad242a')
  for (const x of [-3.79, -2.46, -1.15]) {
    k.bar(k.black, [x, 0.02, 1.102], [x, 0.995, 1.102], 0.047)
    k.box(m.rail, x, 1.022, 1.102, 1.284, 0.069, 0.61, 0.016)
    stool(k, x, 0.482, false)
  }
  k.block(-2.46, 0.812, 4.07, 1.303)
  k.shade(-2.46, 0.812, 5.84, 2.79)

  // Two black tracks and hand-aimed cans pick out the wall art.
  for (const s of [-1, 1]) {
    const x = -1.2 + s * 1.95
    k.box(k.black, x, 3.211, -5.6, 0.051, 0.031, 14.4)
    for (let i = 0; i < 9; i++) {
      const z = -11.8 + i * 1.592
      k.bar(k.black, [x, 3.208, z], [x, 3.09, z], 0.015)
      k.bar(k.black, [x, 3.109, z], [x + 0.083 * s, 2.982, z], 0.067, 0.059)
      k.bar(k.lamp, [x + 0.083 * s, 2.982, z], [x + 0.086 * s, 2.976, z], 0.052)
    }
  }
}

function stool(k: RoomKit, x: number, z: number, round: boolean) {
  k.shade(x, z, 0.93, 0.85)
  if (round) {
    k.bar(k.black, [x, 0.677, z], [x, 0.771, z], 0.218, 0.216, 20)
    k.bar(k.black, [x, 0.771, z], [x, 0.786, z], 0.192, 0.22, 20)
    k.add(new T.TorusGeometry(0.207, 0.014, 6, 20), k.silver, x, 0.222, z, 0, pi / 2)
    k.add(new T.TorusGeometry(0.167, 0.013, 6, 20), k.silver, x, 0.61, z, 0, pi / 2)
  } else {
    k.box(k.black, x, 0.741, z, 0.414, 0.076, 0.402, 0.022)
  }
  const frame = round ? 0x884628 : k.black
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      if (round)
        k.bar(
          frame,
          [x + 0.163 * i, 0.01, z + 0.163 * j],
          [x + 0.112 * i, 0.709, z + 0.112 * j],
          0.021,
          0.017,
          7,
        )
      else k.box(frame, x + i * 0.173, 0.355, z + j * 0.171, 0.031, 0.71, 0.034)
    }
  if (!round)
    for (const s of [-1, 1]) {
      k.box(k.black, x, 0.218, z + s * 0.172, 0.34, 0.032, 0.023)
      k.box(k.black, x + s * 0.172, 0.221, z, 0.032, 0.026, 0.345)
    }
}

function teamArt() {
  // An original sepia illustration of the 1945 team line-up. The room's old
  // print has the rear row standing and the linemen set in a low stance.
  return litPrint(1024, 438, (c, w, h) => {
    const rnd = seeded(45)
    c.fillStyle = '#c8ac75'
    c.fillRect(0, 0, w, h)
    const sky = c.createLinearGradient(0, 0, 0, 224)
    sky.addColorStop(0, '#8b7960')
    sky.addColorStop(1, '#e7d8ac')
    c.fillStyle = sky
    c.fillRect(0, 0, w, 184)
    for (let i = 0; i < 65; i++) {
      c.fillStyle = i % 2 ? '#beae8160' : '#71634b4d'
      c.fillRect(rnd() * w, 132 + rnd() * 210, rnd() * 156, rnd() * 8)
    }
    const circle = (x: number, y: number, a: number, b: number, color: string) => {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, a, b, 0, 0, pi * 2)
      c.fill()
    }
    function limb(a: number, b: number, x: number, y: number, size: number, col: string) {
      c.lineCap = 'round'
      c.strokeStyle = col
      c.lineWidth = size
      c.beginPath()
      c.moveTo(a, b)
      c.lineTo(x, y)
      c.stroke()
    }
    function player(x: number, y: number, low: boolean) {
      c.save()
      c.translate(x, y)
      c.scale(low ? 1.03 : 0.88, low ? 1.03 : 0.88)
      const tilt = (rnd() - 0.5) * 0.16
      c.rotate(tilt)
      const jersey = low ? '#493029' : '#422623',
        pants = '#957b56'
      circle(0, 107, 69, 6, '#4c352654')
      for (const s of [-1, 1]) {
        const dx = s * (low ? 43 : 18)
        limb(18 * s, 37, dx, low ? 57 : 72, 24, pants)
        limb(dx, low ? 57 : 72, dx + s * 7, 99, 14, '#35251f')
        circle(dx + 8 * s, 104, 14, 5, '#30211c')
        limb(29 * s, -1, 44 * s, 31, 17, jersey)
        limb(44 * s, 31, low ? 48 * s : 31 * s, low ? 90 : 61, 12, '#ab7c56')
        circle(low ? 48 * s : 31 * s, low ? 90 : 61, 7, 6, '#c3966b')
      }
      circle(0, 13, 33, 36, jersey)
      circle(0, -2, 42, 19, jersey)
      circle(0, -22, 16, 19, rnd() > 0.21 ? '#cca579' : '#ab7650')
      circle(-1, -35, 15 + rnd() * 3, 5 + rnd() * 5, '#312421')
      circle(4, -20, 9, 4, '#ad835a')
      circle(1, -14, 6, 1, '#754932')
      for (const s of [-1, 1]) circle(s * 6, -24, 2, 1.6, '#332b21')
      c.font = 'bold 12px Georgia'
      c.fillStyle = '#f4dbab'
      c.fillText('INDIANA', 0, 19, 52)
      c.restore()
    }
    c.textAlign = 'center'
    for (let j = 0; j < 4; j++) player(286 + j * 149, 109 + 8 * rnd(), false)
    const names = ['GLYSINSKI', 'BLEY', 'GROOMES', 'PIHOS', 'TALIAFERRO', 'RAIMONDI', 'RAVENSBERG']
    names.forEach((name, i) => {
      const x = 81 + i * 143
      player(x, 174 + 15 * rnd(), true)
      c.fillStyle = '#45362c'
      c.font = 'bold 15px Georgia'
      c.fillText(name, x, 323, 129)
    })
    c.fillStyle = '#312921'
    c.font = 'bold 51px Georgia'
    c.fillText('B I G   T E N   C H A M P I O N S ,   1 9 4 5', w / 2, 401, w - 54)
    for (let j = 0; j < 26000; j++) {
      c.fillStyle = j % 2 ? '#24171428' : '#efdfbd3b'
      c.fillRect(rnd() * w, rnd() * h, 2, 2)
    }
  })
}

function wallTables(k: RoomKit, m: Mats, people: People) {
  k.box(m.rail, 1.829, 1.993, -4.667, 0.122, 1.828, 4.198)
  k.flat(teamArt(), 1.759, 1.993, -4.667, 4.094, 1.745, -pi / 2)
  k.point(1.12, 2.52, -4.61, 2.65, 2.83, 0xffce95)
  const album = litPrint(768, 422, (c) => {
    const rnd = seeded(1977)
    for (let i = 0; i < 6; i++) {
      c.save()
      c.translate((i % 3) * 256, Math.floor(i / 3) * 211)
      c.fillStyle = i % 2 ? '#f1dbb2' : '#bb9762'
      c.fillRect(0, 0, 256, 211)
      c.fillStyle = ['#83604c', '#70474c', '#423f4b', '#365452', '#5a452c', '#713937'][i]
      c.fillRect(16, 16, 224, 179)
      c.fillStyle = '#e7cc98'
      if (i % 3 === 0) {
        // Postcard view of the square with the courthouse dome.
        c.fillRect(46, 124, 164, 53)
        c.fillRect(102, 82, 52, 55)
        c.beginPath()
        c.arc(128, 83, 26, pi, 2 * pi)
        c.fill()
        c.fillRect(126, 44, 4, 19)
        c.fillStyle = '#55463a'
        for (let k = 0; k < 9; k++) c.fillRect(56 + k * 17, 139, 9, 30)
        c.beginPath()
        c.arc(128, 99, 13, 0, 2 * pi)
        c.fill()
      } else if (i % 3 === 1) {
        // Commemorative jersey print.
        c.fillStyle = i === 1 ? '#b7232e' : '#efe2b8'
        c.fillRect(81, 57, 94, 111)
        c.fillRect(55, 57, 146, 47)
        c.fillStyle = i === 1 ? '#fff4d1' : '#8a212b'
        c.font = 'bold 52px Georgia'
        c.textAlign = 'center'
        c.fillText(i === 1 ? '13' : '77', 128, 142)
      } else {
        c.fillStyle = '#352632'
        c.fillRect(31, 54, 191, 107)
        c.fillStyle = '#e8c48a'
        c.font = 'italic bold 26px Georgia'
        c.textAlign = 'center'
        c.fillText(i === 2 ? 'The Alley' : 'Kirkwood', 128, 86)
        for (let j = 0; j < 6; j++) {
          const y = rnd() * 21
          c.fillStyle = ['#4e4137', '#a37d62', '#2e2222'][j % 3]
          c.fillRect(38 + j * 31, 122 + y, 23, 57 - y)
          c.fillStyle = '#e1b58e'
          c.beginPath()
          c.arc(51 + j * 31, 116 + y, 12, 0, 2 * pi)
          c.fill()
          c.fillStyle = '#563928'
          c.beginPath()
          c.arc(51 + j * 31, 115 + y, 12, pi, 2 * pi)
          c.fill()
        }
      }
      for (let j = 0; j < 1500; j++) {
        c.fillStyle = j % 2 ? '#0b102426' : '#f3c8863a'
        c.fillRect(18 + rnd() * 216, 16 + rnd() * 179, 2, 3)
      }
      c.restore()
    }
  })
  let index = 0
  function frame(x: number, z: number, y: number, s: number) {
    const yaw = x < 0 ? pi / 2 : -pi / 2
    k.box(mahogany, x, y, z, 0.067, s * 0.846, s)
    const print = new T.PlaneGeometry(s - 0.07, s * 0.846 - 0.065)
    const uv = print.attributes.uv,
      id = index++ % 6
    for (let j = 0; j < uv.count; j++)
      uv.setXY(j, ((id % 3) + uv.getX(j)) / 3, (1 - Math.floor(id / 3) + uv.getY(j)) / 2)
    k.add(print, album, x + Math.sign(-x) * 0.038, y, z, yaw)
  }
  for (const [z, y, s] of [
    [-7.2, 1.39, 0.51],
    [-7.21, 1.97, 0.489],
    [-7.2, 2.62, 0.52],
    [-2.03, 2.04, 0.82],
    [-1.98, 1.39, 0.64],
    [-1.86, 2.69, 0.41],
    [-11.32, 2.03, 0.83],
    [-11.01, 1.35, 0.624],
  ])
    frame(1.853, z, y, s)
  for (const [z, y, s] of [
    [-0.24, 1.24, 0.818],
    [-1.45, 1.32, 0.81],
    [-1.23, 2.69, 0.565],
  ])
    frame(-4.24, z, y, s)
  k.label(
    'The Alley',
    -4.21,
    2.043,
    -0.817,
    1.948,
    0.692,
    pi / 2,
    '#dfcfac',
    '#39241e',
    'italic 900 109px Georgia',
  )
  k.bar(wine, [-4.3, 2.211, -2.439], [-4.181, 2.211, -2.439], 0.357, 0.357, 24)
  k.label('ON DRAUGHT', -4.176, 2.151, -2.439, 0.594, 0.19, pi / 2)
  k.label('BLOOMINGTON', -4.176, 2.318, -2.439, 0.493, 0.141, pi / 2)
  for (const [i, z] of [-1.1, -3.48, -5.9, -8.334, -10.84].entries()) {
    const x = 1.474
    k.box(m.rail, x, 1.022, z, 0.79, 0.059, 0.805, 0.013)
    k.bar(k.black, [x, 0.018, z], [x, 1, z], 0.047)
    k.add(new T.TorusGeometry(0.255, 0.014, 5, 18), k.silver, x, 0.225, z, 0, pi / 2)
    for (const s of [-1, 1]) {
      k.box(k.black, x, 0.028, z, 0.656, 0.055, 0.067, 0, (s * pi) / 4)
      stool(k, 1.245, z + s * 0.741, false)
      if (i === 2) people.seat(1.245, 0.771, z + s * 0.741, s > 0 ? pi : 0)
    }
    k.shade(x, z, 1.949, 2.478)
    k.block(1.44, z, 0.891, 1.933)
    if (i % 2) k.box(cream, x, 1.057, z, 0.117, 0.008, 0.106, 0, 0.22)
  }
}

function bar(k: RoomKit, people: People) {
  const oak = wood(0xa75e2e, 3, 0.27, 1, 1)
  const skirt = wood(0xe0c79e, 18, 0.53, 3, 1)
  const rnd = seeded(1819)
  // Cream tongue-and-groove facing, black vinyl stools and a polished oak return.
  k.box(skirt, -2.128, 0.53, -7.272, 0.665, 1.06, 8.38)
  k.box(mahogany, -2.127, 0.082, -7.272, 0.69, 0.164, 8.43)
  k.box(mahogany, -3.39, 0.082, -3.42, 1.853, 0.164, 0.741)
  k.box(oak, -2.13, 1.082, -7.27, 0.872, 0.081, 8.55, 0.025)
  k.box(skirt, -3.39, 0.528, -3.42, 1.853, 1.056, 0.684)
  k.box(oak, -3.437, 1.082, -3.43, 1.726, 0.081, 0.872, 0.025)
  k.shade(-2.189, -7.392, 3.265, 11.346)
  k.block(-3.043, -7.187, 2.54, 8.748)
  // A narrow service gap behind the bar is staff-only.
  k.block(-3.201, -11.92, 2.198, 1.25)
  for (let j = 0; j < 10; j++) {
    if (j === 1) continue
    const z = -3.533 - 0.797 * j
    stool(k, -1.339, z, true)
    k.block(-1.339, z, 0.443, 0.446)
    if (j === 3 || j === 4 || j === 8) {
      people.seat(-1.339, 0.78, z, -pi / 2)
      k.bar(cream, [-1.966, 1.122, z], [-1.966, 1.126, z], 0.077, 0.077, 12)
      k.bar(0xb77222, [-1.966, 1.126, z], [-1.966, 1.254, z], 0.043, 0.038, 12)
      k.bar(cream, [-1.966, 1.254, z], [-1.966, 1.272, z], 0.043, 0.043, 12)
    }
  }
  for (const x of [-3.79, -2.992]) {
    stool(k, x, -2.573, true)
    k.block(x, -2.573, 0.43, 0.43)
  }
  people.seat(-3.071, 0.85, -4.492, pi / 2, true)

  // Capped mirror and two towers of stepped shelves on the wall behind the till.
  k.box(mahogany, -4.027, 0.566, -6.818, 0.543, 1.134, 7.355)
  k.box(mahogany, -3.974, 1.118, -6.818, 0.647, 0.092, 7.441, 0.017)
  const mirror = litPrint(768, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0)
    for (const [i, t] of [
      '#413437',
      '#95725b',
      '#433334',
      '#67524c',
      '#3d3437',
      '#72584d',
      '#504240',
    ].entries())
      g.addColorStop(i / 6, t)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 31; i++) {
      c.fillStyle = i % 2 ? '#f5d9a916' : '#210a1e28'
      c.fillRect(w * rnd(), 0, rnd() * 25, h)
    }
    c.fillStyle = '#392622'
    c.fillRect(0, h * 0.74, w, 8)
    for (let i = 0; i < 16; i++) {
      c.fillStyle = '#fbe1b3'
      c.beginPath()
      c.arc(48 * i, 39 + 37 * Math.sin((pi * i) / 16), 3, 0, pi * 2)
      c.fill()
    }
  })
  k.flat(mirror, -4.274, 1.969, -6.81, 7.23, 1.944, pi / 2)
  for (const z of [-3.229, -10.412]) k.box(mahogany, -4.022, 1.94, z, 0.48, 1.935, 0.169, 0.019)
  k.box(mahogany, -4.013, 2.942, -6.834, 0.619, 0.217, 7.456, 0.021)
  k.box(oak, -4.008, 3.042, -6.832, 0.677, 0.048, 7.481)
  k.label('1977', -3.677, 2.954, -6.81, 0.72, 0.181, pi / 2, '#39201b', '#fbd58e')
  for (let i = 0; i < 11; i++)
    k.bar(k.lamp, [-3.835, 2.818, -3.541 - 0.651 * i], [-3.835, 2.854, -3.541 - 0.651 * i], 0.056)
  const bottleColors = [
    finish(0x225340, 0.21),
    finish(0x63301b, 0.23),
    finish(0xd2924a, 0.19),
    finish(0x49616f, 0.21),
  ]
  function bottle(x: number, y: number, z: number, i: number) {
    const size = 0.184 + rnd() * 0.055
    const body = bottleColors[Math.floor(rnd() * 4)]
    k.bar(body, [x, y, z], [x, y + size, z], 0.048, 0.048, 8)
    k.bar(body, [x, y + size, z], [x, y + size + 0.046, z], 0.019, 0.048, 8)
    k.bar(body, [x, y + size + 0.046, z], [x, y + size + 0.129, z], 0.017, 0.018, 8)
    k.bar(i % 2 ? k.silver : cream, [x, y + size + 0.129, z], [x, y + size + 0.149, z], 0.021, 0.021, 7)
    k.box(
      [cream, wine, 0xc8a159, k.black, cream, blue][i % 6],
      x + 0.046,
      y + size * 0.477,
      z,
      0.012,
      size * 0.547,
      0.068,
    )
    k.box(i % 2 ? cream : mahogany, x + 0.054, y + size * 0.47, z, 0.004, 0.009, 0.054)
  }
  for (const z of [-4.593, -9.166]) {
    for (let j = 0; j < 4; j++) {
      const y = 1.164 + 0.408 * j
      if (j > 0) k.box(mahogany, -4.034, y - 0.025, z, 0.47, 0.042, 2.411)
      for (let i = 0; i < 15; i++) {
        const v = z - 1.05 + 0.149 * i
        if (j === 1 && z < -6) {
          // Inverted glass mugs
          k.bar(k.silver, [-3.953, y, v], [-3.953, y + 0.162, v], 0.044, 0.056, 9)
          k.add(new T.TorusGeometry(0.038, 0.007, 6, 12), k.silver, -3.953, y + 0.097, v + 0.05, pi / 2)
        } else bottle(-3.94, y, v, i + j)
      }
    }
  }
  for (let i = 0; i < 16; i++) {
    const z = -5.922 - 0.128 * i
    bottle(-3.819, 1.167, z, i)
  }
  k.label(
    'The Alley Bar',
    -3.646,
    1.137,
    -6.881,
    2.14,
    0.28,
    pi / 2,
    '#edddba',
    '#4d2a22',
    'italic bold 95px Georgia',
  )
  const neon = litPrint(512, 260, (c, w, h) => {
    c.fillStyle = '#251b22'
    c.fillRect(0, 0, w, h)
    c.shadowBlur = 18
    c.shadowColor = '#14ffcf'
    c.strokeStyle = '#49ffe2'
    c.lineWidth = 7
    c.beginPath()
    c.arc(252, 128, 109, 0, pi * 2)
    c.stroke()
    c.textAlign = 'center'
    c.shadowColor = '#f84b27'
    c.fillStyle = '#ffefe4'
    c.font = 'italic bold 83px Georgia'
    c.fillText('Budweiser', 253, 152, 470)
  })
  k.flat(neon, -4.127, 2.164, -6.882, 1.847, 0.933, pi / 2)
  k.point(-3.777, 2.033, -6.887, 4.94, 2.591, 0x50dfcd)
  k.point(-3.392, 2.157, -4.03, 4.08, 3.071, 0xffc17b)
  // White till with angled keypad, price display and narrow receipt slot.
  k.box(cream, -2.196, 1.212, -6.52, 0.386, 0.171, 0.44, 0.013)
  k.box(cream, -2.171, 1.324, -6.52, 0.329, 0.108, 0.409, 0.018, 0, 0, 0.21)
  k.box(mahogany, -2.092, 1.367, -6.52, 0.138, 0.129, 0.307, 0.012)
  k.label('WELCOME', -2.018, 1.368, -6.52, 0.268, 0.072, pi / 2, '#1c302d', '#9ad8c9', 'bold 68px monospace')
  // Polished, curved draft-font bracket and colored tap handles.
  for (const z of [-8.48, -9.366]) k.bar(k.silver, [-2.141, 1.123, z], [-2.141, 1.531, z], 0.061)
  k.bar(k.silver, [-2.139, 1.508, -8.479], [-2.139, 1.508, -9.367], 0.084, 0.084, 16)
  k.label(
    'THE ALLEY BAR',
    -2.047,
    1.513,
    -8.922,
    0.754,
    0.116,
    pi / 2,
    '#302727',
    '#efd49a',
    'bold 67px Georgia',
  )
  for (let i = 0; i < 6; i++) {
    const z = -8.55 - 0.152 * i
    k.bar(k.silver, [-2.139, 1.556, z], [-2.139, 1.656, z], 0.018)
    k.bar(
      [cream, wine, blue, mahogany][i % 4],
      [-2.139, 1.656, z],
      [-2.139, 1.803 + Math.sin(i) * 0.032, z],
      0.035,
      0.022,
    )
    k.bar(k.silver, [-2.208, 1.49, z], [-2.315, 1.399, z], 0.017)
  }
}

function tickets(k: RoomKit) {
  const x = machine.x,
    z = machine.z,
    rnd = seeded(1313)
  const green = 0x104636
  k.box(green, x, 1.172, z, 0.358, 0.093, 0.472, 0.014)
  k.box(green, x, 1.491, z, 0.364, 0.109, 0.473, 0.012)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) k.box(green, x + i * 0.153, 1.322, z + j * 0.208, 0.021, 0.299, 0.022)
  // Collaged ticket faces are visible through the clear sides.
  const stack = litPrint(384, 256, (c, w, h) => {
    c.fillStyle = '#7d633c'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 120; i++) {
      c.save()
      c.translate(w * rnd(), h * rnd())
      c.rotate(rnd() * pi)
      c.fillStyle = i % 3 ? '#ffdeb4' : '#ecc084'
      c.fillRect(-38, -20, 76, 40)
      c.fillStyle = '#164734'
      c.fillRect(-33, -16, 66, 30)
      c.fillStyle = '#fff3dc'
      c.font = 'italic 900 24px Georgia'
      c.fillText('13’s', -22, 7)
      c.restore()
    }
  })
  k.flat(stack, x + 0.145, 1.327, z, 0.415, 0.243, pi / 2)
  k.flat(stack, x, 1.327, z + 0.201, 0.3, 0.243)
  k.flat(stack, x, 1.327, z - 0.201, 0.3, 0.243, pi)
  k.box(green, x, 1.675, z, 0.061, 0.29, 0.437, 0.014)
  k.box(k.black, x + 0.184, 1.491, z, 0.009, 0.024, 0.29)
  k.box(cream, x + 0.208, 1.481, z, 0.046, 0.007, 0.103, 0, 0, 0, -0.22)
  for (const s of [-1, 1])
    k.bar(k.silver, [x + 0.182, 1.491, z + 0.183 * s], [x + 0.193, 1.491, z + 0.183 * s], 0.011)

  for (const s of [-1, 1]) {
    k.label(
      '13’s',
      x + 0.036 * s,
      1.711,
      z,
      0.409,
      0.158,
      (s * pi) / 2,
      '#fce8b2',
      '#a92536',
      'italic 900 110px Georgia',
    )
    k.label(
      'PULL TABS',
      x + 0.036 * s,
      1.581,
      z,
      0.409,
      0.097,
      (s * pi) / 2,
      '#104636',
      '#fff7df',
      'bold 76px Georgia',
    )
  }
  k.label('13’s', x, 1.488, z + 0.244, 0.328, 0.093, 0, '#104636', '#ffedbf', 'italic 900 108px Georgia')
  for (let i = 0; i < 4; i++)
    k.box(cream, x + 0.12, 1.125 + 0.004 * i, z + 0.317, 0.086, 0.004, 0.133, 0, rnd() * 0.54)
  k.point(-1.08, 2.18, z, 2.42, 2.411, 0xffd899)
}

function screens(k: RoomKit) {
  const game = litPrint(512, 288, (ctx, w, h) => {
    ctx.fillStyle = '#456e39'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 9; i++) {
      const x = i * 64
      ctx.fillStyle = '#f2f4dc'
      ctx.fillRect(x, 0, 2, h)
      ctx.font = '14px Arial'
      ctx.fillText(String((5 - Math.abs(i - 4)) * 10), x - 8, 222)
    }
    const r = seeded(17)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        const x = 249 + s * (11 + (i > 4 ? r() * 103 : 0)),
          y = i > 4 ? r() * 211 : 77 + i * 21
        ctx.fillStyle = '#26272058'
        ctx.beginPath()
        ctx.ellipse(x - 3, y + 7, 9, 5, 0, 0, pi * 2)
        ctx.fill()
        ctx.fillStyle = s > 0 ? '#dddcd5' : '#b71c30'
        ctx.fillRect(x - 6, y - 9, 12, 17)
        ctx.fillStyle = s > 0 ? '#1b2831' : '#fff2ed'
        ctx.beginPath()
        ctx.arc(x, y - 9, 6, 0, pi * 2)
        ctx.fill()
      }
    }
    ctx.fillStyle = '#17151e'
    ctx.fillRect(0, 243, 512, 45)
    ctx.fillStyle = '#a31920'
    ctx.fillRect(46, 243, 146, 45)
    ctx.font = 'bold 22px Arial'
    ctx.fillStyle = '#fffbd9'
    ctx.fillText('IND   17      PUR   10      4TH     01:13', 61, 273)
  })
  const scoreboard = litPrint(512, 288, (c, w, h) => {
    c.fillStyle = '#15161f'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#8e1e23'
    c.fillRect(0, 0, w, 76)
    c.fillStyle = '#fff8df'
    c.textAlign = 'center'
    c.font = 'bold 35px Georgia'
    c.fillText('BLOOMINGTON', 256, 52)
    c.font = 'bold 23px Arial'
    c.fillText('INDIANA          PURDUE', 256, 118)
    c.fillStyle = '#ffc759'
    c.font = 'bold 91px monospace'
    c.fillText('17  10', 256, 212)
    c.font = 'bold 24px Arial'
    c.fillText('4TH   ·   01:13', 256, 267)
  })
  for (const [i, x] of [-3.123, -1.331].entries()) {
    k.box(k.black, x, 2.618, -12.425, 1.624, 0.986, 0.117, 0, 0, 0.131)
    k.flat(i ? scoreboard : game, x, 2.61, -12.36, 1.552, 0.878, 0, 0.131)
  }
  k.box(k.black, 1.636, 2.355, -9.183, 0.127, 1.057, 1.793, 0, 0, 0, 0.129)
  k.flat(game, 1.566, 2.344, -9.183, 1.704, 0.969, -pi / 2, 0.129)
}

function patio(k: RoomKit, m: Mats, people: People) {
  k.flat(m.flooring, -1.2, 0, -15.367, 6.2, 5.134, 0, -pi / 2)
  k.box(k.black, -1.2, 3.154, -15.367, 6.2, 0.19, 5.134)
  for (let j = 0; j < 12; j++) k.box(k.black, -1.2, 3.011, -13.088 - 0.424 * j, 6.2, 0.112, 0.049)
  const night = glass(true)
  for (const s of [-1, 1]) {
    const x = -1.2 + s * 3.1
    k.box(k.black, x, 0.456, -15.365, 0.083, 0.912, 5.13)
    k.flat(night, x, 1.946, -15.365, 5.135, 2.12, (-s * pi) / 2)
    for (let j = 0; j < 4; j++) k.box(k.black, x, 1.912, -12.89 - j * 1.665, 0.111, 2.21, 0.067)
    k.box(k.black, x, 0.968, -15.365, 0.132, 0.09, 5.13)
  }
  k.box(k.black, -1.2, 0.471, -17.935, 6.2, 0.942, 0.085)
  k.flat(night, -1.2, 1.963, -17.935, 6.21, 2.18)
  for (let i = 0; i < 5; i++) k.box(k.black, -4.282 + i * 1.539, 1.898, -17.909, 0.078, 2.209, 0.107)
  const heat = glowing(0xff6609, 1.86)
  for (const x of [-3.267, 0.882]) {
    k.box(k.black, x, 2.867, -15.314, 0.467, 0.132, 1.466, 0.023)
    for (let j = -2; j <= 2; j++) k.box(heat, x + j * 0.068, 2.798, -15.314, 0.039, 0.014, 1.254)
  }
  for (const [x, z] of [
    [-3.214, -14.657],
    [-1.104, -16.728],
    [1.027, -16.313],
  ]) {
    k.bar(k.black, [x, 0.016, z], [x, 1.062, z], 0.05)
    for (const s of [-1, 1]) k.box(k.black, x, 0.056, z, 0.751, 0.081, 0.056, 0, (s * pi) / 4)
    k.box(m.rail, x, 1.096, z, 0.804, 0.07, 0.89, 0.017)
    k.shade(x, z, 2.36, 2.37)
    k.block(x, z, 0.804, 0.89)
    for (const s of [-1, 1]) {
      const b = z + s * 0.76
      stool(k, x, b, false)
      k.block(x, b, 0.438, 0.438)
      if (x < -3) people.seat(x, 0.775, b, s === 1 ? pi : 0)
    }
  }
  // Rear patio ceiling fan with a wire basket and mounting arm.
  k.box(k.black, -1.217, 2.415, -17.677, 0.085, 0.096, 0.496)
  for (let j = 1; j <= 6; j++)
    k.add(new T.TorusGeometry(j * 0.063, 0.006, 4, 28), k.black, -1.217, 2.415, -17.298)
  for (let j = 0; j < 8; j++)
    k.box(k.black, -1.217, 2.415, -17.294, 0.754, 0.012, 0.013, 0, 0, 0, (j * pi) / 8)
  k.bar(k.silver, [-1.217, 2.415, -17.518], [-1.217, 2.415, -17.287], 0.066)
  const rotor = new T.Group()
  for (let j = 0; j < 2; j++) {
    const blade = new T.Mesh(new T.BoxGeometry(0.68, 0.107, 0.029), k.black)
    blade.rotation.z = (j * pi) / 2
    rotor.add(blade)
  }
  rotor.position.set(-1.217, 2.415, -17.39)
  k.scene.add(rotor)
  k.point(-2.001, 2.52, -15.402, 7.965, 5.64, 0xffb074)
  return rotor
}

function garland(k: RoomKit) {
  const amber = glowing(0xff4b1a, 1.9)
  function strand(x1: number, z1: number, x2: number, z2: number, n: number, y: number) {
    function at(i: number): [number, number, number] {
      const t = i / n
      return [x1 + (x2 - x1) * t, y - 0.196 * Math.sin(t * pi), z1 + (z2 - z1) * t]
    }
    for (let i = 0; i < n; i++) {
      const p = at(i),
        q = at(i + 1)
      k.bar(k.black, p, q, 0.007, 0.007, 5)
      const [x, b, z] = p
      k.box(k.black, x, b - 0.031, z, 0.03, 0.063, 0.027)
      k.add(new T.SphereGeometry(0.033, 7, 5), i % 3 === 0 ? amber : k.lamp, x, b - 0.081, z)
    }
  }
  strand(1.658, -7.09, 1.658, -2.472, 13, 2.983)
  strand(-3.586, -3.229, -3.586, -10.624, 24, 3.136)
  strand(-4.091, -16.453, 1.787, -16.453, 16, 2.861)
  strand(-4.091, -13.634, 1.787, -13.634, 16, 2.861)
  strand(-4.066, -12.219, 1.598, -12.219, 18, 3.007)
}
export function alleyBar() {
  const k = new RoomKit('The Alley Bar · 210 W Kirkwood', true)
  const m = surfaces(),
    people = guests(k)
  architecture(k, m)
  bar(k, people)
  tickets(k)
  wallTables(k, m, people)
  screens(k)
  const rotor = patio(k, m, people)
  garland(k)
  const fan = new T.Group()
  k.bar(k.black, [-0.54, 2.816, -5.598], [-0.54, 3.24, -5.598], 0.026)
  k.bar(mahogany, [-0.54, 2.716, -5.598], [-0.54, 2.87, -5.598], 0.164)
  for (let i = 0; i < 2; i++) {
    const blade = new T.Mesh(new T.BoxGeometry(1.688, 0.039, 0.162), k.black)
    blade.rotation.y = (i * pi) / 2
    fan.add(blade)
  }
  fan.position.set(-0.54, 2.808, -5.598)
  k.scene.add(fan)
  if (!small) {
    k.point(-1.392, 2.207, 0.957, 9.127, 5.77, 0xb5d9ff)
    k.point(-1.057, 2.323, -11.747, 5.62, 4.45, 0xadbfff)
  }
  for (const obj of k.scene.children) {
    if (obj instanceof T.HemisphereLight) obj.intensity = 1.035
    if (obj instanceof T.DirectionalLight) obj.intensity = 0.887
  }
  k.done()
  const game = pullTabs()
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => x > -3.963 && x < 1.508 && z > -17.576 && z < 1.081 && k.clear(x, z),
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      game.tick(camera.position, still)
      if (!still) {
        fan.rotation.y += dt * 0.726
        rotor.rotation.z += dt * 3.43
      }
      people.update(dt, camera, still)
    },
    leave: game.leave,
  }
}
