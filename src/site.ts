import { tennisGround, woodlawn } from './tennisSite'
import {seatingClear} from './streetSites'
// Grid origin at the aerial opening. World axes are east, up, south, in metres.
import {trackLevel} from './trackSite'
import { pubX,pubY,pubZ } from './pubSite'
import survey from '../assets/ground.json'
export const origin = survey.origin
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
export const smooth = (x: number) => {
  x = clamp(x, 0, 1)
  return x * x * (3 - 2 * x)
}
const profile: number[] = []
const start = survey.samples[0][0]
for (let x = start; x <= 44; x += 2) {
  const strip = survey.samples
    .filter((p) => p[0] === x && Math.abs(p[1]) <= 2)
    .map((p) => p[2])
    .sort((a, b) => a - b)
  profile.push(strip[1])
}
// Subtract the modelled curb from both surveyed sidewalk transects before
// estimating the crossfall. The road measurements already include street grade.
function crossfall(z: number) {
  const row = survey.samples.filter((p) => p[1] === z)
  const raw = row.map(([x, , h], i) => h - profile[i] - (x < -34 ? 0.135 : 0))
  return raw.map((v, i) => (v * 2 + (raw[i - 1] ?? v) + (raw[i + 1] ?? v)) / 4)
}
const north = crossfall(-6),
  south = crossfall(6)
export const grade = (x: number, z = 0) => {
  const u = clamp((x - start) * 0.5, 0, profile.length - 1.0001),
    i = Math.floor(u)
  const v = profile[i] + (profile[i + 1] - profile[i]) * (u - i)
  const side = z < 0 ? north : south
  const lateral = (side[i] + (side[i + 1] - side[i]) * (u - i)) * Math.min(Math.abs(z) / 6, 1.15)
  const road = smooth((-x - 21.4) / 3.4)
  const slope = clamp(z, -8, 8) * (0.004 + 0.015 * smooth((-x - 16) / 19))
  return v + slope * (1 - road) + lateral * road + clamp(x - 44, 0, 60) * 0.031
}
export const curb = (x: number, z: number) => {
  const az = Math.abs(z)
  const close = Math.min(Math.abs(x + 33), Math.abs(x + 23))
  const ramp = smooth((Math.abs(az - 6.1) - 1.05) / 1.2)
  return x < -33
    ? smooth((az - 4.35) / 0.18) * 0.135 * (ramp + (1 - ramp) * smooth(close / 2.2))
    : x > -23
      ? 0.125 * smooth(close / 0.25) * (ramp + (1 - ramp) * smooth(close / 2.2))
      : 0
}
let relief: Int16Array | undefined
let clearSite: ((x: number, z: number) => boolean) | undefined
export const assembly = [367, -1593]
export function courtWalkable(x: number, z: number) {
  const a = Math.abs(x - assembly[0]),
    b = Math.abs(z - assembly[1])
  return a <= 8.55 && b <= 17.9 && !(a < 1.15 && b > 14.78)
}
export const field = [76.45, -1593.35, -1.06]
export function setLand(data: Int16Array, test: (x: number, z: number) => boolean) {
  relief = data
  clearSite = test
}
function elevation(x: number, z: number) {
  const u = clamp((x + 1280) / 4, 0, 1086.9999),
    v = clamp((z + 2816) / 4, 0, 894.9999)
  const i = Math.floor(u),
    j = Math.floor(v)
  const row = (k: number) => relief![k] * (1 - u + i) + relief![k + 1] * (u - i)
  return (row(j * 1088 + i) * (1 - v + j) + row((j + 1) * 1088 + i) * (v - j)) * 0.01
}
export function level(x: number, z: number) {
  const weight = smooth(Math.max((Math.abs(z) - 11) / 22, (x - 41) / 30, (-x - 142) / 42))
  const gate = grade(x, z) + curb(x, z) - 0.125 * smooth((x + 24.8) / 3.4)
  if (!relief || weight <= 0) return gate
  const ground = gate * (1 - weight) + elevation(x, z) * weight
  // Level the deck between the rear wall and service lane, blending into Dunn.
  if (x>-136 && x< -112 && z>36 && z<54.7) {
    const flat=smooth(Math.min((x+136)/2.3,(-112-x)/2.8,(z-36)/3.3,(54.7-z)/2.5))
    return ground+(-4.47-ground)*flat
  }
  // A continuous storefront apron across the two surveyed Colstone parcels.
  if (x > -225 && x < -143 && z > 177 && z < 195) {
    const flat = smooth(Math.min((x+225)/5,(-143-x)/4.5,(z-177)/7,(195-z)/6))
    return ground + (1.57-ground)*flat
  }
  if (Math.abs(x-woodlawn.x)<44 && Math.abs(z-woodlawn.z)<44) return tennisGround(x,z,ground)
  if (Math.abs(x-397)<27 && Math.abs(z+1814)<21) {
    const blend=smooth(Math.min((27-Math.abs(x-397))/3,(21-Math.abs(z+1814))/2.5))
    return ground+(4.32-ground)*blend
  }
  if (x>896 && x<912 && z>219 && z<235) {
    const radius=Math.hypot(x-904,z-227)
    // Keep a level pad below the shallow circular steps.
    return ground+(elevation(904,227)-ground)*smooth((7.7-radius)/1.98)
  }
  // Keep the interpolated DEM below the lower Ballantine corridor.
  if(x>435&&x<463&&z> -18.5&&z<34){
    const ceiling=z<6?6.92:z<14?8.7:z<22?10.49:12.26
    return Math.min(ground,ceiling)
  }
  if (x>646 && x<656.5 && z> -545 && z< -537) {
    const t=smooth(Math.min(x-646,656.5-x,z+545,-537-z))
    return ground+(12.12-ground)*t
  }
  if (x>925&&x<1156&&z< -1460&&z> -1700) return trackLevel(x,z,ground)
  if (x<pubX+1 && x>pubX-33.5 && z>pubZ-3 && z<pubZ+24){
    const f=smooth(Math.min(pubX+1-x,x-pubX+33.5,(z-pubZ+3)/2.42,pubZ+24-z))
    return ground+(pubY-.028-ground)*f
  }
  const dx = Math.abs(x - field[0]),
    dz = Math.abs(z - field[1])
  if (dx < 38 && z - field[1] > 105 && z - field[1] < 154) {
    const f = smooth((38 - dx) / 13) * smooth((dz - 110) / 14) * smooth((154 - dz) / 15)
    return ground + f * (field[2] + 7.25 - ground)
  }
  if (dx < 64 && dz < 100) {
    const v = smooth(Math.max((dx - 35) / 29, (dz - 69) / 31))
    return field[2] + v * (ground - field[2])
  }
  return ground
}

export const cameras = [
  [-38.8, -6.56, 100, 5.7],
  [-17.76, 0.24, 90, 7.5],
  [-3.6, 0, 43, 14],
  [28.8, 0, 270, 2],
]
export const beds: number[][][] = []
for (const sign of [-1, 1]) {
  for (const dir of [-1, 1]) {
    beds.push(
      [
        [1.5, 2.15],
        [5.25, 2.15],
        [5.25, 5.18],
        [1.5, 5.18],
        [1.5, 4.7],
        [2.12, 4.21],
        [2.52, 3.66],
        [2.7, 3.13],
        [2.5, 2.73],
      ].map(([x, z]) => [-8.6 + dir * x, z * sign]),
    )
  }
  beds.push(
    [
      [4.1, 2.2],
      [17.4, 2.2],
      [17.4, 5.2],
      [4.1, 5.2],
      [4.1, 4.9],
      [5.7, 3.04],
      [5.7, 2.7],
    ].map(([x, z]) => [x, z * sign]),
  )
  beds.push(
    [
      [21.35, 2.2],
      [23, 2.2],
      [24.55, 3.7],
      [24.55, 5],
      [21.35, 5],
    ].map(([x, z]) => [x, z * sign]),
  )
}
export function inside(x: number, z: number, poly: number[][]) {
  let test = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[i],
      [c, d] = poly[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) test = !test
  }
  return test
}
export const streetObstacles = [
  [-33.74, -7.94, 0.38],
  [-22.35, 7.94, 0.38],
  [-81.53, -5.86, 0.36],
  [-75.62, -5.86, 0.36],
  [-38.4, -8.97, 0.59],
  [-34, 17.5, 0.68],
  [-54, -6.5, 0.53],
  [-63, 6.9, 0.54],
  [-70.2, -7, 0.56],
  [-93.6, -6, 0.5],
  [-34.4, 7.232, 0.38],
]
for (let i = 0; i < 4; i++)
  for (const side of [-1, 1]) if (i !== 2 || side > 0) streetObstacles.push([-49 - i * 17, 5 * side, 0.42])
export const walkable = (x: number, z: number) => {
  if(!seatingClear(x,z)) return false
  const a = Math.abs(z)
  if (clearSite) {
    if (!clearSite(x, z)) return false
  } else if (x < -102 || x > 33 || a > 8.2) return false
  if (x < -34 && x > -203) {
    if (z < -8.49 && z > -12 && ((x > -94.1 && x < -90) || (x > -89 && x < -84.72))) return false
    if (x >= -94.5 && x <= -74.96 && z < -9.98 + 0.072 * (x + 75.25) && z > -50) return false
    if (x < -35 && x > -95.6 && z > 9.43 && z < 51.2) return false
  }
  if (x < -18 && x > -203 && a < 20)
    for (const [u, v, r] of streetObstacles) if (Math.hypot(x - u, z - v) < r) return false
  if (x < -25 || x > 32 || a > 17) return true
  for (const [px, pz] of [
    [2.32, -7.72],
    [19.72, -8.14],
    [26.4, 7.26],
  ])
    if (Math.hypot(x - px, z - pz) < 0.41) return false
  if (Math.abs(x) < 1.1 && ((a > 2.46 && a < 4.72) || (a > 6.9 && a < 16.5))) return false
  for (const b of beds)
    for (const [u, v] of [
      [0, 0],
      [0.28, 0],
      [-0.28, 0],
      [0, 0.28],
      [0, -0.28],
    ])
      if (inside(x + u, z + v, b)) return false
  return true
}
export const surface = (x: number, z: number) =>
  Math.abs(x - field[0]) < 34 && Math.abs(z - field[1]) < 68
    ? 'turf'
    : Math.abs(z) > 80 || x > 105 || x < -202
      ? 'concrete'
      : (x < -23 && x >= -33) || (x < -33 && Math.abs(z) < 4.35)
        ? 'street'
        : x < -33 && Math.abs(z) > 6.6
          ? 'concrete'
          : 'brick'
export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export const sunPosition = [-34, 51, 18]
