import * as T from 'three/webgpu'
import { phone } from './resources'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { V, m, rail, add } from './builder'
import { treeSite } from './world'
import { beds, inside, level, randomSource } from './site'

const rng = randomSource(1838)
import { vegetation, spray } from './canopy'
// Curl both edges above the path. A shallow ridge follows the midrib.
function fallenLeaf() {
  const geometry = new T.PlaneGeometry(2, 2, 4, 8)
  const p = geometry.attributes.position
  const tones = []
  for (let i = 0; i < p.count; i++) {
    const w = p.getX(i),
      y = p.getY(i)
    const width = Math.sqrt(Math.max(0.0004, 1 - y * y)) * (0.82 - 0.22 * y)
    p.setXYZ(i, w * width + 0.07 * y * y, y, 0.04 + 0.48 * w * w + 0.22 * y * y + 0.08 * Math.sin(y * 5 + w))
    const value = (w === 0 ? 0.87 : 0.61) + y * 0.16
    tones.push(value, value * 0.94, value * 0.81)
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
  geometry.computeVertexNormals()
  return geometry
}
type Element = [T.Matrix4, T.Color]
const leaves: Element[] = [],
  groundCover: Element[] = [],
  shoots: Element[] = [],
  twigs: Element[] = [],
  flowers: Element[] = [],
  stems: Element[] = [],
  fallen: Element[] = []
const point = new T.Object3D()
function cluster(
  list: Element[],
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: T.Color,
  flat = false,
) {
  if (list === leaves && w <= 1.1) list = groundCover
  point.position.set(x, y, z)
  point.rotation.set(flat ? -Math.PI / 2 : rng() * Math.PI, rng() * 6.28, rng() * 6.28)
  if (flat) point.rotation.set(-Math.PI / 2, 0, rng() * 6.28)
  if(list===groundCover||list===leaves)point.scale.setScalar(w*.48)
  else point.scale.set(w, h, d)
  point.updateMatrix()
  list.push([point.matrix.clone(), color])
}
function bloomGeometry() {
  // Spring tulips. Six cupped tepals with an inward curl and a short stem.
  const vertices: number[] = [],
    colors: number[] = []
  function vertex(phi: number, t: number, edge: number, inner: number) {
    const angle = phi + edge * 0.76
    const r = (0.09 + 0.92 * Math.sqrt(t) * (1.4 - 0.66 * t) + 0.13 * edge * edge) * (1 - 0.19 * inner)
    const y = 1.63 * t - 0.29 * edge * edge * t + 0.11 * inner
    vertices.push(Math.sin(angle) * r, y, Math.cos(angle) * r)
    const c = 0.46 + 0.52 * t + 0.055 * Math.cos(8 * angle)
    colors.push(c, c * 0.98, c * 0.92)
  }
  const steps = phone ? 2 : 3
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3
    for (let j = 0; j < steps; j++)
      for (let s = 0; s < 2; s++) {
        const t = j / steps,
          u = (j + 1) / steps
        for (const [f, b] of [
          [t, s - 1],
          [t, s],
          [u, s],
          [u, s],
          [u, s - 1],
          [t, s - 1],
        ])
          vertex(a, f, b, k % 2)
      }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const smooth = mergeVertices(g, 0.00001)
  smooth.computeVertexNormals()
  return smooth
}
function plant(scene: T.Scene, geometry: T.BufferGeometry, mat: T.Material, items: Element[], shade = true) {
  const beds = new Map<number, Element[]>()
  for (const item of items) {
    const { elements: e } = item[0]
    const key = Math.floor((e[12] + 9) / 24) + 128 * Math.floor((e[14] + 10) / 24)
    if (!beds.has(key)) beds.set(key, [])
    beds.get(key)!.push(item)
  }
  for (const items of beds.values()) {
    const mesh = new T.InstancedMesh(geometry, mat, items.length)
    mesh.userData.partition = true
    items.forEach(([t, c], i) => {
      mesh.setMatrixAt(i, t)
      mesh.setColorAt(i, c)
    })
    mesh.receiveShadow = true
    mesh.castShadow = shade
    scene.add(mesh)
  }
  // Instance matrices and colors have been copied into typed arrays.
  // Drop the per-leaf objects before the first streamed tiles arrive.
  items.length = 0
}
function tree(x: number, z: number, h: number, r: number, hue: number) {
  if(x>18 && !treeSite(x,z,1.59))return
  if(Math.abs(z)>37&&!treeSite(x,z,1.64))return
  const base = level(x, z) - 0.2
  const origin = new V(x, base, z)
  const near = Math.abs(z)<24 && x<47
  const scale=h/15
  const random=randomSource((x*17851+z*551)|0)
  const Y=new V(0,1,0)
  const wood=new T.Color(0x65503b)
  function tuft(start:T.Vector3,delta:T.Vector3, thickness:number){
    const end=start.clone().add(delta)
    point.position.copy(start).lerp(end,.5)
    point.quaternion.setFromUnitVectors(Y,delta.clone().normalize())
    point.scale.set(thickness,delta.length(),thickness)
    point.updateMatrix()
    twigs.push([point.matrix.clone(),wood])
    const count=near?5:3
    for(let j=0;j<count;j++){
      const angle=2.4*j+delta.x*3
      const axis=new V(Math.cos(angle),.23+random()*.85,Math.sin(angle))
       .addScaledVector(delta,.76/scale).normalize()
      point.position.copy(start).lerp(end,.12+.88*j/(count-1))
      if(point.position.y<base+3.73)axis.y=Math.max(.35,axis.y)
      point.quaternion.setFromUnitVectors(Y,axis.normalize())
      point.rotateY(6.283*random())
      point.scale.setScalar((near?.86:1.14)*Math.pow(scale,.7)*(.87+.42*random()))
      point.updateMatrix()
      const f=Math.min(1,Math.max(0,(point.position.y-base)/h))
      const tone=new T.Color().setHSL(Math.max(.174,hue)+.018+(random()-.5)*.017,.41+random()*.18,.228+.136*f+.079*random())
      ;(near?shoots:leaves).push([point.matrix.clone(),tone])
    }
  }
  function limb(a:T.Vector3, delta:T.Vector3, radius:number, depth:number){
    const forward=delta.clone().normalize()
    const end=a.clone().add(delta)
    if(depth===0)end.y=Math.max(base+4.47,end.y)
    const length=delta.length()
    const mid=a.clone().lerp(end,.49).add(new V((random()-.5)*length*.15,(random()-.5)*length*.088,(random()-.5)*length*.15))
    const curve=new T.CatmullRomCurve3([a,mid,end])
    const count=depth>1? (near?9:5):4
    const rings=depth>1?(near?14:9):6
    const g=new T.TubeGeometry(curve,count,radius,rings,false)
    const pos=g.attributes.position,uv=g.attributes.uv
    for(let j=0;j<=count;j++){
      const f=j/count, at=curve.getPointAt(f)
      for(let i=0;i<=rings;i++){
        const index=j*(rings+1)+i
        const k=i/rings
        const flare=depth===3?.57*Math.pow(1-f,12)*(.8+.38*Math.cos(k*31.416)):0
        const tapered=1-f*(depth===0?.87:.53)+flare+.042*Math.sin(k*18.85+2.4*f)
        const v=new V().fromBufferAttribute(pos,index).sub(at).multiplyScalar(tapered).add(at)
        pos.setXYZ(index,...v.toArray());uv.setXY(index,k*Math.max(.4,4.3*radius),f*length/2.3)
      }
    }
    g.computeVertexNormals()
    add(g,m.bark,[0,0,0],.84+random()*.22,1,false)
    if(depth===0){
      const n=near?7:6
      for(let i=0;i<n;i++){
        const angle=2.4*i+end.x*1.5
        const growth=new V(Math.sin(angle),.58+random()*1.2-(i<3?1.32:0),Math.cos(angle)).addScaledVector(forward,.82)
        tuft(curve.getPointAt(.06+.94*i/(n-1)),growth.normalize().multiplyScalar((.9+random()*.91)*scale),.015*scale)
      }
    }else{
      const n=depth===3?7:depth===2?(near?3:5):(near?2:3)
      for(let j=0;j<n;j++){
        const angle=2.4*j+random()*.66+end.y
        const spread=.59+random()*.61
        const next=new V(Math.cos(angle)*spread,.08+.83*random()+.41*j/n,Math.sin(angle)*spread)
         .addScaledVector(forward,.68).normalize().multiplyScalar(h*(.102+.058*depth)*(.81+.43*random()))
        limb(curve.getPointAt((depth===3?.42:.26)+(depth===3?.58:.74)*j/(n-1)),next,radius*(.36+.16*random()),depth-1)
      }
    }
  }
  limb(origin,new V((random()-.5)*1.4,h*(near?.4:.48),(random()-.5)*1.1),r,near?3:2)
  if(near) for(let i=0;i<7;i++){
    const angle=i*.897+random()*.32
    rail(m.bark,[x+Math.cos(angle)*r*.62,base+r*1.76,z+Math.sin(angle)*r*.62],[x+Math.cos(angle)*r*2.1,base+.07,z+Math.sin(angle)*r*2.1],r*.38,.056,9)
  }
}
export function planting(scene: T.Scene) {
  for (const [x, z, h, r, hue] of [
    [-4, 10.6, 19, 0.53, 0.238],
    [-11.4, -10.6, 12, 0.29, 0.223],
    [21, -12.78, 9, 0.34, 0.21],
    [11.7, 9.8, 19, 0.55, 0.205],
    [26, 10.4, 18, 0.37, 0.183],
    [30, -13, 14, 0.34, 0.112],
    [-38.4, -8.97, 15, 0.33, 0.242],
    [-34, 17.5, 13, 0.4, 0.149],
    [-54, -6.5, 12, 0.25, 0.193],
    [-63, 6.9, 11, 0.26, 0.224],
    [-70.2, -7, 13, 0.34, 0.18],
    [-93.6, -6, 12, 0.25, 0.208],
    [-55.9,-25.58,9.8,.187,.207],
    [-66.93,-15.62,10.83,.24,.218],
    [-43.91,-15.33,11.6,.224,.217],
    [-53.14,-46.03,12.94,.267,.197],
    [37, 10.6, 14, 0.38, 0.187],
    [42, -16, 12, 0.36, 0.215],
  ])
    tree(x, z, h, r, hue)
  // Individually placed trees in the verges beside the Old Crescent paths.
  // Keep the pedestrian junctions, sight lines and approach to Maxwell open.
  for(const [x,z] of [[33,-8.1],[40,14.8],[44.4,-11.2],[49.2,5.1],[53,-18],[55.2,11.2],[58,-10.9],[61,2.3],[65.1,10],[68.2,-15.7],[72,3.6],[74.7,16.8],[79.4,-6.8],[84.6,6.4],[88,-17.4],[89.7,.3],[99.6,-16.1],[104.1,7.9],[109.6,-.2]]){
    tree(x,z,13+rng()*8,.24+rng()*.22,.18+rng()*.052)
  }
  for(let i=0;i<18;i++)tree(-46-rng()*121,(i%2?1:-1)*(55+rng()*14),14+rng()*10,.22+rng()*.32,.18+rng()*.067)
  for (const b of beds) {
    const lo = Math.min(...b.map((p) => p[0])),
      hi = Math.max(...b.map((p) => p[0]))
    for (let x = lo + 0.15; x < hi - 0.08; x += 0.246)
      for (let a = 2.38; a < 5.1; a += 0.245) {
        const z = a * Math.sign(b[0][1])
        if (!inside(x, z, b)) continue
        const edge = Math.min(x - lo, hi - x, a - 2.2, 5.1 - a)
        const h = level(x, z) + 0.4 + Math.max(0, edge) * 0.194 + rng() * 0.134
        const c = edge < 0.48 ? 0x608c40 : 0x518540
        for (let j = 0; j < 3; j++)
          cluster(leaves, x, h, z, 0.51, 0.56, 1, new T.Color(c).multiplyScalar(0.69 + rng() * 0.91))
        for (let k = 0; k < (edge < 0.76 ? 3 : 2); k++) {
          const u = x + (rng() - 0.5) * 0.232,
            v = z + (rng() - 0.5) * 0.232
          const y = h + 0.12 + rng() * 0.113
          const l = 0.048 + rng() * 0.018
          point.position.set(u, y, v)
          point.rotation.set((rng() - 0.5) * 0.96, rng() * 6.28, (rng() - 0.5) * 0.96)
          point.scale.set(l, l, l)
          point.updateMatrix()
          const hue = edge < 0.41 ? 0xfff7de : edge < 0.76 ? 0xe41433 : 0xb81224
          flowers.push([point.matrix.clone(), new T.Color(hue).multiplyScalar(0.75 + rng() * 0.46)])
          point.position.set(u, y - 0.112, v)
          point.rotation.set(0, 0, 0)
          point.scale.set(0.005, 0.24, 0.005)
          point.updateMatrix()
          stems.push([point.matrix.clone(), new T.Color(0x577139)])
        }
      }
  }
  // Low woodland planting only on the interior of the islands. A full
  // shoot stays inside the setback even when leaning towards a walk.
  for(const [x,z] of [[35,-11.8],[68,6],[78,11.4],[87,-22.4],[107,1.4],[62,-15.8],[48.5,13]]){
    for(let i=0;i<43;i++){
      const xx=x+5*rng()-2.5,zz=z+4*rng()-2
      if(!treeSite(xx,zz,1.66))continue
      cluster(leaves,xx,level(xx,zz)+.22+rng()*.52,zz,1.33,1.3,1,new T.Color().setHSL(.21+rng()*.06,.44,.26+rng()*.1))
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 44; i++) {
      const a = rng(),
        x = -16 + a * 13,
        z = s * (11.3 + rng() * 1.64)
      for (let j = 0; j < 42; j++)
        cluster(
          leaves,
          x + rng() * 1.4,
          level(x, z) + rng() * (0.55 + a * 0.56),
          z + rng(),
          1,
          1,
          1,
          new T.Color().setHSL(0.19 + rng() * 0.048, 0.49, 0.2 + rng() * 0.18),
        )
    }
    if(s>0)for (let i = 0; i < 3; i++) tree(-138.5,13+i*8,12+rng()*6,.29,.203)
    else for(const z of [-17.35,-32.66,-43.16])tree(-135.68,z,12+rng()*6,.23,.221)
    for (let i = 0; i < 5; i++) tree(-17 + rng() * 4, s * (48 + rng() * 23), 14 + rng() * 6, 0.24, 0.23)
  }
  // Leaf sprays trimmed around the walk and the handrail returns.
  for(let i=0;i<175;i++){
    const x=-73.9+i*.211
    if(x> -58.25 && x< -53.9)continue
    const base=level(x,-10.81)
    for(let k=0;k<10;k++){
      const z=-10.57-rng()*.65
      const h=.17+.485*rng()
      const hue=.203+rng()*.048
      const color=new T.Color().setHSL(hue,.45,.107+h*.201+rng()*.034)
      cluster(leaves,x,base+h,z,.84+rng()*.21,.7,.55,color)
    }
  }
  plant(scene,spray(),vegetation(),shoots)
  plant(scene,spray(true),vegetation(true),leaves)
  plant(scene,new T.CylinderGeometry(.18,1,1,4,1,true),new T.MeshLambertMaterial(),twigs)
  plant(scene,spray(true),vegetation(),groundCover)
  plant(scene, new T.CylinderGeometry(0.8, 1, 1, 4, 1, true), new T.MeshLambertMaterial(), stems, false)
  plant(
    scene,
    bloomGeometry(),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    flowers,
    false,
  )
  for (let i = 0; i < 1900; i++) {
    const x = rng() * 94 - 51,
      z = (rng() - 0.5) * 23
    if (Math.abs(z) < 3 && rng() < 0.85) continue
    cluster(
      fallen,
      x,
      level(x, z) + 0.021,
      z,
      0.027 + rng() * 0.048,
      0.038 + rng() * 0.063,
      0.013,
      new T.Color().setHSL(0.052 + rng() * 0.108, 0.55 + rng() * 0.41, 0.2 + rng() * 0.31),
      true,
    )
  }
  plant(
    scene,
    fallenLeaf(),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    fallen,
    false,
  )
}
