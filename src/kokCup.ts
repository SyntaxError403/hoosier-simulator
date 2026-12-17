import * as T from 'three/webgpu'
import { RoomKit } from './campusFurniture'
import { kokEmblem } from './dunnFront'

// The Kirkwood mug seal (left), distinct from the Sports cup on the right.
// https://s10.localdatacdn.com/in/bloomington/3446856/original/BvIHn5D6yY.jpeg
export function cupTray(parent: T.Object3D) {
  const k = new RoomKit('Kirkwood cups', true),
    seal = kokEmblem(),
    white = 0xfff8e8
  function cup(x: number, y: number, z: number, yaw: number) {
    k.bar(white, [x, y, z], [x, y + 0.119, z], 0.052, 0.042, 24)
    k.bar(white, [x, y + 0.112, z], [x, y + 0.143, z], 0.057, 0.055, 24)
    k.add(new T.TorusGeometry(0.055, 0.0025, 5, 24), white, x, y + 0.144, z, 0, Math.PI / 2)
    k.add(new T.CircleGeometry(0.052, 24), 0x512718, x, y + 0.144, z, 0, -Math.PI / 2)
    const logo = new T.RingGeometry(0, 0.034, 24, 6),
      pos = logo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i),
        r = 0.0426 + ((h + 0.061) * 0.01) / 0.119,
        a = pos.getX(i) / r
      pos.setXYZ(i, r * Math.sin(a), h, r * Math.cos(a))
    }
    k.add(logo, seal, x, y + 0.061, z, yaw)
    for (let i = 0; i < 3; i++)
      k.box(
        0xc4a578,
        x + 0.026 * Math.sin(i * 2),
        y + 0.146,
        z + 0.027 * Math.cos(i * 2),
        0.021,
        0.012,
        0.02,
        0.002,
        i,
      )
    k.bar(white, [x, y + 0.145, z], [x + 0.038 * Math.cos(yaw), y + 0.234, z - 0.038 * Math.sin(yaw)], 0.003)
  }
  return {
    cup,
    finish() {
      k.done()
      parent.add(...k.scene.children.filter((c) => c instanceof T.Mesh))
    },
  }
}
