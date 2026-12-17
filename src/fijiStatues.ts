import * as T from 'three/webgpu'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { box, m, material } from './builder'
import { lettering } from './lettering'
import { level } from './site'
import { bronzes, plinthDepth } from './fijiSite'

export function fijiStatues(root: T.Group, refreshShadows: () => void) {
  root.name = 'FIJI statues'
  const print = lettering(1)
  const granite = material(0x41373e, 'concrete', .46)
  const gold = material(0xe6b564, '', .37, .52)
  const stands = bronzes.map(({ id, title, x, z, width, scale }) => {
    const phil = id === 'Phil'
    const y = level(x, z) + (phil ? 1.26 : .93)
    const h = phil ? .72 : .53
    const face = z + plinthDepth / 2 - .15
    // Extend the footing into the hillside on the uphill and downhill sides.
    box(m.stone, x, y - h - .69, z, width, 1, plinthDepth, .04)
    box(granite, x, y - h / 2 - .19, z, width - .3, h, plinthDepth - .3, .02)
    for (const dy of [-.19, -h - .19])
      box(gold, x, y + dy, z, width - .22, .035, plinthDepth - .22)
    box(m.stone, x, y - .11, z, width - .08, .14, plinthDepth - .08, .025)
    box(granite, x, y - .02, z, width - .32, .04, plinthDepth - .34)
    const plateY = y - h / 2 - .19
    box(gold, x, plateY, face + .02, width - .46, h - .10, .04)
    print(title, x, plateY, face + .043, width - .52, h - .16, 0, '#291e32', '#ffde99', 'bold 96px Georgia, serif')
    return { id, x, y, z, scale }
  })

  // Request the single static mesh set only when this block streams in.
  new GLTFLoader().load('/life/fiji.glb', ({ scene }) => {
    for (const { id, x, y, z, scale } of stands) {
      const statue = scene.getObjectByName(id)!
      statue.position.set(x, y, z)
      statue.scale.setScalar(scale)
      statue.traverse(o => {
        if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true
      })
      root.add(statue)
    }
    refreshShadows()
  }, undefined, error => console.warn('FIJI statues unavailable', error))
}
