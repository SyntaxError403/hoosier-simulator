import * as T from 'three/webgpu'

// Local ambience only. Never send NPC lines over the multiplayer channel.
const lines: Record<string, string[]> = {
  campus: [
    'Meet at Sample Gates?',
    'Anyone heading to Wells?',
    'Is the B bus here yet?',
    'Little Five week!',
    'I left my CrimsonCard at home.',
    'See you at the IMU.',
    'Race you to Showalter!',
    'Which way to Ballantine?',
    'Study break at Dunn Meadow?',
    'Go Hoosiers!',
    'Hoo hoo hoo… Hoosiers!',
    'Save me a seat in Hodge.',
  ],
  kirkwood: [
    'Pizza X or Mother Bear’s?',
    'Meet you at the Gates.',
    'Who’s going to Upstairs?',
    'I could go for BuffaLouie’s.',
    'Kirkwood’s packed tonight.',
  ],
  queue: [
    'Is this the line for KOK?',
    'Did you get LineLeap?',
    'We’re almost at the corner!',
    'Meet us out back.',
    'How long’s the wait?',
  ],
  kok: [
    'Did you save my KOK cup?',
    'Breadsticks for the table?',
    'The DJ’s out back!',
    'Meet you by the stairs.',
  ],
  nicks: ['Who sank the Biz?', 'Pass the Biz fries!', 'Your turn to pour.'],
  vid: ['I’ve got next game.', 'Did Mike check your ID?', 'Eight ball, corner pocket.'],
  cellar: ['Meet you by the disco ball.', 'I love this track!'],
  cade: ['One more round?', 'Who got the high score?'],
  sports: ['See you in the Jungle!', 'Meet me in the Atrium.'],
  bluebird: ['Who’s opening tonight?', 'One more song!', 'See you by the stage.'],
  attic: ['Parker’s up next!', 'Two-drink minimum, right?', 'Don’t sit in the front row.'],
  alley: ['Any luck with the pull tabs?', 'Save me a spot on the patio.'],
  brothers: ['Upstairs or down here?', 'Is the IU game on?'],
  yogis: ['Turn up the game!', 'Who ordered wings?'],
  game: ['Go Big Red!', 'Is that the Marching Hundred?', 'See you at the tailgate!'],
}
const canvas = document.createElement('canvas')
canvas.width = 768
canvas.height = 144
const ctx = canvas.getContext('2d')!
const texture = new T.CanvasTexture(canvas)
texture.colorSpace = T.SRGBColorSpace
texture.generateMipmaps = false
texture.minFilter = T.LinearFilter
const bubble = new T.Sprite(
  new T.SpriteMaterial({ map: texture, depthWrite: false, toneMapped: false, fog: false }),
)
bubble.name = 'NPC speech'
bubble.center.set(0.5, 0)
bubble.renderOrder = 20
const point = new T.Vector3()
const previous = new Map<string, number>()
const toggle = document.querySelector<HTMLInputElement>('#chatter')!
try {
  toggle.checked = localStorage.getItem('hoosier.chatter') !== 'off'
} catch {
  /* Storage may be disabled in an embedded browser. */
}
toggle.onchange = () => {
  try {
    localStorage.setItem('hoosier.chatter', toggle.checked ? 'on' : 'off')
  } catch {
    /* Keep the setting for this session. */
  }
}
let lastSpeaker: object | undefined
let speaker: object | undefined,
  next = 0,
  until = 0,
  now = 0,
  enabled = false
export function beginChatter(t: number, allowed: boolean) {
  now = t
  bubble.visible = false
  if (speaker && now >= until) {
    lastSpeaker = speaker
    speaker = undefined
  }
  enabled =
    allowed &&
    toggle.checked &&
    (speaker !== undefined || now >= next) &&
    !document.querySelector('dialog[open],#groupPanel:not([hidden])')
}
function write(key: string) {
  const options = lines[key] ?? lines.campus
  const index =
    ((previous.get(key) ?? -1) + 1 + Math.floor(Math.random() * (options.length - 1))) % options.length
  previous.set(key, index)
  const line = options[index]
  ctx.clearRect(0, 0, 768, 144)
  ctx.font = '600 43px system-ui'
  const w = Math.min(756, ctx.measureText(line).width + 74)
  ctx.fillStyle = '#fffaf0'
  ctx.beginPath()
  ctx.roundRect(384 - w / 2, 6, w, 105, 42)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(360, 105)
  ctx.lineTo(384, 140)
  ctx.lineTo(408, 105)
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#481223'
  ctx.fillText(line, 384, 57, 680)
  texture.needsUpdate = true
}
export function chatter(
  id: object,
  camera: T.PerspectiveCamera,
  x: number,
  y: number,
  z: number,
  key?: string,
) {
  if (!enabled || (speaker && speaker !== id)) return
  point.set(x, y, z)
  const dist = point.distanceTo(camera.position)
  if (dist < 1.65 || dist > 12) return
  point.project(camera)
  if (
    point.z < 0 ||
    point.z > 1 ||
    Math.abs(point.x) > (camera.aspect < 1 ? 0.38 : 0.67) ||
    point.y > 0.57 ||
    point.y < -0.52
  )
    return
  if (!speaker) {
    if (id === lastSpeaker && now < next + 1000) return
    speaker = id
    until = now + 3400
    next = until + 4100 + Math.random() * 3200
    write(key ?? (Math.abs(z) < 15 && x < -20 ? 'kirkwood' : z < -1200 ? 'game' : 'campus'))
  }
  bubble.position.set(x, y, z)
  const height = 2 * dist * Math.tan((camera.fov * Math.PI) / 360)
  const width = Math.min(height * camera.aspect * 0.59, height * 0.31)
  bubble.scale.set(width, (width * 144) / 768, 1)
  bubble.visible = true
}
export function showChatter(scene: T.Scene) {
  if (bubble.visible && bubble.parent !== scene) scene.add(bubble)
}
