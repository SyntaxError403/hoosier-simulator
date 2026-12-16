import * as T from 'three/webgpu'
import { parquet } from './arenaFloor'
import { kit } from './arenaKit'
import { bowl } from './arenaBowl'
import { overhead } from './arenaRoof'
import { courtside } from './arenaCourtside'
import { randomSource } from './site'

export function arena(group: T.Group) {
  const rng = randomSource(19711218)
  const k = kit(group)
  const floor = parquet(rng)
  group.add(floor)
  group.userData.parquet = floor.material
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const lamp = new T.PointLight(end > 0 ? 0xfff6e9 : 0xfffbf4, 553, 48, 2)
      lamp.position.set(side * 6.8, 18.2, end * 9.4)
      group.add(lamp)
    }
  const tick=bowl(k, rng)
  overhead(k)
  courtside(k)
  k.finish()
  return tick
}
