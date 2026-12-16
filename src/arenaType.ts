import { atlasContext } from './atlas'
// Printed textiles and lit displays occupy separate regions in one atlas.
import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { trident } from './arenaFloor'
type Rect = [number, number, number, number]
const cream = '#fff7e6',
  red = '#890e24',
  black = '#100f16'
const pi = Math.PI
export function graphics(group: T.Group) {
  const atlas = document.createElement('canvas')
  const c = atlasContext(atlas, 2048, 2048)
  const fill = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const text = (
    s: string,
    x: number,
    y: number,
    w: number,
    h: number,
    color = cream,
    style = '700 142px Arial, sans-serif',
  ) => {
    c.save()
    c.translate(x, y)
    c.font = style
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const m = c.measureText(s)
    c.scale(w / m.width, h / Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent))
    c.fillStyle = color
    c.fillText(s, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5)
    c.restore()
  }
  const serif = 'bold 138px Georgia, serif'
  const panel = (x: number, y: number, w: number, h: number, color: string): Rect => {
    fill(x, y, w, h, color)
    return [x + 2, y + 2, w - 4, h - 4]
  }
  const years = [1940, 1953, 1976, 1981, 1987]
  const championships = years.map((year, i) => {
    const x = 304 * i,
      mid = x + 150
    const a = panel(x, 0, 300, 732, '#8a1028')
    for (let k = 0; k < 300; k += 2) fill(x + k, 0, 1, 732, '#ffdcb90a')
    for (let k = 0; k < 732; k += 3) fill(x, k, 300, 1, '#46001413')
    c.strokeStyle = '#ddb3986e'
    c.lineWidth = 2
    c.strokeRect(x + 8, 8, 284, 716)
    text('INDIANA', mid, 104, 196, 58)
    text('UNIVERSITY', mid, 184, 234, 55)
    text('NCAA', mid, 300, 245, 84)
    text('BASKETBALL', mid, 422, 236, 56)
    text('CHAMPIONS', mid, 500, 237, 57)
    text(String(year), mid, 626, 162, 66)
    const light = c.createLinearGradient(x, 0, x + 300, 0)
    for (let n = 0; n <= 16; n++) light.addColorStop(n / 16, n % 2 ? '#1d001329' : '#ffe1d00b')
    c.fillStyle = light
    c.fillRect(x, 0, 300, 732)
    return a
  })
  const clock = panel(1522, 0, 524, 420, '#0b090c')
  const digits = 'bold 132px monospace'
  text('20:00', 1784, 92, 394, 104, '#ffb637', digits)
  text('30', 1784, 280, 265, 186, '#ff4229', digits)
  const logo = panel(1522, 426, 524, 306, '#a50e26')
  trident(c, 1784, 576, 252, cream)
  const main = panel(0, 740, 1140, 640, '#62071a')
  for (let k = 0; k < 38; k++) {
    c.beginPath()
    const x = k * 54 - 660
    c.moveTo(x, 1270)
    c.lineTo(x + 482, 741)
    c.lineTo(x + 528, 741)
    c.lineTo(x + 36, 1270)
    c.fillStyle = k % 3 === 0 ? '#a70e28' : '#901125'
    c.fill()
  }
  fill(0, 740, 1140, 10, '#f3d7bd')
  fill(0, 1264, 1140, 116, '#18121c')
  fill(0, 1262, 1140, 5, '#eacfad')
  trident(c, 570, 912, 248, cream)
  text('I N D I A N A', 570, 1125, 802, 122, cream, serif)
  text('B A S K E T B A L L', 570, 1226, 433, 29)
  text('INDIANA    0', 223, 1324, 331, 45)
  text('20:00', 570, 1324, 162, 48, '#ffdb84', digits)
  text('0    VISITOR', 919, 1324, 328, 45)
  for (let j = 742; j < 1376; j += 4) fill(0, j, 1140, 1, '#2a01152f')
  const aux = panel(1152, 744, 892, 212, black)
  text('INDIANA', 1325, 789, 211, 37)
  text('VISITOR', 1871, 789, 214, 37)
  for (const x of [1325, 1871]) text('0', x, 887, 63, 87, '#ff3821', digits)
  text('20:00', 1598, 821, 242, 78, '#ffbf42', digits)
  text('PERIOD     1', 1598, 907, 178, 29)
  const seat = panel(1152, 966, 890, 290, '#7d0c27')
  text('INDIANA', 1597, 1112, 748, 151, cream, serif)
  const exit = panel(1152, 1268, 420, 111, '#087343')
  text('E X I T', 1362, 1324, 255, 65)
  const endmark = panel(1582, 1268, 462, 111, red)
  text('H O O S I E R S', 1813, 1324, 401, 63, cream, serif)
  const title = panel(0, 1389, 2048, 131, black)
  text('SIMON SKJODT ASSEMBLY HALL', 1024, 1457, 1961, 93, cream, serif)
  const record = [
    ["MEN'S", 'BIG TEN', 'CHAMPIONS', '1926  1928', '1936  1953', '1954  1957', '1958  1967'],
    [
      "MEN'S",
      'BIG TEN',
      'CHAMPIONS',
      '1973  1974',
      '1975  1976',
      '1980  1981',
      '1983  1987',
      '1989  1991',
      '1993  2002',
      '2013  2016',
    ],
    ["MEN'S", 'NCAA', 'FINAL FOUR', '1940  1953', '1973  1976', '1981  1987', '1992  2002'],
    ["MEN'S", 'NIT', 'CHAMPIONS', '1979'],
    ['WOMEN’S', 'BIG TEN', 'CHAMPIONS', '1983  2023'],
    ['WOMEN’S', 'BIG TEN', 'TOURNAMENT', 'CHAMPIONS', '2002'],
    ['WOMEN’S', 'WNIT', 'CHAMPIONS', '2018'],
  ]
  const accolades = record.map((lines, i) => {
    const x = i * 205
    const a = panel(x, 1530, 198, 516, '#741024')
    lines.forEach((s, n) => text(s, x + 99, 1585 + n * 44, Math.min(164, s.length * 18), n < 3 ? 31 : 26))
    return a
  })
  const club = panel(1439, 1530, 607, 134, red)
  text('HENKE SPIRIT OF ’76 CLUB', 1742, 1596, 564, 68)
  const flag = panel(1439, 1672, 607, 374, cream)
  for (let i = 0; i < 13; i += 2) fill(1439, 1672 + (i * 374) / 13, 607, 374 / 13, '#a11d33')
  fill(1439, 1672, 246, 202, '#1e3555')
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 6 - (i % 2); j++) {
      c.beginPath()
      c.arc(1460 + 40 * j + 20 * (i % 2), 1691 + 20 * i, 4, 0, 2 * pi)
      c.fillStyle = cream
      c.fill()
    }
  const map = new T.CanvasTexture(atlas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const printed: T.BufferGeometry[] = [],
    lit: T.BufferGeometry[] = []
  function sign(
    rect: Rect,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw = 0,
    mode: 'screen' | 'fabric' | 'paint' = 'screen',
    tilt = 0,
  ) {
    const cloth = mode === 'fabric'
    const g = new T.PlaneGeometry(w, h, cloth ? 24 : 1, cloth ? 12 : 1)
    const p = g.attributes.position,
      uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const a = uv.getX(i),
        b = uv.getY(i)
      if (cloth) {
        p.setZ(
          i,
          (0.024 + 0.067 * (1 - b)) * Math.sin(a * 15 * pi + b * 0.68) +
            0.06 * Math.sin(a * 3 * pi + b * 1.1),
        )
        p.setY(i, p.getY(i) - 0.052 * Math.sin(a * pi) * (1 - b))
      }
      uv.setXY(i, (rect[0] + a * rect[2]) / 2048, 1 - (rect[1] + (1 - b) * rect[3]) / 2048)
    }
    if (cloth) g.computeVertexNormals()
    g.rotateX(tilt).rotateY(yaw).translate(x, y, z)
    if (mode === 'screen') lit.push(g)
    else printed.push(g)
  }
  function finish() {
    const ink = new T.MeshStandardMaterial({
      map,
      side: T.DoubleSide,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.34,
      roughness: 0.78,
    })
    const display = new T.MeshBasicMaterial({ map, color: new T.Color(1.45, 1.45, 1.45) })
    if (printed.length) group.add(new T.Mesh(mergeGeometries(printed), ink))
    if (lit.length) group.add(new T.Mesh(mergeGeometries(lit), display))
  }
  return {
    championships,
    clock,
    logo,
    main,
    aux,
    seat,
    exit,
    endmark,
    title,
    accolades,
    club,
    flag,
    sign,
    finish,
  }
}
