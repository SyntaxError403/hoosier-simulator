import * as T from 'three/webgpu'

/** A lightweight, self-contained SRSC court interior for the mapped BL475 entry. */
export function srscRoom() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xc7d5df)
  scene.fog = new T.Fog(0xc7d5df, 52, 115)
  scene.add(new T.HemisphereLight(0xdcecff, 0x5d5142, 2.05))
  const key = new T.DirectionalLight(0xffe7be, 2.6)
  key.position.set(-14, 24, 11)
  scene.add(key)

  const materials = {
    wall: new T.MeshStandardMaterial({ color: 0xe4e5e2, roughness: .84 }),
    red: new T.MeshStandardMaterial({ color: 0x990f2b, roughness: .66 }),
    floor: new T.MeshStandardMaterial({ color: 0xb98a56, roughness: .81 }),
    wood: new T.MeshStandardMaterial({ color: 0xd5a96f, roughness: .72 }),
    steel: new T.MeshStandardMaterial({ color: 0x29353e, metalness: .55, roughness: .42 }),
    white: new T.MeshBasicMaterial({ color: 0xf4f1e8 }),
    glass: new T.MeshStandardMaterial({ color: 0x63859a, roughness: .24, metalness: .18 }),
  }
  function box(name: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, material: T.Material) {
    const mesh = new T.Mesh(new T.BoxGeometry(sx, sy, sz), material)
    mesh.name = name
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  box('SRSC maple basketball court', 0, -.18, 0, 32, .36, 48, materials.floor)
  box('North bleacher wall', 0, 6, -24.7, 33, 12, .45, materials.wall)
  box('South bleacher wall', 0, 6, 24.7, 33, 12, .45, materials.wall)
  box('West gym wall', -16.5, 6, 0, .45, 12, 50, materials.wall)
  box('East gym wall', 16.5, 6, 0, .45, 12, 50, materials.wall)
  box('IU crimson end wall', 0, 7.8, -24.42, 25, 4.1, .09, materials.red)
  box('IU court nameplate', 0, 8.25, -24.31, 9, .8, .06, materials.white)
  box('Court glazing', -16.22, 4.4, 0, .08, 4.6, 19, materials.glass)
  box('Ceiling', 0, 12.2, 0, 33, .35, 50, materials.steel)

  const lineMat = new T.MeshBasicMaterial({ color: 0xf8f3e8 })
  const line = (x: number, z: number, sx: number, sz: number) => {
    const mesh = new T.Mesh(new T.BoxGeometry(sx, .018, sz), lineMat)
    mesh.position.set(x, .012, z)
    scene.add(mesh)
  }
  line(0, 0, .12, 26); line(-7.5, 0, .12, 26); line(7.5, 0, .12, 26)
  line(0, -13, 15, .12); line(0, 13, 15, .12); line(0, -24, 32, .12); line(0, 24, 32, .12)
  const center = new T.Mesh(new T.TorusGeometry(1.8, .06, 8, 64), lineMat)
  center.rotation.x = Math.PI / 2; center.position.y = .025; scene.add(center)

  function hoop(z: number, facing: number) {
    box('Basketball backboard', 0, 3.55, z, 1.85, 1.1, .11, materials.white)
    box('Basketball support', 0, 2.12, z + facing * .55, .16, 2.9, .16, materials.steel)
    const rim = new T.Mesh(new T.TorusGeometry(.46, .045, 8, 32), new T.MeshStandardMaterial({ color: 0xe87835, metalness: .38, roughness: .38 }))
    rim.rotation.x = Math.PI / 2
    rim.position.set(0, 2.93, z - facing * .38)
    scene.add(rim)
    const net = new T.Mesh(new T.CylinderGeometry(.43, .23, .48, 12, 1, true), new T.MeshBasicMaterial({ color: 0xf1eee5, wireframe: true }))
    net.position.set(0, 2.65, z - facing * .38)
    scene.add(net)
  }
  hoop(-22.4, -1); hoop(22.4, 1)
  for (const z of [-18, 18]) {
    box('Retractable bleacher riser', 0, .72, z, 24, .5, 2.5, materials.red)
    box('Bleacher seat', 0, 1.02, z, 23, .18, 1.75, materials.steel)
  }
  // Player enters facing the first hoop, standing on the south sideline.
  return {
    scene,
    allowed: (x: number, z: number) => Math.abs(x) < 15.2 && Math.abs(z) < 23.2,
    update(_dt: number, _camera: T.PerspectiveCamera, _still: boolean) {},
    leave() {},
  }
}
