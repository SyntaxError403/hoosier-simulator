import * as T from 'three/webgpu'
import { paint, RoomKit } from './campusFurniture'
import { phone, safeStart } from './resources'

// One locally encoded, silent multiview from the game's own gameplay reel.
// A fixed-size canvas lets a static poster and moving pictures use the same
// GPU allocation even on Safari when autoplay is unavailable.
export function commonsWall(k: RoomKit) {
  const w = 24 * 0.3048,
    h = w / 2,
    z = -10.6,
    y = 5.08
  const width = phone || safeStart ? 768 : 1280
  const map = paint(width, width / 2, (c, w, h) => {
    c.fillStyle = '#901328'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.font = 'bold 56px Georgia'
    c.fillText('The Media School', w / 2, h / 2)
  })
  map.name = 'Franklin Hall multiview'
  map.generateMipmaps = false
  map.minFilter = T.LinearFilter
  map.anisotropy = 1
  const c = map.image.getContext('2d')!
  const face = new T.MeshBasicMaterial({ map, toneMapped: false })
  k.flat(face, 0, y, z, w, h)
  k.box(k.black, 0, y, z - 0.055, w + 0.066, h + 0.066, 0.102)
  k.box(k.silver, 0, y + h / 2 + 0.047, z - 0.052, w + 0.08, 0.062, 0.137)
  // The service side is visible from the upper corridor.
  for (let i = 0; i < 8; i++) {
    const x = ((i - 3.5) * w) / 8
    for (let j = 0; j < 4; j++) {
      const v = y + ((j - 1.5) * h) / 4
      k.box(0x39383b, x, v, z - 0.121, w / 8 - 0.024, h / 4 - 0.024, 0.044)
      k.box(k.black, x, v, z - 0.166, 0.205, 0.39, 0.068)
      for (const d of [-1, 1]) k.box(0x23262c, x + d * 0.292, v, z - 0.15, 0.084, 0.24, 0.02)
    }
  }
  for (const s of [-1, 1]) {
    for (const i of [1.12, 3.39]) k.bar(k.silver, [i * s, y + h / 2, z - 0.04], [i * s, 9.46, z - 0.04], 0.012)
    k.box(k.silver, s * 3.84, 4.16, z - 0.06, 0.17, 1.62, 0.17, 0.035)
    k.box(0x515255, s * 3.84, 4.16, z + 0.028, 0.136, 1.54, 0.012)
  }
  const poster = new Image()
  const video = document.createElement('video')
  video.muted = video.loop = video.playsInline = true
  let active = false,
    playing = false,
    failed = false,
    frame = -1
  function draw(image: HTMLImageElement | HTMLVideoElement) {
    c.drawImage(image, 0, 0, width, width / 2)
    map.needsUpdate = true
  }
  poster.onload = () => {
    if (frame < 0) draw(poster)
  }
  poster.src = '/rooms/commons.jpg'
  function pause() {
    playing = false
    video.pause()
  }
  function visibility() {
    if (document.hidden) pause()
  }
  function update(camera: T.PerspectiveCamera, still: boolean) {
    if (!active) {
      active = true
      document.addEventListener('visibilitychange', visibility)
    }
    const pos = camera.position
    const dir = camera.getWorldDirection(forward)
    const facing = dir.x * -pos.x + dir.y * (y - pos.y) + dir.z * (z - pos.z)
    if (still || safeStart || document.hidden || pos.z < z || facing < -w / 2 || failed) {
      if (playing) pause()
      return
    }
    if (!playing) {
      playing = true
      if (!video.src) video.src = '/rooms/commons.mp4'
      void video.play().catch((e) => {
        if (e.name !== 'AbortError') failed = true
      })
    }
    const next = Math.floor(video.currentTime * 12)
    if (frame === next || video.readyState < 2) return
    draw(video)
    frame = next
  }
  const forward = new T.Vector3()
  function leave() {
    active = false
    pause()
    document.removeEventListener('visibilitychange', visibility)
    if (video.src) {
      video.removeAttribute('src')
      video.load()
      frame = -1
    }
    failed = false
  }
  return { update, leave }
}
