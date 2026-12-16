import * as T from 'three/webgpu'
import {
  positionLocal,
  positionWorld,
  cameraPosition,
  texture,
  vec3,
  vec2,
  uv,
  smoothstep,
  mix,
  uniform,
  fog,
} from 'three/tsl'
import { sunPosition } from './site'
import { solarDirection } from './solar'
import { birds } from './birds'

export const sunDirection = uniform(new T.Vector3(...sunPosition).normalize())
const warmth = uniform(0)
const horizonColor = uniform(new T.Vector3(0.47, 0.669, 1.05))
const sunColor = uniform(new T.Vector3(1, 0.9, 0.71))
const up = new T.Vector3(0, 1, 0)
const tangent = uniform(new T.Vector3()),
  binormal = uniform(new T.Vector3())
const sourceU = 609.5 / 1024,
  sourceElevation = (0.5 - 119.5 / 512) * Math.PI

// Remove the tiny 60,000+ radiance hotspot from the environment convolution.
// The shadow-casting directional light supplies that energy once. The rest
// of the photographed sky still provides diffuse light and glossy reflections.
export function skyRadiance(hdr: T.DataTexture) {
  const data = hdr.image.data
  if (data instanceof Uint16Array && hdr.type === T.HalfFloatType) {
    const limit = T.DataUtils.toHalfFloat(6)
    for (let i = 0; i < data.length; i += 4) {
      const peak = Math.max(data[i], data[i + 1], data[i + 2])
      if (peak <= limit) continue
      const k = 6 / T.DataUtils.fromHalfFloat(peak)
      for (let c = i; c < i + 3; c++) data[c] = T.DataUtils.toHalfFloat(T.DataUtils.fromHalfFloat(data[c]) * k)
    }
    hdr.needsUpdate = true
  }
  hdr.mapping = T.EquirectangularReflectionMapping
  return hdr
}

// A single depth-dependent scattering term in the opaque/transparent
// material pass. No fullscreen buffers. Keep near field contrast and a
// gentle, warmer forward lobe toward the sun. Fade to the dome at draw range.
export function aerialPerspective() {
  const ray = positionWorld.sub(cameraPosition)
  const distance = ray.length()
  const forward = ray.dot(sunDirection).div(distance.max(0.01)).max(0).pow(8)
  const lowAir = positionWorld.y.sub(cameraPosition.y).max(0).mul(-0.013).exp()
  const opticalDepth = distance.sub(28).max(0).mul(0.00032).mul(lowAir).mul(forward.mul(0.55).add(1))
  const clear = opticalDepth.negate().exp()
  const far = smoothstep(251, 355, distance)
  const scatter = horizonColor.mul(0.55).add(sunColor.mul(forward).mul(0.31))
  return fog(mix(scatter, horizonColor, far), clear.mul(far.oneMinus()).oneMinus())
}

const times = {
  morning: {
    hour: 10,
    color: 0xffe7c9,
    intensity: 5.45,
    sky: 0xb7d4ff,
    ground: 0xffddbf,
    air: 0.21,
    env: 0.79,
    fill: 0.91,
  },
  afternoon: {
    hour: 15.95,
    color: 0xffe4bf,
    intensity: 6.32,
    sky: 0xa5cbff,
    ground: 0xffe0c0,
    air: 0,
    env: 0.81,
    fill: 0.97,
  },
  evening: {
    hour: 18,
    color: 0xffcc90,
    intensity: 5.06,
    sky: 0xc3d6ff,
    ground: 0xffbf93,
    air: 0.8,
    env: 0.72,
    fill: 0.82,
  },
}

export function daylight(map: T.Texture, scene: T.Scene, sun: T.DirectionalLight, skyLight: T.HemisphereLight) {
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  map.anisotropy = 4
  const geom = new T.SphereGeometry(1, 128, 72)
  const { position, uv: coords } = geom.attributes
  function align(id: string) {
    const t = id === 'morning' || id === 'evening' ? times[id] : times.afternoon
    const dir = sunDirection.value.fromArray(solarDirection(t.hour))
    tangent.value.crossVectors(dir, up).normalize()
    binormal.value.crossVectors(tangent.value, dir)
    warmth.value = t.air
    sunColor.value.set(1, 0.918 - 0.21 * t.air, 0.798 - 0.32 * t.air)
    horizonColor.value.set(0.36 + 0.36 * t.air, 0.61 + 0.032 * t.air, 1.01 - 0.38 * t.air)
    sun.position.copy(dir).multiplyScalar(64).toArray(sunPosition)
    sun.position.add(sun.target.position)
    sun.color.setHex(t.color)
    sun.intensity = t.intensity
    sun.shadow.needsUpdate = true
    skyLight.color.setHex(t.sky)
    skyLight.groundColor.setHex(t.ground)
    skyLight.intensity = t.fill
    scene.environmentIntensity = t.env
    const azimuth = Math.atan2(dir.z, dir.x)
    scene.environmentRotation.y = 2 * Math.PI * (sourceU - 0.5) - azimuth
    const scale = dir.y / Math.hypot(dir.x, dir.z) / Math.tan(sourceElevation)
    const v = new T.Vector3()
    for (let i = 0; i < position.count; i++) {
      const a = azimuth + 2 * Math.PI * (coords.getX(i) - sourceU)
      const el = (coords.getY(i) - 0.5) * Math.PI
      v.set(Math.cos(el) * Math.cos(a), Math.sin(el) * scale, Math.cos(el) * Math.sin(a)).normalize()
      position.setXYZ(i, v.x, v.y, v.z)
    }
    position.needsUpdate = true
    return t.hour
  }
  const mat = new T.MeshBasicNodeMaterial({ side: T.DoubleSide, depthWrite: false, fog: false })
  const d = positionLocal.normalize()
  const dist = d.sub(sunDirection).length()
  // Advect the photographed clouds across the dome. Crossfade two wind
  // phases before UV distortion builds up. Pin the sun and horizon.
  const flow = uniform(new T.Vector3(0, 0, 0))
  const coordsSky = vec2(uv().x, uv().y.mul(2).sub(1).max(0.001))
  const altitude = smoothstep(0.01, 0.64, d.y)
  const wind = vec2(altitude.mul(.029).add(.008), d.x.mul(-.046).add(d.z.mul(.024)))
    .mul(smoothstep(0, .22, d.y)).mul(smoothstep(.075, .34, dist))
  const sky = mix(texture(map, coordsSky.add(wind.mul(flow.x))).rgb,
    texture(map, coordsSky.add(wind.mul(flow.y))).rgb, flow.z)
  const glint = smoothstep(0.0054, 0.007, dist).oneMinus().mul(16)
  const u = d.dot(tangent),
    v = d.dot(binormal)
  const rays = u.abs().min(v.abs()).min(u.add(v).abs().mul(0.84)).min(u.sub(v).abs().mul(0.84))
  const star = rays.mul(-730).exp().mul(dist.mul(-27).exp()).mul(3.4)
  const aureole = dist.mul(-41).exp().mul(1.55).add(dist.mul(-7).exp().mul(0.25))
  const disk = sunColor.mul(glint.add(aureole).add(star))
  const blue = sky.mul(vec3(0.5, 0.97, 1.28)).add(vec3(0.019, 0.035, 0.022))
  const highlight = smoothstep(0.47, 0.87, sky.r)
  const graded = mix(blue, sky.mul(1.55).mul(mix(vec3(1), sunColor, warmth)), highlight)
  const horizon = mix(
    horizonColor,
    graded.mul(smoothstep(0, 0.32, dist).mul(0.64).add(0.36)),
    smoothstep(-0.04, 0.135, d.y),
  )
  mat.colorNode = horizon.add(disk)
  const dome = new T.Mesh(geom, mat)
  dome.name = 'Kloofendal · spring daylight'
  dome.scale.setScalar(367)
  dome.frustumCulled = false
  dome.renderOrder = 999
  const flight = birds(scene)
  let phase = 0
  function advance(dt: number, camera: T.PerspectiveCamera) {
    phase = (phase + dt / 72) % 1
    flow.value.set((phase + .5) % 1 - .5, phase - .5, .5 - .5 * Math.cos(phase * Math.PI * 2))
    flight(dt, camera)
  }
  return Object.assign(dome, { align, advance })
}

// Grade in scene-linear RGB during Three's existing output transform. Neutral
// whites and already-saturated petals get less of a boost than stone and foliage.
export const vibrance=uniform(1)
export function outdoorColor(renderer:T.WebGPURenderer){
 const filmic=renderer.library.getToneMappingFunction(T.ACESFilmicToneMapping)!
 renderer.library.addToneMapping((source,exposure)=>{
   const original=filmic(source,exposure) as T.Node<'vec3'>
   const luma=original.dot(vec3(.2126,.7152,.0722))
   const chroma=original.r.max(original.g).max(original.b).sub(original.r.min(original.g).min(original.b))
   const boost=smoothstep(.11,.66,chroma).oneMinus().mul(.18).add(.065)
   const sat=original.add(original.sub(vec3(luma)).mul(boost))
   const warm=mix(vec3(.965,1.009,1.063),vec3(1.069,1.023,.954),smoothstep(.045,.55,luma))
   const tint=mix(warm,vec3(1),smoothstep(.63,.93,luma))
   const contrast=luma.mul(luma.oneMinus()).mul(luma.sub(.29)).mul(.134)
   const graded=sat.mul(tint).add(contrast).clamp()
   return mix(original,graded,vibrance)
 },T.CustomToneMapping)
 return T.CustomToneMapping
}
