import { cameraPosition, normalWorldGeometry, positionWorld, smoothstep, vec3 } from 'three/tsl'
import { material } from './builder'
import { loft } from './tradesSite'

// Project a softened reflection of the opposing window bays onto the office
// fronts. A single pass handles every pane, including the sliding leaves.
export function officeGlazing() {
  const mat = material(0x526972, '', 0.16, 0.04)
  mat.transparent = true
  mat.depthWrite = false
  const n = normalWorldGeometry
  const view = positionWorld.sub(cameraPosition).normalize()
  const incidence = view.dot(n)
  const grazing = incidence.abs().oneMinus().clamp().pow(3)
  const ray = view.sub(n.mul(incidence.mul(2)))
  const hit = positionWorld.add(ray.mul(6).div(incidence.abs().max(0.24)))
  const bay = hit.x.mul(n.z.abs()).add(hit.z.mul(n.x.abs())).div(3.05).fract().sub(0.5).abs()
  const h = hit.y.sub(loft)
  const panes = smoothstep(0.21, 0.27, bay)
    .oneMinus()
    .mul(smoothstep(0.008, 0.028, bay))
    .mul(smoothstep(0.48, 0.79, h))
    .mul(smoothstep(2.92, 3.28, h).oneMinus())
    .mul(smoothstep(0.009, 0.06, h.mul(1.62).fract().sub(0.5).abs()))
  const ridge = smoothstep(3.5, 4, h).mul(smoothstep(4.22, 4.75, h).oneMinus())
  const daylight = panes.add(ridge.mul(0.68))
  mat.opacityNode = grazing.mul(0.38).add(daylight.mul(0.12)).add(0.135)
  mat.emissiveNode = vec3(0.78, 0.89, 1).mul(daylight.mul(0.55).add(grazing.mul(0.18)).add(0.056))
  return mat
}
