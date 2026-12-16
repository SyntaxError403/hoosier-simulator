import * as T from 'three/webgpu'
import { recordScore } from './journalScore'
import { randomSource } from './site'

// Local coordinates of the directory cap and the five globes in pubGround.
const X = 14.74,
  top = 4.214 + 0.153 / 2,
  G = 9.81,
  pi = Math.PI,
  V = T.Vector3
const lights = [
  new V(X, 5.038, 0),
  new V(X + 0.352, 4.702, 0),
  new V(X - 0.352, 4.702, 0),
  new V(X, 4.702, 0.352),
  new V(X, 4.702, -0.352),
]
const clamp = T.MathUtils.clamp
const radius = 0.059,
  half = 0.014

function slice() {
  // Both cut sides use the same pulp pattern. The skin wraps around a
  // beveled, tapered half-moon, thicker at the rind than at the cut edge.
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const c = canvas.getContext('2d')!,
    rand = randomSource(1983)
  c.translate(256, 256)
  c.fillStyle = '#ffc007'
  c.fillRect(-256, -256, 512, 256)
  function circle(r: number, color: string) {
    c.beginPath()
    c.arc(0, 0, r, -pi, 0)
    c.fillStyle = color
    c.fill()
  }
  circle(239, '#fff4bc')
  circle(222, '#fff8cd')
  for (let i = 0; i < 6; i++) {
    const a = -pi + (i * pi) / 6 + 0.015,
      b = a + pi / 6 - 0.03
    const r = 213 + rand() * 8
    c.save()
    c.beginPath()
    c.arc(0, 0, r, a, b)
    c.arc(0, 0, 20, b, a, true)
    c.closePath()
    c.fillStyle = i % 2 ? '#ffdc49' : '#ffe268'
    c.fill()
    c.clip()
    for (let j = 0; j < 445; j++) {
      const alpha = a + rand() * (b - a)
      const range = 22 + rand() * 202
      c.fillStyle = rand() < 0.68 ? '#fffbc582' : '#ffbd2970'
      c.beginPath()
      c.ellipse(
        range * Math.cos(alpha),
        range * Math.sin(alpha),
        rand() * 13 + 3,
        0.74 + 1.62 * rand(),
        alpha,
        0,
        2 * pi,
      )
      c.fill()
    }
    if (i === 1 || i === 4) {
      const t = (a + b) / 2
      c.beginPath()
      c.ellipse(77 * Math.cos(t), 77 * Math.sin(t), 15, 6, t + 0.1, 0, 2 * pi)
      c.fillStyle = '#fff6c9'
      c.fill()
      c.strokeStyle = '#dcb457'
      c.stroke()
    }
    c.restore()
  }
  c.fillStyle = '#fff9d9'
  c.fillRect(-228, -4, 456, 4)
  for (let k = 0; k < 640; k++) {
    const t = pi * rand(),
      r = 239 + rand() * 18
    c.fillStyle = k % 2 ? '#ffe565' : '#ea9a08'
    c.fillRect(r * Math.cos(t), -r * Math.sin(t), 1.7, 1.7)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const material = new T.MeshStandardMaterial({
    map,
    roughness: 0.395,
    emissive: 0x5b3c01,
    emissiveIntensity: 0.27,
  })
  const outline = new T.Shape()
  outline.moveTo(radius, 0)
  outline.absarc(0, 0, radius, 0, pi, false)
  outline.lineTo(radius, 0)
  const shape = new T.ExtrudeGeometry(outline, {
    depth: 0.019,
    curveSegments: 21,
    bevelSize: 0.0022,
    bevelThickness: 0.0026,
    bevelSegments: 3,
  })
  const { position, uv } = shape.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i)
    uv.setXY(i, 0.5 + x / (2 * (radius + 0.0022)), Math.max(0, y / (radius + 0.0022)))
    position.setXYZ(i, x, y - 0.025, (z - 0.0095) * (0.74 + (0.47 * y) / radius))
  }
  shape.rotateX(-pi / 2)
  shape.computeVertexNormals()
  return { shape, material }
}

function fruit(group: T.Group) {
  const { shape, material } = slice()
  const flying = new T.Mesh(shape, material)
  flying.name = 'Flying lemon'
  flying.visible = false
  const placed = new T.InstancedMesh(shape, material, 32)
  placed.name = 'Lemon slices on the Upstairs directory'
  placed.frustumCulled = false
  placed.receiveShadow = true
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const c = canvas.getContext('2d')!,
    g = c.createRadialGradient(32, 32, 0, 32, 32, 31)
  g.addColorStop(0, '#360e00b3')
  g.addColorStop(0.55, '#3c160074')
  g.addColorStop(1, '#40130000')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  })
  const contacts = new T.InstancedMesh(new T.PlaneGeometry(0.152, 0.098).rotateX(-pi / 2), shade, 32)
  contacts.frustumCulled = false
  const obj = new T.Object3D()
  const fixed = [
    [-0.449, -0.312, -1.03, 0.11],
    [-0.415, -0.251, -0.36, 0.23],
    [-0.419, -0.023, 1.43, 0],
    [-0.393, 0.266, 0.91, -0.06],
    [-0.255, 0.456, 2.73, 0.11],
    [0.237, 0.418, 3.51, 0],
    [0.427, 0.421, 2.68, 0.33],
    [0.442, 0.218, 1.26, 0],
    [0.438, -0.185, -0.88, 0.14],
    [0.316, -0.447, 0.16, 0.09],
    [0.122, -0.45, 3.06, 0],
    [-0.247, -0.45, 0.21, 0],
    [-0.332, -0.413, 0.9, 0.36],
    [-0.133, -0.185, 2.19, 0.32],
    [0.187, 0.08, 1.27, -0.24],
  ]
  let count = 0,
    cursor = 0
  const set = (i: number, x: number, z: number, yaw: number, pitch = 0, lift = 0) => {
    obj.rotation.set(pitch, yaw, 0, 'YXZ')
    obj.position.set(x, top + half + 0.031 * Math.abs(Math.sin(pitch)) + lift, z)
    obj.updateMatrix()
    placed.setMatrixAt(i, obj.matrix)
    obj.position.y = top + 0.0016
    obj.rotation.set(0, yaw, 0)
    obj.updateMatrix()
    contacts.setMatrixAt(i, obj.matrix)
    count = Math.max(i + 1, count)
    placed.count = contacts.count = count
    placed.instanceMatrix.needsUpdate = contacts.instanceMatrix.needsUpdate = true
  }
  fixed.forEach(([x, z, a, p], i) => set(i, X + x, z, a, p))
  // A second slice can come to rest on the first. At an occupied
  // landing point update the topmost wedge rather than drawing overlapping
  // surfaces. Reuse the oldest dynamic slot once the cap fills.
  const previous = new T.Matrix4(),
    point = new V()
  function landing(x: number, z: number) {
    let overlap = -1
    for (let i = 0; i < count; i++) {
      placed.getMatrixAt(i, previous)
      point.setFromMatrixPosition(previous)
      if (Math.hypot(point.x - x, point.z - z) > 0.074) continue
      if (point.y > top + half + 0.017) return { index: i, lift: 0.023 }
      overlap = i
    }
    return { index: -1, lift: overlap < 0 ? 0 : 0.023 }
  }
  function land(position: T.Vector3, yaw: number) {
    const { index, lift } = landing(position.x, position.z)
    set(
      index >= 0 ? index : fixed.length + (cursor++ % (32 - fixed.length)),
      position.x,
      position.z,
      yaw,
      0,
      lift,
    )
  }
  group.add(placed, contacts, flying)
  return { flying, land, landing }
}

function controls() {
  const style = document.createElement('style')
  style.textContent = `
 #lemon-toss{
   position:fixed;bottom:29px;left:50%;transform:translateX(-50%);
   color:#fff9e5;background:#171e1bf2;white-space:nowrap;touch-action:manipulation;
   border-color:#fce08e77;padding:9px 14px;font-size:14px;font-weight:600;
   user-select:none;-webkit-user-select:none
 }
 #lemon-toss kbd{font:inherit;color:#ffdb65;margin-right:9px}
 #lemon-toss[data-hit="true"]{background:#fff1b7;color:#312108}
 #lemon-toss[data-hit="true"] kbd{color:#524116}
 #lemon-toss:hover{border-color:#ffdf75}
 #lemon-aim{
   position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
   width:10px;height:10px;pointer-events:none;
   border-radius:50%;border:1.7px solid #fff9db;box-shadow:0 0 4px #0008
 }
 #lemon-aim[data-close="true"]{border-color:#ffdf55;background:#ffdb657a}
 body:has(#lemon-toss:not([hidden])) #hint{display:none}
 @media (pointer:coarse),(max-width:780px){
   #lemon-toss{bottom:158px}
 }
 @media (max-height:430px){
   #lemon-toss{bottom:30px}
 }
 `
  document.head.append(style)
  const button = document.createElement('button'),
    reticle = document.createElement('div')
  button.id = 'lemon-toss'
  reticle.id = 'lemon-aim'
  button.innerHTML = '<kbd>F</kbd><span aria-live="polite">Toss a lemon</span>'
  button.setAttribute('aria-keyshortcuts', 'F')
  button.hidden = reticle.hidden = true
  document.body.append(button, reticle)
  return { button, reticle, status: button.querySelector('span')! }
}

// Measure angular error against the plane through the post. Pitch changes
// range. A centered toss aims for a clear spot beside the iron lamp base.
function sight(eye: T.Vector3, view: T.Vector3) {
  const dx = X - eye.x,
    dz = -eye.z,
    d = Math.hypot(dx, dz) || 1
  const front = (view.x * dx + view.z * dz) / d
  const across = (view.z * dx - view.x * dz) / d
  const visible = d < 13 && front > 0.89 && Math.abs(view.y - (4.61 - eye.y) / d) < 0.335
  const horizontal = (across * d) / Math.max(front, 0.1)
  const vertical = eye.y + (view.y * d) / Math.max(front, 0.1) - 4.607
  const tolerance = 0.113 + d * 0.023
  const close = Math.abs(horizontal) < tolerance && Math.abs(vertical) < tolerance + 0.097
  return { d, visible, close, horizontal, vertical, tolerance }
}

function trajectory(eye: T.Vector3, view: T.Vector3, attempt: number) {
  const aim = sight(eye, view)
  const toward = new V(X - eye.x, 0, -eye.z).normalize(),
    right = new V(-toward.z, 0, toward.x)
  const origin = eye.clone().addScaledVector(toward, 0.413).addScaledVector(right, 0.184)
  origin.y -= 0.194
  const time = clamp(0.514 + 0.063 * aim.d, 0.583, 1.163)
  const target = new V(X, top + half, 0)
  // Pick the nearest free corner. From a head-on view alternate the sides
  // of the stem, leaving a clear trajectory past the milk-glass globes.
  const ax = Math.abs(toward.x),
    az = Math.abs(toward.z)
  const sx = ax < 0.17 ? (attempt % 2 ? 1 : -1) : -Math.sign(toward.x)
  const sz = az < 0.17 ? (attempt % 2 ? 1 : -1) : -Math.sign(toward.z)
  target.x += sx * (0.195 + 0.093 * (attempt % 3) + 0.019 * ax)
  target.z += sz * (0.211 + 0.121 * (Math.floor(attempt / 3) % 2) + 0.053 * az)
  const excess = (v: number, dead: number) => Math.sign(v) * Math.max(0, Math.abs(v) - dead)
  target.addScaledVector(right, clamp(excess(aim.horizontal, aim.tolerance) * 1.43, -2.3, 2.3))
  target.addScaledVector(toward, clamp(excess(aim.vertical, aim.tolerance + 0.097) * 1.54, -2.1, 2.1))
  const velocity = target.clone().sub(origin).divideScalar(time)
  velocity.y += 0.5 * G * time
  return { origin, velocity, aim, time }
}

export function lemons(group: T.Group) {
  const { flying, land, landing } = fruit(group)
  const { button, status, reticle } = controls()
  const eye = new V(),
    view = new V(),
    inverse = new T.Matrix4()
  const velocity = new V(),
    start = new T.Quaternion(),
    end = new T.Quaternion(),
    normal = new V()
  const spin = new T.Euler()
  let visible = false,
    clock = 0,
    tries = 0,
    made = 0,
    feedback = '',
    until = 0
  let age = 0,
    settle = 0,
    yaw = 0,
    lift = 0,
    feedbackMiss = '',
    deflected = false
  function show(text: string, hit: boolean) {
    feedback = text
    until = clock + 1.64
    button.dataset.hit = String(hit)
  }
  function toss() {
    if (!visible || flying.visible || document.hidden || document.querySelector('dialog[open]')) return
    const plan = trajectory(eye, view, tries)
    const a = plan.aim
    feedbackMiss =
      Math.abs(a.horizontal) > Math.abs(a.vertical)
        ? a.horizontal > 0
          ? 'Aim left'
          : 'Aim right'
        : a.vertical > 0
          ? 'Aim lower'
          : 'Aim higher'
    tries++
    flying.visible = true
    flying.position.copy(plan.origin)
    velocity.copy(plan.velocity)
    yaw = tries * 2.39996
    age = settle = 0
    deflected = false
    until = 0
    button.dataset.hit = 'false'
    flying.rotation.set(-0.85, yaw, 0.32)
  }
  button.onclick = () => {
    button.blur()
    toss()
  }
  document.addEventListener('keydown', (e) => {
    if (
      e.code !== 'KeyF' ||
      !visible ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      document.querySelector('dialog[open]')
    )
      return
    e.preventDefault()
    if (!e.repeat) toss()
  })
  function advance(h: number) {
    const p = flying.position
    age += h
    if (settle > 0) {
      settle += h
      const t = Math.min(1, settle / 0.132)
      p.y = top + half + lift + 0.041 * Math.sin(pi * t)
      flying.quaternion.slerpQuaternions(start, end, t)
      if (t === 1) {
        land(p, yaw)
        flying.visible = false
        made++
        recordScore('lemons', made)
        show('On the post!', true)
      }
      return
    }
    const previousY = p.y
    p.addScaledVector(velocity, h)
    p.y -= 0.5 * G * h * h
    velocity.y -= G * h
    flying.quaternion.setFromEuler(spin.set(-0.85 + age * 9.14, yaw + age * 5.67, 0.32 + age * 4.13))
    for (let i = 0; i < lights.length; i++) {
      const r = (i ? 0.174 : 0.202) + 0.029
      normal.subVectors(p, lights[i])
      if (normal.lengthSq() >= r * r) continue
      normal.normalize()
      p.copy(lights[i]).addScaledVector(normal, r)
      if (velocity.dot(normal) < 0) {
        velocity.reflect(normal).multiplyScalar(0.37)
        deflected = true
      }
    }
    const x = Math.abs(p.x - X),
      z = Math.abs(p.z)
    if (Math.hypot(x, z) < 0.132 && p.y < 4.54 && p.y > top) {
      normal.set(p.x - X, 0, p.z).normalize()
      p.x = X + normal.x * 0.136
      p.z = normal.z * 0.136
      if (velocity.dot(normal) < 0) velocity.reflect(normal).multiplyScalar(0.29)
      deflected = true
    }
    if (p.y <= top + half && previousY > top + half && x < 0.477 && z < 0.47) {
      start.copy(flying.quaternion)
      end.setFromAxisAngle(normal.set(0, 1, 0), yaw)
      lift = landing(p.x, p.z).lift
      settle = h
      p.y = top + 0.028 + lift
    } else if (p.y < 2.95 || age > 2.8) {
      flying.visible = false
      show(deflected ? 'Off the light' : feedbackMiss, false)
    }
  }
  return (dt: number, camera: T.PerspectiveCamera, upstairs: boolean) => {
    if (!upstairs) {
      if (visible || flying.visible) {
        button.hidden = reticle.hidden = true
        visible = flying.visible = false
        until = 0
      }
      return
    }
    group.updateWorldMatrix(true, false)
    inverse.copy(group.matrixWorld).invert()
    eye.copy(camera.position).applyMatrix4(inverse)
    camera.getWorldDirection(view).transformDirection(inverse)
    const aim = sight(eye, view)
    visible = aim.visible
    const elapsed = clamp(dt, 0, 0.1)
    clock += elapsed
    if (flying.visible && elapsed > 0) {
      const steps = Math.ceil(elapsed * 240)
      for (let i = 0; i < steps && flying.visible; i++) advance(elapsed / steps)
    }
    button.hidden = !visible
    reticle.hidden = !visible || flying.visible
    if (!visible) return
    const accurate = String(aim.close)
    if (reticle.dataset.close !== accurate) reticle.dataset.close = accurate
    if (clock > until && button.dataset.hit !== 'false') button.dataset.hit = 'false'
    const prompt = flying.visible ? 'In the air…' : clock < until ? feedback : 'Toss a lemon'
    const message = prompt + (tries ? ' · ' + made + ' / ' + tries : '')
    if (status.textContent !== message) status.textContent = message
  }
}
