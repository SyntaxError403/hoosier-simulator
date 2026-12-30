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
import { rainfall } from './rain'

export const autumn = uniform(0)
export const leafLight = uniform(1)
const night = uniform(0)
const rain = uniform(0)
const density = uniform(0.00032)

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
      for (let c = i; c < i + 3; c++)
        data[c] = T.DataUtils.toHalfFloat(T.DataUtils.fromHalfFloat(data[c]) * k)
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
  const opticalDepth = distance.sub(28).max(0).mul(density).mul(lowAir).mul(forward.mul(0.55).add(1))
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

// Light the existing panes and fixtures without adding a light per building.
// The pattern is stable in world space when streamed chunks are replaced.
type Glass = { lamp: T.MeshStandardNodeMaterial; pane: T.MeshStandardNodeMaterial }
export function daylight(
  map: T.Texture,
  scene: T.Scene,
  sun: T.DirectionalLight,
  skyLight: T.HemisphereLight,
  glass?: Glass,
) {
  if (glass) {
    const block = positionWorld.div(vec3(9, 3.75, 9)).floor()
    const occupied = block.dot(vec3(0.338, 0.713, 0.592)).fract()
    glass.pane.emissiveNode = (glass.pane.emissiveNode as T.Node<'vec3'>).add(
      vec3(0.61, 0.312, 0.112)
        .mul(night)
        .mul(smoothstep(0.47, 0.92, occupied)),
    )
    glass.lamp.emissiveNode = (glass.lamp.emissiveNode as T.Node<'vec3'>).add(
      vec3(2.7, 1.63, 0.74).mul(night),
    )
  }
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  map.anisotropy = 4
  const geom = new T.SphereGeometry(1, 128, 72)
  const { position, uv: coords } = geom.attributes
  let mode = 'afternoon'
  let elapsed = 0
  let hour = 0,
    sinceShadow = 0,
    bounce = 1
  const moonSky = new T.Color(0x9cbcf7),
    moonGround = new T.Color(0xa6abcb)
  const moon = new T.Color(0xabcfff)
  const dusk = new T.Color(0xff9c56)
  const nightHorizon = new T.Vector3(0.013, 0.027, 0.067)
  const moonColor = new T.Vector3(0.05, 0.076, 0.143)
  function orient(dir: T.Vector3) {
    tangent.value.crossVectors(dir, up).normalize()
    binormal.value.crossVectors(tangent.value, dir)
    sun.position.copy(dir).multiplyScalar(64).toArray(sunPosition)
    sun.position.add(sun.target.position)
    sun.shadow.needsUpdate = true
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
  }
  // During twilight the sun sets, then a cool key light rises opposite it.
  // Fade through diffuse skylight while the directional light changes sides.
  function light(clock: number, rotate: boolean) {
    const dynamic = mode === 'cycle' || mode === 'night' || mode === 'sunset'
    const [x, h, z] = solarDirection(clock, mode === 'autumn' ? 292 : 127)
    const t = dynamic
      ? times.afternoon
      : mode === 'morning'
        ? times.morning
        : mode === 'evening' || mode === 'autumn'
          ? times.evening
          : times.afternoon
    const n = dynamic ? 1 - T.MathUtils.smoothstep(h, -0.16, 0.09) : 0
    const wet = mode === 'rain'
    const air = dynamic ? 1 - T.MathUtils.smoothstep(h, 0.13, 0.63) : t.air
    const sunlit = dynamic ? T.MathUtils.smoothstep(h, -0.03, 0.43) : 1
    night.value = n
    leafLight.value = wet ? 0.34 : 1 - n * 0.964
    warmth.value = air
    sunColor.value.set(1, 0.918 - 0.21 * air, 0.798 - 0.32 * air).lerp(moonColor, n)
    horizonColor.value.set(0.36 + 0.36 * air, 0.61 + 0.032 * air, 1.01 - 0.38 * air).lerp(nightHorizon, n)
    if (wet) {
      sunColor.value.set(0.23, 0.25, 0.28)
      horizonColor.value.set(0.41, 0.48, 0.56)
    }
    sun.color
      .setHex(t.color)
      .lerp(dusk, dynamic ? air : 0)
      .lerp(moon, n)
    if (wet) sun.color.setHex(0xd3def2)
    sun.intensity = wet ? 0.61 : t.intensity * sunlit + 0.55 * T.MathUtils.smoothstep(-h, 0.04, 0.36)
    skyLight.color.setHex(wet ? 0xc3cfe0 : t.sky).lerp(moonSky, n)
    skyLight.groundColor.setHex(wet ? 0xb2afa7 : t.ground).lerp(moonGround, n)
    skyLight.intensity = wet ? 1.31 : T.MathUtils.lerp(t.fill, 0.79, n)
    scene.environmentIntensity = wet ? 0.59 : T.MathUtils.lerp(t.env, 0.15, n)
    bounce = wet ? 0.21 : dynamic ? 0.16 + sunlit * 0.63 : mode === 'afternoon' ? 1 : 0.65
    if (!rotate) return
    const side = h < -0.035 ? -1 : 1
    orient(sunDirection.value.set(x * side, Math.max(0.13, h * side), z * side).normalize())
  }
  function align(id: string) {
    mode = id
    elapsed = 0
    drops?.(0, dome.position)
    autumn.value = id === 'autumn' ? 1 : 0
    rain.value = id === 'rain' ? 1 : 0
    density.value = id === 'rain' ? 0.0022 : 0.00032
    hour =
      id === 'morning' || id === 'evening'
        ? times[id].hour
        : id === 'night'
          ? 23.9
          : id === 'cycle'
            ? 18.85
            : id === 'autumn'
              ? 16.13
              : times.afternoon.hour
    sinceShadow = 0
    light(hour, true)
    return hour
  }
  const mat = new T.MeshBasicNodeMaterial({ side: T.DoubleSide, depthWrite: false, fog: false })
  const d = positionLocal.normalize()
  const dist = d.sub(sunDirection).length()
  // Advect the photographed clouds across the dome. Crossfade two wind
  // phases before UV distortion builds up. Pin the sun and horizon.
  const flow = uniform(new T.Vector3(0, 0, 0))
  const coordsSky = vec2(uv().x, uv().y.mul(2).sub(1).max(0.001))
  const altitude = smoothstep(0.01, 0.64, d.y)
  const wind = vec2(altitude.mul(0.029).add(0.008), d.x.mul(-0.046).add(d.z.mul(0.024)))
    .mul(smoothstep(0, 0.22, d.y))
    .mul(smoothstep(0.075, 0.34, dist))
  const sky = mix(
    texture(map, coordsSky.add(wind.mul(flow.x))).rgb,
    texture(map, coordsSky.add(wind.mul(flow.y))).rgb,
    flow.z,
  )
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
  const clouds = sky.dot(vec3(0.24, 0.65, 0.11))
  const moonlit = vec3(0.003, 0.009, 0.026).add(vec3(0.016, 0.032, 0.071).mul(clouds))
  const overcast = vec3(0.35, 0.403, 0.472).mul(clouds.mul(0.73).add(0.54))
  const weather = mix(mix(horizon, moonlit, night), overcast, rain)
  const atmosphere = mix(weather, horizonColor, smoothstep(0.001, 0.145, d.y).oneMinus().mul(rain.add(night)))
  mat.colorNode = atmosphere.add(disk.mul(rain.oneMinus()))
  const dome = new T.Mesh(geom, mat)
  dome.name = 'Kloofendal · spring daylight'
  dome.scale.setScalar(367)
  dome.frustumCulled = false
  dome.renderOrder = 999
  const flight = birds(scene)
  let phase = 0
  let drops: ReturnType<typeof rainfall> | undefined
  function advance(dt: number, camera: T.PerspectiveCamera, sheltered = false) {
    phase = (phase + dt / 72) % 1
    flow.value.set(((phase + 0.5) % 1) - 0.5, phase - 0.5, 0.5 - 0.5 * Math.cos(phase * Math.PI * 2))
    flight(night.value > 0.73 || rain.value ? 0 : dt, camera)
    const raining = !sheltered && mode === 'rain' && dt > 0
    if (raining && !drops) drops = rainfall(scene)
    drops?.(raining ? dt : 0, camera.position)
    if (mode !== 'cycle' || !dt) return false
    // Six minutes per simulated day. Interpolate colors continuously but
    // amortize the sky mesh refit and shadow pass over many frames.
    hour = (hour + dt / 15) % 24
    sinceShadow += dt
    const rotate = sinceShadow >= 1.35
    if (rotate) sinceShadow %= 1.35
    light(hour, rotate)
    return rotate
  }
  // Run once from the regular afternoon to a fully moonlit sky, then
  // leave the sun, moon and shadow map stationary until a manual change.
  function sunset(seconds: number) {
    if (mode !== 'sunset' || elapsed >= 180 || !seconds) return false
    elapsed = Math.min(180, elapsed + seconds)
    hour = T.MathUtils.lerp(times.afternoon.hour, 22, elapsed / 180)
    sinceShadow += seconds
    const rotate = sinceShadow >= 1.35 || elapsed === 180
    if (rotate) sinceShadow %= 1.35
    light(hour, rotate)
    return rotate
  }
  return Object.assign(dome, { align, advance, sunset, darkness: () => night.value, isNight: () => night.value === 1, bounceScale: () => bounce })
}

// Grade in scene-linear RGB during Three's existing output transform. Neutral
// whites and already-saturated petals get less of a boost than stone and foliage.
export const vibrance = uniform(1)
export function outdoorColor(renderer: T.WebGPURenderer) {
  const filmic = renderer.library.getToneMappingFunction(T.ACESFilmicToneMapping)!
  renderer.library.addToneMapping((source, exposure) => {
    const original = filmic(source, exposure) as T.Node<'vec3'>
    const luma = original.dot(vec3(0.2126, 0.7152, 0.0722))
    const chroma = original.r.max(original.g).max(original.b).sub(original.r.min(original.g).min(original.b))
    const boost = smoothstep(0.11, 0.66, chroma).oneMinus().mul(0.18).add(0.065)
    const sat = original.add(original.sub(vec3(luma)).mul(boost))
    const warm = mix(vec3(0.965, 1.009, 1.063), vec3(1.069, 1.023, 0.954), smoothstep(0.045, 0.55, luma))
    const tint = mix(warm, vec3(1), smoothstep(0.63, 0.93, luma))
    const contrast = luma.mul(luma.oneMinus()).mul(luma.sub(0.29)).mul(0.134)
    const graded = sat.mul(tint).add(contrast).clamp()
    return mix(original, graded, vibrance)
  }, T.CustomToneMapping)
  return T.CustomToneMapping
}
