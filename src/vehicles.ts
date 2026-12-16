import * as T from 'three/webgpu'
import { parts,chains } from './streetParts'
import { headwear } from './studentActivities'
import { studentRig,contactTexture } from './life'

const crimson=0x990f23, tire=0x1b1a1e, metal=0x9fa3a6, ivory=0xedeae2, pi=Math.PI
const finish=(roughness:number,metalness=0)=>new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})

function decal(root:T.Group,text:string,x:number,y:number,z:number,w:number,h:number,side=0,led=false,glass=false){
 const canvas=document.createElement('canvas')
 canvas.width=Math.min(2048,Math.max(128,Math.ceil(128*w/h)))
 canvas.height=128
 const ctx=canvas.getContext('2d')!
 if(led){ctx.fillStyle='#100f0e';ctx.fillRect(0,0,canvas.width,128)}
 ctx.fillStyle=led?'#ffd34a':glass?'#7e0719':'#fff2da'
 ctx.font=led?'96px monospace':'bold 101px Georgia'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 ctx.fillText(text,canvas.width/2,66,canvas.width*.935)
 if(led){
   ctx.fillStyle='#160f0b99'
   for(let i=0;i<128;i+=5)ctx.fillRect(0,i,canvas.width,1)
   for(let i=0;i<canvas.width;i+=5)ctx.fillRect(i,0,1,128)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 const mat=new T.MeshStandardMaterial({map,transparent:true,roughness:.48,emissive:led?0xffd640:0,emissiveMap:led?map:null,emissiveIntensity:.68})
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 panel.rotation.y=side*pi/2
 panel.position.set(x,y,z)
 root.add(panel)
}
function wheels(group:T.Group,bus:boolean){
 const r=bus?.505:.235, width=bus?.285:.178
 const shape=new T.Group()
 const {add,rail,done}=parts(shape,finish(.65,.2))
 add(new T.CylinderGeometry(r*.94,r*.94,width,40).rotateZ(pi/2),tire)
 for(const side of [-1,1]){
   add(new T.TorusGeometry(.876*r,.124*r,10,40).rotateY(pi/2).translate((width/2-r*.082)*side,0,0),0x252527)
   add(new T.TorusGeometry(.57*r,.034*r,8,40).rotateY(pi/2).translate(width/2*side,0,0),metal)
 }
 add(new T.CylinderGeometry(.55*r,.55*r,width+.015,32).rotateZ(pi/2),0x999792)
 add(new T.CylinderGeometry(.28*r,.28*r,width+.043,20).rotateZ(pi/2),metal)
 for(let i=0;i<10;i++){
   const y=r*.425*Math.sin(i*pi/5),z=r*.425*Math.cos(i*pi/5)
   rail([-width/2-.01,y,z],[width/2+.01,y,z],.077*r,0x282727)
   rail([-width/2-.023,y*.49,z*.49],[width/2+.023,y*.49,z*.49],.031*r,ivory)
 }
 done()
 for(const sign of [-1,1])for(const z of bus?[-3.03,3.24]:[-.827,.819]){
   const wheel=shape.clone()
   wheel.name='Wheel'
   wheel.position.set((bus?1.135:.535)*sign,r,z)
   group.add(wheel)
 }
 const shade=new T.Mesh(new T.PlaneGeometry(bus?4:2.1,bus?16:3.85).rotateX(-pi/2),
   new T.MeshBasicMaterial({map:contactTexture(),depthWrite:false,transparent:true,opacity:.94,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}))
 shade.position.y=.035
 group.add(shade)
}
export function vehicleMotion(root:T.Group,bus:boolean){
 const wheels=root.children.filter(o=>o.name==='Wheel')
 return (distance:number)=>{for(const wheel of wheels)wheel.rotation.x=distance/(bus?.505:.235)}
}
function trident(body:ReturnType<typeof parts>,x:number,y:number,z:number,size:number){
 const b=(a:number,c:number,w:number,h:number)=>body.box(crimson,x+size*a,y+size*c,z,size*w,size*h,.009)
 for(const s of [-1,1]){
   b(.3*s,0,.126,.55);b(.3*s,.268,.24,.079)
 }
 b(0,.01,.14,.99);b(0,.46,.34,.08);b(0,-.46,.34,.08);b(0,-.245,.71,.12)
}

// Low-floor campus bus, based on IU's photograph of fleet 645.
export function busModel(){
 const bus=new T.Group()
 bus.name='Indiana University · Campus Bus'
 const body=parts(bus,finish(.44,.16)),{box,rail}=body
 const glass=parts(bus,finish(.18,.54))
 box(tire,0,.59,0,2.32,.56,11.7,.085)
 box(ivory,0,1.05,0,2.48,.61,11.96,.075)
 box(tire,0,1.98,0,2.47,1.35,11.89,.04)
 box(crimson,0,2.8,0,2.49,.44,11.96,.09)
 box(crimson,0,1.348,0,2.495,.147,11.99,.028)
 box(ivory,0,3.05,-1.5,1.94,.28,6.74,.12)
 for(let j=0;j<8;j++)box(metal,0,3.192,-4+j*.24,1.66,.008,.086)
 for (const s of [-1,1]){
   const a=s*1.25
   box(ivory,a*.98,.585,-5.09,.07,.475,1.76,.018)
   box(ivory,a*.98,.585,.104,.07,.475,4.96,.018)
   box(ivory,a*.98,.585,4.967,.07,.475,1.99,.018)
   for(const z of [-3.03,3.24]){
     for(let i=0;i<14;i++){
       const point=(j:number):[number,number,number]=>[a,.49+.583*Math.sin(pi*j/14),z+.583*Math.cos(pi*j/14)]
       rail(point(i),point(i+1),.039,0x26252b)
     }
   }
   for(let i=0;i<10;i++){
    const z=5.31-i*1.092
    if(s<0&&(i===0||i===6)){
      for(const dz of [-.258,.258]){
        box(tire,a,1.49,z+dz,.041,2.25,.51,.012)
        glass.box(0x36434a,a*1.021,1.61,z+dz,.014,1.83,.397,.007)
        box(metal,a*1.032,1.33,z+dz,.018,.042,.4)
      }
      box(0xba9430,a*1.018,.373,z,.09,.05,1.03)
      continue
    }
    glass.box(i%3===1?0x2b3f45:0x26373c,a,1.993,z,.035,1.096,1.006,.017)
    box(tire,a*1.016,2.288,z,.018,.034,1.05)
    box(0x374348,a*1.019,2.48,z,.012,.015,.91)
   }
   box(crimson,a,1.985,-5.42,.03,1.23,1.015)
   for(let i=0;i<11;i++)box(tire,a*1.015,1.56+i*.088,-5.41,.017,.042,.84)
   for(const z of [-4.6,-.92,4.16])box(0xec941c,a*1.026,.58,z,.028,.075,.15,.011)
   decal(bus,'INDIANA UNIVERSITY',a*1.006,2.803,.04,6.2,.37,s)
   decal(bus,'IUBUS.INDIANA.EDU',a*1.006,1.35,3.92,1.94,.135,s)
   rail([a,2.49,5.73],[s*1.48,2.48,5.89],.023,metal)
   rail([s*1.48,2.48,5.89],[s*1.48,1.81,5.95],.022,metal)
   box(tire,s*1.48,1.97,5.99,.18,.38,.123,.055)
   glass.box(0x253b42,.6*s,1.98,5.965,1.18,1.133,.064,.026)
   rail([.04*s,1.366,6.013],[.52*s,1.96,6.014],.017,tire)
   rail([.27*s,1.59,6.026],[.91*s,2.165,6.026],.018,tire)
   box(0x28272b,.886*s,.891,5.978,.548,.215,.088,.021)
   for(const dx of [.728,.905,1.098])box(dx>1?0xffa119:0xe8f2f8,dx*s,.89,6.03,.142,.118,.022,.01)
   for(const y of [.79,1.04,1.26])box(0xb51125,s*1.043,y,-6,.157,.186,.044,.019)
   for(const dx of [.14,.32,1.06])box(0xeb9c28,dx*s,2.979,5.985,.088,.039,.03)
 }
 for(const s of [-1,1]){
  box(ivory,0,.67,s*5.85,2.49,.592,.265,.055)
  box(tire,0,.486,s*5.96,2.58,.211,.29,.043)
  box(tire,0,2.79,s*5.95,1.961,.388,.092,.038)
  decal(bus,'INDIANA',0,2.797,s*6.003,1.86,.339,s===1?0:2,true)
 }
 trident(body,0,.985,5.996,.504)
 decal(bus,'645',-.992,1.164,5.999,.39,.18,0,false,true)
 for(let i=0;i<9;i++)box(0x4c4845,0,.8+.05*i,-5.99,1.54,.022,.036)
 body.done();glass.done()
 wheels(bus,true)
 return bus
}

export function cartModel(){
 const cart=new T.Group()
 cart.name='Sample Gates · Campus tours'
 const paint=parts(cart,finish(.49,.11)),{box,rail,add}=paint
 const seat=0xd7c7ae
 box(tire,0,.246,0,1.176,.137,2.286,.054)
 box(crimson,0,.49,-.522,1.208,.44,1.204,.112)
 box(crimson,0,.622,.89,1.188,.553,.502,.097,.16)
 box(ivory,0,.724,1.132,1.117,.08,.046,.019)
 box(tire,0,.373,1.161,1.23,.138,.174,.043)
 box(0x292623,0,.85,.68,1.14,.13,.416,.062)
 box(seat,0,.732,-.283,1.115,.135,.515,.061)
 box(seat,0,1.054,-.56,1.117,.426,.148,.071,-.107)
 box(tire,0,1.975,-.066,1.343,.074,2.294,.036)
 box(ivory,0,2.026,-.068,1.379,.083,2.32,.041)
 box(crimson,0,1.938,.989,1.303,.142,.048,.021)
 decal(cart,'IU   •   CAMPUS TOURS',0,1.94,1.017,1.156,.129)
 decal(cart,'INDIANA UNIVERSITY',0,1.93,.96,1.008,.087,2)
 for(const s of [-1,1]){
  rail([.557*s,.8,.86],[.557*s,1.974,.783],.019,tire)
  rail([.55*s,.55,-.91],[.55*s,1.96,-.86],.025,tire)
  rail([.569*s,.744,-.49],[.569*s,.966,-.424],.024,tire)
  rail([.569*s,.966,-.424],[.569*s,.92,-.148],.024,tire)
  rail([.569*s,.92,-.148],[.569*s,.756,-.08],.023,tire)
  box(0xe7edde,.416*s,.614,1.156,.249,.088,.034,.016)
  box(0xc00920,.469*s,.59,-1.127,.137,.076,.022)
  box(tire,.593*s,.317,.303,.132,.047,.682,.014)
  decal(cart,'IU TOURS',s*.623,.604,-.485,.641,.166,s)
  box(crimson,.61*s,.604,-.485,.021,.195,.68,.01)
  rail([.569*s,1.451,.8],[.672*s,1.454,.83],.016,tire)
  box(tire,.687*s,1.487,.84,.13,.16,.076,.02)
  box(0x869ea6,.687*s,1.487,.798,.112,.141,.017,.007)
 }
 box(0x33312d,0,.98,.665,.07,.17,.075,.035)
 rail([-.44,.945,.641],[-.11,.945,.641],.022,metal)
 for(const a of [-.423,-.127])rail([a,.942,.651],[a,.892,.746],.018,tire)
 rail([.274,.79,.663],[.274,1.037,.316],.039,tire)
 add(new T.TorusGeometry(.159,.016,10,46).rotateX(.617).translate(.274,1.037,.316),tire)
 rail([.129,1.037,.316],[.419,1.037,.316],.02,tire)
 box(tire,.274,1.03,.311,.118,.092,.036,.016,.617)
 paint.done()
 wheels(cart,false)
 void studentRig(3).then(({model})=>{
  const {hips,sides,orient,bone,pitch}=chains(model)
  hips.position.set(0,.934,0)
  orient(hips,pitch(.063));orient(bone('spine'),pitch(.078));orient(bone('chest'),pitch(.084))
  orient(bone('neck'),pitch(0));orient(bone('head'),pitch(-.037))
  for(const {side:s,foot,leg,arm} of sides){
    leg(new T.Vector3(.117*s,.424,.428),new T.Vector3(.23*s,0,1))
    orient(foot,new T.Quaternion())
    arm(new T.Vector3(.153*s,1.071,.523),new T.Vector3(.4*s,-.8,-.66))
  }
  headwear(model,0)
  model.position.set(.274,0,-.293)
  cart.add(model)
 }).catch(()=>console.warn('Tour driver unavailable'))
 return cart
}
