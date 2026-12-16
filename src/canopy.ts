import * as T from 'three/webgpu'
import { diffuseColor, materialColor, mix, vec4, normalView, positionWorld, cameraPosition, transformNormalToView, vec3 } from 'three/tsl'
import { atlasContext } from './atlas'
import { phone } from './resources'
import { randomSource } from './site'
import { sunDirection, autumn, leafLight } from './daylight'

// The four atlas cells contain independent, asymmetrical shoots. The foot
// of the petiole stays at the UV origin of the bowed ribbon it grows on.
function shoots(dense:boolean){
 const rand=randomSource(dense?125:53091)
 const canvas=document.createElement('canvas')
 const ctx=atlasContext(canvas,2048,2048)
 function vein(x:number,y:number,u:number,v:number,width:number,color:string){
   ctx.strokeStyle=color
   ctx.lineWidth=width
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 function blade(x:number,y:number,theta:number,len:number,oak:boolean){
   ctx.save();ctx.translate(x,y);ctx.rotate(theta)
   ctx.scale(len*(0.48+rand()*0.54),len)
   const bright=0.65+rand()*0.32
   const tone=(s:number)=>'rgb('+[247,255,213].map(v=>Math.round(v*s*bright)).join(',')+')'
   const g=ctx.createLinearGradient(-.38,-.12,.4,-.58)
   for(const [step,mul] of [[0,.64],[.38,.93],[.5,1],[.52,.69],[1,.94]])g.addColorStop(step,tone(mul))
   ctx.beginPath()
   ctx.moveTo(0,0)
   for(const side of [-1,1])for(let i=0;i<=32;i++){
     const f=(side<0?i:32-i)/32
     const shape=Math.sin(Math.PI*f)**.78*(1.15-f*.43)
     const w=shape*(oak?.385+.085*Math.sin(23*f):.32)*(i%2?.94:1)
     ctx.lineTo(w*side+.065*f*f,-f)
   }
   ctx.fillStyle=g;ctx.fill()
   for(let k=1;k<=5;k++){
     const h=k*.138
     for(const sign of [-1,1]) vein(.042*h,-h,sign*.235*(1-h*h)+.06*h,-h-.18,.008,tone(1))
   }
   vein(0,0,.052,-.88,.013,'rgba(255,255,203,.58)')
   ctx.restore()
 }
 for(let q=0;q<4;q++){
   ctx.save();ctx.translate(512+(q%2)*1024,1024+Math.floor(q/2)*1024)
   const bend=(rand()-.5)*292
   const point=(t:number)=>[bend*t*t+18*Math.sin(9*t),-792*t]
   const n=dense?15:8
   for(let j=0;j<n;j++){
     const [x,y]=point(j/n),[u,v]=point((j+1)/n)
     vein(x,y,u,v,12-9*j/n,'#8d7550')
     if(j===0)continue
     const side=(j%2?1:-1)*(q%2?1:-1)
     const reach=(.8+rand()*.43)*270*Math.sin(.45+2.4*j/n)
     const a=x+side*reach,b=y-102-rand()*63
     vein(x,y,a,b,4,'#a39365')
     const count=dense?7:4
     for(let i=0;i<count;i++){
       const f=(i+.6)/count
       const angle=side*((i%2?1.85:-.06)+rand()*.8-.42)
       blade(x+(a-x)*f,y+(b-y)*f,angle,(dense?76:125)*(.78+.42*rand()),q<2)
     }
     blade(a,b,side*(.53+rand()*.83),(dense?84:139)*(.8+.27*rand()),q<2)
   }
   blade(bend+7,-791,rand()*.65-.325,dense?89:149,q<2)
   ctx.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
const maps: T.Texture[]=[]
export function vegetation(dense=false){
 const index=Number(dense)
 const mat=new T.MeshLambertNodeMaterial({
   map: maps[index]??=shoots(dense),side:T.DoubleSide,alphaToCoverage:true,alphaTest:.18,vertexColors:true
 })
 // Use a sky-facing bias to soften the transition between shoots. Thin
 // leaves transmit warm light towards the eye when looking into the sun.
 mat.normalNode=normalView.add(transformNormalToView(vec3(0,0.63,0))).normalize()
 // Continuously vary ochre and rust across the crowns. Keep the source
 // alpha, per-shoot instance colors and fine vein contrast intact.
 const grove=positionWorld.x.mul(.253).add(positionWorld.z.mul(.37)).add(positionWorld.y.mul(.16)).sin()
 const ochre=vec3(1.97,grove.mul(.252).add(.435),.36)
 mat.colorNode=materialColor.mul(vec4(mix(vec3(1),ochre,autumn),1))
 const scatter=positionWorld.sub(cameraPosition).normalize().dot(sunDirection).max(0).pow(4)
 mat.emissiveNode=diffuseColor.rgb.mul(vec3(.87,1,.53)).mul(scatter.mul(.73).add(.21)).mul(leafLight)
 return mat
}

// Eight shoots share a tapering central stem. Each rises, fans outward
// and bends down under its own weight. Distinct normals along the length
// and across each blade keep the sky-lit and shaded sides continuous.
export function spray(compact=false){
 const positions:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[]
 const random=randomSource(901)
 const n=phone ? (compact ? 4 : 6) : compact ? 5 : 8
 for(let j=0;j<n;j++){
   const phase=j*2.39996
   const rad=.5+random()*.28
   const start=j/n*.68
   const length=.72+random()*.37
   const width=length*(compact?.56:.426)*(phone?1.12:1)
   const bend=.12+random()*.28
   const center=new T.Vector3(Math.cos(phase),0,Math.sin(phase))
   const across=new T.Vector3(-center.z,(random()-.5)*1.3,center.x).normalize()
   const k=positions.length/3
   const segments=phone ? (compact ? 1 : 2) : compact ? 2 : 3
   for(let i=0;i<=segments;i++){
     const t=i/segments
     for(const sign of [-1,1]){
       const v=center.clone().multiplyScalar(t*rad*length).addScaledVector(across,sign*width)
       v.y+=start+(.92*t-bend*t*t)*length+.12*sign*t*t
       positions.push(v.x,v.y,v.z)
       uv.push(((j%2)+(sign===1?.998:.002))*.5,(1-Math.floor(j%4/2)+.002+.996*t)*.5)
       const shade=.54+.41*t+.055*sign
       colors.push(shade,shade,.87*shade)
     }
     if(i>0){
       const a=k+2*i
       indices.push(a-2,a-1,a,a-1,a+1,a)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}
