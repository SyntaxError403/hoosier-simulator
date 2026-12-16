import * as T from 'three/webgpu'
import { chains, parts } from './streetParts'
import { studentRig, silhouette, contactTexture } from './life'
import { headwear } from './studentActivities'
import type { Court } from './tennisSite'
import { clamp } from './site'
import { TennisGame } from './tennisGame'

const V = T.Vector3
function racket(frame: T.Group, red: boolean) {
  const bat = new T.Group()
  frame.add(bat)
  const p = parts(bat, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.56 }))
  const paint = red ? 0xe93c32 : 0x089ccf
  p.rail([-0.05, 0, 0], [0.16, 0, 0], 0.021, 0xe7e4d5)
  p.rail([-0.065, 0, 0], [-0.045, 0, 0], 0.025, 0x222732)
  for (const k of [-1, 1]) p.rail([0.16, 0, 0], [0.305, k * 0.075, 0], 0.012, paint)
  p.add(new T.TorusGeometry(0.17, 0.013, 8, 56).scale(1.13, 0.83, 1).translate(0.48, 0, 0), paint)
  for (let i = -8; i <= 8; i++) {
    const h = i / 9,
      w = Math.sqrt(1 - h * h)
    const x = 0.48 + h * 0.19,
      y = 0.14 * h
    p.rail([x, -0.14 * w, 0], [x, 0.14 * w, 0], 0.0013, 0xe6ece9)
    p.rail([0.48 - 0.19 * w, y, 0], [0.48 + 0.19 * w, y, 0], 0.0013, 0xe6ece9)
  }
  p.done()
  return bat
}

export function tennisPlayer(root: T.Group, near: boolean, outfit = near ? 3 : 0) {
  const actor = new T.Group()
  actor.name = near ? 'Woodlawn · Player' : 'Woodlawn · Computer'
  actor.rotation.y = near ? Math.PI : 0
  root.add(actor)
  const bat = racket(actor, near)
  let ik: ReturnType<typeof chains> | undefined, shade: ReturnType<typeof silhouette> | undefined
  let height = 1,
    floor = 0.09,
    travel = 0,
    previous = 0
  void studentRig(outfit)
    .then(({ model }) => {
      ik = chains(model)
      height = ik.hips.position.y
      floor = ik.sides[0].foot.getWorldPosition(new V()).y
      headwear(model, near ? 0 : 1)
      actor.add(model)
      shade = silhouette(actor, model, false, false, 0)
    })
    .catch(() => console.warn('Tennis player unavailable, using racket only'))
  const rest = new T.Quaternion()
  return (game: TennisGame, dt: number) => {
    const x = near ? game.player : game.opponent
    const stride = Math.abs(x - previous)
    const moving = clamp(stride / (dt * 4 + 0.001), 0, 1)
    travel += stride * 4.5
    previous = x
    const swing = near ? game.playerSwing : game.opponentSwing
    const serving = near && (game.phase === 'toss' || game.serve)
    const toss = game.phase === 'toss' ? game.age / 0.55 : 1
    const overhead = serving ? Math.sin(Math.PI * 0.5 * toss) * clamp(1 - swing * 3, 0, 1) : 0
    const up = serving && game.phase === 'toss' ? Math.sin(Math.PI * 0.5 * toss) : overhead
    const follow = Math.sin(Math.PI * clamp(swing / 0.48, 0, 1))
    const ready = game.phase === 'incoming' ? near : game.phase === 'away' && !near
    const windup =
      ready && swing > 0.5 && !game.message
        ? clamp((game.age - 0.45) * 2, 0, 1) * clamp(game.untilContact / 0.14, 0, 1)
        : 0
    const wait = ready ? 1 - clamp(game.age * 2, 0, 1) : serving ? 0 : clamp((swing - 0.35) * 3.6, 0, 1)
    const hand = new V(
      -0.44 + 0.51 * follow + 0.2 * wait,
      1.03 + 0.28 * follow + 0.88 * up + 0.1 * wait,
      0.4 - 0.52 * windup + 0.077 * follow - 0.2 * up + 0.11 * wait,
    )
    const angle = Math.PI - 0.12 + 0.92 * windup - 1.43 * follow - 0.69 * wait
    const lift = 0.18 + up * 1.29 + 0.42 * follow + 0.6 * wait
    const axis = new V(Math.cos(angle) * Math.cos(lift), Math.sin(lift), Math.sin(angle) * Math.cos(lift))
    bat.quaternion.setFromUnitVectors(new V(1, 0, 0), axis)
    bat.position.copy(hand)
    const z = near
      ? 11.22 +
        (game.phase === 'ready' || game.phase === 'toss'
          ? 0.89
          : game.serve
            ? 0.89 * clamp(1 - game.age * 2, 0, 1)
            : 0)
      : -11.22
    actor.position.set(x, 0.017, z)
    if (!ik) return
    // Solve in the rig's metre-scale bind space, with the player's court
    // transform applied just once when these targets and the racket are posed.
    actor.matrixWorldAutoUpdate = false
    actor.matrixWorld.identity()
    const { hips, pitch, bone, orient, sides } = ik
    hips.position.set(0, height - 0.082 + 0.071 * up + 0.028 * moving * Math.cos(2 * travel), -0.042)
    orient(bone('spine'), pitch(0.16 - 0.22 * up))
    orient(
      bone('chest'),
      new T.Quaternion().setFromEuler(new T.Euler(0.14 - 0.22 * up, 0.46 * follow - 0.53 * windup, 0)),
    )
    orient(
      bone('head'),
      new T.Quaternion().setFromEuler(
        new T.Euler(-0.4 * up, (near ? -1 : 1) * clamp((game.ball.x - x) * 0.085, -0.47, 0.47), 0),
      ),
    )
    for (const { side: k, leg, arm, foot, hand: wrist } of sides) {
      const step = Math.sin(travel) * moving
      leg(
        new V(
          k * (0.26 + 0.14 * step),
          floor + 0.14 * Math.max(0, k * Math.cos(travel)) * moving,
          k * 0.122 + 0.042,
        ),
        new V(0.32 * k, 0, 1),
      )
      orient(foot, rest)
      arm(
        k === -1
          ? hand.clone()
          : new V(0.36 + 0.14 * windup - 0.26 * wait, 1.1 + 0.78 * up, 0.36 - 0.16 * up + 0.14 * wait),
        new V(0.71 * k, -0.4, -0.58),
      )
      orient(wrist, pitch(-0.2))
      if (k === -1) bat.position.copy(wrist.getWorldPosition(new V()))
    }
    actor.matrixWorldAutoUpdate = true
    shade?.(dt, near ? 60 : 850)
  }
}

export function matchBall(root: T.Group, practice = false) {
  const ball = new T.Mesh(
    new T.SphereGeometry(0.078, 24, 16),
    new T.MeshStandardMaterial({ color: 0xdfff1c, roughness: 1, emissive: 0x798605 }),
  )
  const seam = new T.Mesh(
    new T.TorusGeometry(0.071, 0.003, 5, 32),
    new T.MeshBasicMaterial({ color: 0xfffeed }),
  )
  for (const i of [-1, 1]) {
    const half = seam.clone()
    half.position.z = 0.033 * i
    ball.add(half)
  }
  const mark = new T.Mesh(
    new T.PlaneGeometry(0.47, 0.47).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: contactTexture(), transparent: true, depthWrite: false }),
  )
  const ring = new T.Mesh(
    new T.RingGeometry(0.34, 0.397, 48).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xe4fb53, transparent: true, depthWrite: false }),
  )
  const trail = Array.from({ length: practice ? 0 : 6 }, (_, i) => {
    const dot = new T.Mesh(
      ball.geometry,
      new T.MeshBasicMaterial({
        color: 0xe0fc5a,
        transparent: true,
        opacity: 0.35 - 0.05 * i,
        depthWrite: false,
      }),
    )
    dot.scale.setScalar(0.93 - 0.11 * i)
    return dot
  })
  root.add(ball, mark, ring, ...trail)
  return (game: TennisGame, dt: number, reduced: boolean) => {
    const { x, y, z } = game.ball
    const flight = game.phase === 'incoming' || game.phase === 'away'
    ball.visible = mark.visible = game.phase !== 'over' && game.phase !== 'point'
    const follow = 1 - Math.exp(-dt * 58)
    for (let i = trail.length - 1; i >= 0; i--) {
      const dot = trail[i]
      dot.visible = !reduced && flight
      if (flight) dot.position.lerp((trail[i - 1] || ball).position, follow)
      else dot.position.set(x, y, z)
    }
    ball.position.set(x, y, z)
    ball.scale.setScalar(practice ? 0.55 : 1 + 0.038 * (11 - z))
    ball.rotation.x += dt * 16
    mark.position.set(x, 0.021, z)
    ring.visible = !practice && flight && !game.bounced
    ring.position.set(game.landing.x, 0.022, game.landing.z)
    ring.material.opacity = game.phase === 'incoming' ? 0.91 : 0.51
  }
}

// A warm-up on the neighboring courts uses the same bounce and swing model.
// Only allocate its two rigs when the walker is close enough to see them.
export function practicePair(root: T.Group, court: Court) {
  const group = new T.Group()
  group.position.set(court.u, court.y, court.v)
  group.visible = false
  root.add(group)
  const game = new TennisGame()
  let players: ReturnType<typeof tennisPlayer>[] = []
  let ball: ReturnType<typeof matchBall>
  return (dt: number, camera: T.PerspectiveCamera, playing: boolean) => {
    const distance = Math.hypot(camera.position.x - court.x, camera.position.z - court.z)
    const nearPlayer = Math.hypot(
      camera.position.x - court.x - game.player,
      camera.position.z - court.z - 11.22,
    )
    const farPlayer = Math.hypot(
      camera.position.x - court.x - game.opponent,
      camera.position.z - court.z + 11.22,
    )
    group.visible = !playing && distance < 56 && Math.min(nearPlayer, farPlayer) > 1.65
    if (!group.visible) return
    if (!players.length) {
      players = [tennisPlayer(group, true, 1), tennisPlayer(group, false, 4)]
      ball = matchBall(group, true)
    }
    if (game.phase === 'over' || game.phase === 'ready' || (game.canHit && game.bounced)) game.swing(0)
    game.advance(dt)
    for (const pose of players) pose(game, dt)
    ball(game, dt, true)
  }
}
