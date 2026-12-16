import type { Group } from 'three/webgpu'
export type HousingSite = {
  name: string
  kind: 'Residence hall' | 'Fraternity' | 'Sorority' | 'Landmark'
  codes: string[]
  view: number[]
  draw: (group: Group) => void
}
export type LandmarkSite = Omit<HousingSite, 'kind'>
