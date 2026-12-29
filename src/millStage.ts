import * as T from 'three/webgpu'
import { trident } from './arenaFloor'
import { stageX, millFloor } from './tradesSite'

function artwork(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map, toneMapped: false })
}

// Re-draw the projected slide and roll-ups in the supplied Demo Day photos.
function faculty() {
  return artwork(1200, 800, (c) => {
    c.fillStyle = '#fdfdff'
    c.fillRect(0, 0, 1200, 800)
    c.fillStyle = '#202e6c'
    c.font = 'bold 48px Georgia'
    c.fillText('The Faculty Problem', 56, 104)
    c.fillStyle = '#d9edf9'
    c.fillRect(54, 147, 1092, 590)
    for (const [n, title, line1, line2] of [
      [0, '63%', 'recruit undergrads', 'in their labs'],
      [1, '750+', 'cold emails in', 'one department'],
    ] as const) {
      const y = 289 + 280 * n
      c.fillStyle = '#203a91'
      c.font = 'bold 132px Georgia'
      c.fillText(title, 638, y)
      c.font = '46px Georgia'
      c.fillText(line1, 638, y + 63)
      c.fillText(line2, 638, y + 117)
    }
    c.fillStyle = '#182970'
    c.fillRect(219, 350, 140, 221)
    c.strokeStyle = '#182970'
    c.lineWidth = 35
    c.lineJoin = 'round'
    c.stroke(new Path2D('M235 417 L167 338 L212 243 M342 417 L412 338 L369 243'))
    c.fillStyle = 'white'
    c.beginPath()
    c.arc(289, 281, 73, 0, Math.PI * 2)
    c.fill()
    c.lineWidth = 4
    for (const x of [260, 317]) {
      c.beginPath()
      c.arc(x, 276, 22, 0, Math.PI * 2)
      c.stroke()
    }
    c.stroke(new Path2D('M282 276 H295 M266 318 L279 311 L292 318 L305 311 L316 318'))
    c.fill(new Path2D('M242 350 H336 L289 443 Z'))
    c.fillStyle = '#8888bc'
    c.fill(new Path2D('M282 352 H296 L301 397 L289 419 L277 397 Z'))
    c.lineWidth = 2
    c.strokeStyle = '#6470ac'
    const envelope = (x: number, y: number, a: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.fillStyle = 'white'
      c.fillRect(-26, -17, 52, 34)
      c.strokeRect(-26, -17, 52, 34)
      c.stroke(new Path2D('M-26 -17 L0 2 L26 -17'))
      c.restore()
    }
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < i + 3; j++)
        envelope(289 + (j - 1 - i / 2) * 40, 475 + 29 * i, 0.36 * Math.sin(j * 8 + i))
    for (let i = 0; i < 4; i++) envelope(475 + 41 * Math.sin(i * 3.7), 216 + i * 86, 0.41 * Math.cos(i * 3))
  })
}

function rollup(iu: boolean) {
  return artwork(480, 1200, (c) => {
    c.fillStyle = iu ? '#961e26' : '#521988'
    c.fillRect(0, 0, 480, 1200)
    c.textAlign = 'center'
    if (iu) {
      for (let j = 0; j < 31; j++)
        for (let i = 0; i < 10; i++) {
          c.fillStyle = 'rgba(49,8,23,' + (0.08 + 0.065 * Math.sin(i * 13 + j)) + ')'
          const x = i * 50,
            y = j * 40
          c.beginPath()
          c.moveTo(x, y)
          c.lineTo(x + 48, y)
          c.lineTo(x + 24, y + 39)
          c.fill()
        }
      c.fillStyle = '#fff8ed'
      c.fillRect(139, 79, 202, 252)
      trident(c, 240, 204, 187, '#991b25')
      c.font = 'bold 71px Arial'
      c.fillText('INNOVATES', 240, 437, 438)
      c.font = '1000 135px Arial'
      ;['CREATE', 'INNOVATE', 'LAUNCH'].forEach((word, i) => c.fillText(word, 240, 676 + i * 116, 468))
      c.font = 'bold 29px Arial'
      c.fillText('innovate.iu.edu', 240, 975)
      c.fill(
        new Path2D(
          'M0 1200 V1140 H43 V1090 L82 1035 L121 1090 V1140 H272 V1115 H328 V1070 L370 1030 L412 1070 V1115 H480 V1200Z',
        ),
      )
    } else {
      c.fillStyle = '#ffe550'
      c.font = '1000 172px Arial'
      c.fillText('AMP.', 240, 189, 403)
      c.font = 'bold 60px Arial'
      c.fillText('Bloomington', 240, 265, 420)
      c.fillStyle = 'white'
      c.font = 'bold 63px Arial'
      c.fillText('∿', 240, 495)
      ;['Ideas.', 'Connections.', 'Possibilities.'].forEach((word, i) =>
        c.fillText(word, 240, 645 + i * 89, 415),
      )
    }
  })
}
export function stageGraphics(group: T.Group) {
  const screen = faculty(),
    iu = rollup(true),
    amp = rollup(false)
  const closing = artwork(1200, 800, (c) => {
    c.fillStyle = '#0b1019'
    c.fillRect(0, 0, 1200, 800)
    c.fillStyle = '#bce6fb'
    c.font = '900 103px Arial'
    c.textAlign = 'center'
    c.fillText('THANK YOU.', 600, 195)
    c.strokeStyle = c.fillStyle
    c.lineWidth = 16
    c.beginPath()
    c.arc(600, 449, 161, 0, Math.PI * 2)
    c.stroke()
    c.fill(new Path2D('M477 364 H737 L704 409 H608 L560 559 L524 515 L561 409 H477Z M645 434 H702 L599 561Z'))
    c.fillStyle = '#66ef70'
    c.fillRect(0, 751, 1200, 49)
  })
  const displays: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = []
  function panel(mat: T.MeshBasicMaterial, x: number, y: number, z: number, w: number, h: number) {
    const face = new T.Mesh(new T.PlaneGeometry(w, h), mat)
    face.position.set(stageX + x, millFloor + y, z)
    group.add(face)
    return face
  }
  for (const s of [-1, 1]) {
    panel(iu, s * 0.735, 1.475, -652.23, 1.13, 2.64)
    panel(amp, s * 4.86, 1.345, -652.21, 1.02, 2.36)
    displays.push(panel(screen, s * 2.85, 1.944, -652.09, 2.74, 1.81))
  }
  return (t: number) => {
    for (const display of displays) display.material = t % 28 < 21 ? screen : closing
  }
}
