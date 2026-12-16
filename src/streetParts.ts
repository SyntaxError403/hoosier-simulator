import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const V = T.Vector3,
  pi = Math.PI
type Vec = [number, number, number]

// Bind-space IK. Fit to the actual reach of each rig once, before placing
// its actor in the scene. Riders and seated students share these chains.
export function chains(rig: T.Object3D) {
  const bone = (id: string) => rig.getObjectByName(id)!
  const point = (b: T.Object3D) => b.getWorldPosition(new V())
  rig.updateMatrixWorld(true)
  const clips = new Map<T.Object3D, T.Quaternion[]>()
  const rotations = new Map<T.Object3D, T.Quaternion>()
  rig.traverse((b) => rotations.set(b, b.getWorldQuaternion(new T.Quaternion())))
  function orient(b: T.Object3D, rot: T.Quaternion) {
    b.quaternion.copy(
      b.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(rot).multiply(rotations.get(b)!),
    )
    b.updateMatrixWorld(true)
  }
  const pitch = (theta: number) => new T.Quaternion().setFromAxisAngle(new V(1, 0, 0), theta)
  const chain = (a: T.Object3D, b: T.Object3D, c: T.Object3D) => {
    const u = point(b).sub(point(a)),
      v = point(c).sub(point(b)),
      l = u.length(),
      m = v.length()
    u.normalize()
    v.normalize()
    return (tip: T.Vector3, bend: T.Vector3) => {
      const dir = tip.sub(point(a)),
        d = T.MathUtils.clamp(dir.length(), 0.05, l + m - 0.0001)
      dir.normalize()
      const reach = (d * d + l * l - m * m) / (2 * d)
      const normal = bend.addScaledVector(dir, -bend.dot(dir)).normalize()
      const joint = normal
        .multiplyScalar(Math.sqrt(Math.max(0, l * l - reach * reach)))
        .addScaledVector(dir, reach)
      orient(a, new T.Quaternion().setFromUnitVectors(u, joint.clone().normalize()))
      orient(b, new T.Quaternion().setFromUnitVectors(v, dir.multiplyScalar(d).sub(joint).normalize()))
    }
  }
  const sides = ['L', 'R'].map((s, i) => {
    const limb = (id: string) => bone(id + '_' + s)
    const foot = limb('foot'),
      hand = limb('hand')
    const leg = chain(limb('thigh'), limb('calf'), foot),
      arm = chain(limb('upperarm'), limb('forearm'), hand)
    for (const b of [limb('thigh'), limb('calf'), foot]) clips.set(b, [])
    return { side: i === 0 ? 1 : -1, leg, arm, foot, hand }
  })
  const hips = bone('hips')

  return { hips, bone, sides, pitch, orient, clips }
}

// Local +Z is the forward axis. Merge parts by motion group, with vertex
// colors for the frame paint, tape, spokes, rubber, saddle and drivetrain.
export function parts(parent: T.Group, material: T.MeshStandardMaterial) {
  const pieces: T.BufferGeometry[] = []
  function add(g: T.BufferGeometry, c: number) {
    if (g.index) g = g.toNonIndexed()
    const count = g.attributes.position.count,
      colors = new Float32Array(count * 3),
      color = new T.Color(c)
    for (let i = 0; i < count; i++) color.toArray(colors, i * 3)
    pieces.push(g.setAttribute('color', new T.BufferAttribute(colors, 3)))
  }
  function rail(a: Vec, b: Vec, r: number, c: number) {
    const v = new V(...b).sub(new V(...a))
    const g = new T.CylinderGeometry(r, r, v.length(), r < 0.003 ? 4 : 10)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), v.normalize()))
    add(g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c)
  }
  const ring = (r: number, w: number, c: number, x = 0, y = 0, z = 0) =>
    add(new T.TorusGeometry(r, w, 8, 60).rotateY(pi / 2).translate(x, y, z), c)
  function done() {
    const mesh = new T.Mesh(mergeGeometries(pieces), material)
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  function box(c: number, x: number, y: number, z: number, w: number, h: number, d: number, r = 0, tilt = 0) {
    const g = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d)
    add(g.rotateX(tilt).translate(x, y, z), c)
  }
  return { add, rail, ring, box, done }
}
