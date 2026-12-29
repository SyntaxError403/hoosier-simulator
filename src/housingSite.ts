import type { Group } from 'three/webgpu'
export type HousingSite = {
  name: string
  kind: 'Residence hall' | 'Fraternity' | 'Sorority' | 'Landmark'
  codes: string[]
  entry?: [number, number]
  view: number[]
  draw: (group: Group) => void | ((dt: number) => void)
}
export type LandmarkSite = Omit<HousingSite, 'kind'>
