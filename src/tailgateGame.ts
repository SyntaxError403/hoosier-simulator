import {match} from './tableMatch'
import {recordScore} from './journalScore'
import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { clamp, level } from './site'
import './tailgate.css'

const X = 76.45,
  Z = -1373.48
const hole = (x: number, z: number) => new T.Vector3(x, level(x, z) + 0.226, z - 0.374)
const mat = (color: number) => new T.MeshStandardMaterial({ color, roughness: 0.83 })
const red = mat(0xb81831),
  cream = mat(0xfff7e3),
  wood = mat(0xc79259)
function court(root: T.Group, x: number, z: number) {
  const board = new T.Group()
  // The top is a cut plank. Its hole is open all the way through.
  const shape = new T.Shape()
  shape.moveTo(-0.308, -0.61)
  shape.lineTo(0.308, -0.61)
  shape.lineTo(0.308, 0.61)
  shape.lineTo(-0.308, 0.61)
  shape.closePath()
  const opening = new T.Path()
  opening.absarc(0, 0.38, 0.077, 0, Math.PI * 2, true)
  shape.holes.push(opening)
  board.add(new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 0.023, bevelEnabled: false }), [red, wood]))
  const rim = new T.Mesh(new T.RingGeometry(0.078, 0.094, 32), cream)
  rim.position.set(0, 0.38, 0.024)
  board.add(rim)
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) {
      const stripe = new T.Mesh(new T.BoxGeometry(0.033, 0.601, 0.006), cream)
      stripe.position.set(s * 0.263, d * 0.3, 0.024)
      board.add(stripe)
    }
    const leg = new T.Mesh(new T.BoxGeometry(0.049, 0.365, 0.045), wood)
    leg.position.set(s * 0.265, 0.54, -0.178)
    board.add(leg)
  }
  board.rotation.x = -Math.PI / 2 + 0.182
  board.position.set(x, level(x, z) + 0.133, z)
  board.traverse((obj) => {
    obj.castShadow = obj.receiveShadow = true
  })
  root.add(board)
}

const bagGeometry = new RoundedBoxGeometry(0.147, 0.042, 0.147, 2, 0.019)
export function cornhole(root: T.Group) {
  court(root, X, Z)
  const target = hole(X, Z)
  const bag = new T.Mesh(bagGeometry, cream)
  bag.name = 'Cream · player bag'
  bag.visible = false
  root.add(bag)
  const ui = document.createElement('button')
  ui.id = 'cornhole'
  ui.hidden = true
  ui.innerHTML =
    '<span id="bagScore" aria-live="polite">Cornhole · Hold C or press here</span><span class="charge"><i></i></span>'
  const play=document.createElement('button')
  play.hidden=true
  play.id='pairBags'
  document.body.append(ui,play)
  const score = ui.querySelector('span')!,
    bar = ui.querySelector('i')!
  const start = new T.Vector3(),
    end = new T.Vector3(),
    player = new T.Vector3(),
    view = new T.Vector3()
  let held = 0,
    flight = -1,
    points = 0,
    count = 0,
    landing = ''
  let online=false, seen=0, scoreline='', opponentPoints=0
  function resetGame(){
    count=points=opponentPoints=seen=held=0
    landing=scoreline=''
    bag.visible=false
    flight=-1
    bar.style.transform='scaleX(0)'
  }
  play.onclick=()=>{
    resetGame()
    online=!online
    if(online)match.start('bags')
    else match.clear()
    score.textContent=online?match.notice:'Cornhole · Hold C or press here'
  }
  const cancel = () => {
    held = 0
    bar.style.transform = 'scaleX(0)'
  }
  const ready = () =>
    !ui.hidden && document.body.classList.contains('in-red-lot') && !document.querySelector('dialog[open]')
  const power = () => 1 - Math.abs((((performance.now() - held) / 1110) % 2) - 1)
  function begin() {
    if (!ready() || held || flight >= 0) return
    if(online&&(!match.turn||seen!==match.moves.length||seen>=8))return
    if (count === 4) {
      points = count = 0
    }
    held = performance.now()
    score.textContent = 'Release in the gold zone'
  }
  function land(dx:number,dz:number,other=false) {
      start.copy(player)
      start.y -= 0.63
      start.x += other ? -.4 : .2
      end.copy(target)
      end.z += dz
      end.x += dx
      end.y = level(end.x, end.z) + 0.046
      flight = 0
      const good = Math.abs(end.x - X) < 0.33 && Math.abs(end.z - Z) < 0.61
      const ace = good && Math.hypot(end.x - target.x, end.z - target.z) < 0.098
      if (good) end.y = target.y + 0.025 + (target.z - end.z) * 0.182
      const value = ace ? 3 : good ? 1 : 0
      if(other)opponentPoints+=value
      else {points+=value;count++}
      landing = ace ? 'In the hole! +3' : good ? 'On the board +1' : 'Miss'
      if (online) {
        const done=seen===8
        const next=done?(points===opponentPoints?'Draw':points>opponentPoints?'You win!':'You lose'):match.turn?'Your throw':'Their throw'
        scoreline='You '+points+' – '+opponentPoints+' '+match.opponent+' · '+next
        landing+=' · '+scoreline
        if(done)recordScore('bags',points)
      }else{
        landing+=' · '+points+' pts · '+count+'/4'
        if(count===4){
          landing+=' · Play again'
          recordScore('bags',points)
        }
      }
      bag.material=other?red:cream
      bag.visible = true
      score.textContent = online? (other?match.opponent:'You')+' · Throw '+seen+'/8':'Bag '+count+' of 4'
  }
  function toss() {
    if (held && ready()) {
      const deviation = power() - 0.72
      const dx=clamp(((target.x-player.x)*view.z-(target.z-player.z)*view.x)*.14,-.85,.85)
      const dz=-deviation*4.1
      if(online){
        // Encode a landing to the nearest 2mm across and 5mm down the board.
        match.play((Math.round(dx*500)+500)*1000+Math.round(dz*200)+300)
      }else land(dx,dz)
    }
    cancel()
  }
  ui.onpointerdown = (e) => {
    ui.setPointerCapture(e.pointerId)
    begin()
  }
  ui.onpointerup = toss
  ui.onpointercancel = cancel
  window.addEventListener('blur', cancel)
  document.addEventListener('keydown', (e) => {
    if (!e.repeat && e.code === 'KeyC' && !e.ctrlKey && !e.altKey && !e.metaKey) begin()
  })
  document.addEventListener('keyup', (e) => {
    if (e.code === 'KeyC') toss()
  })
  let last = performance.now()
  return (camera: T.PerspectiveCamera) => {
    player.copy(camera.position)
    camera.getWorldDirection(view)
    const now = performance.now()
    const eligible = Math.abs(player.x - X) < 2.65 && player.z - Z > 5 && player.z - Z < 13 && view.z < -0.72
    if (!eligible && held) cancel()
    if (eligible && ui.hidden) score.textContent = 'Cornhole · Hold C or press here'
    ui.hidden = !eligible
    play.hidden = !eligible || !match.connected
    if (online && (!eligible || match.seat?.kind!=='bags')) {
      if(match.seat?.kind==='bags')match.clear()
      resetGame()
      online=false
      score.textContent=match.notice||'Cornhole · Hold C or press here'
    }
    const label=online?'Leave match':'Play online'
    if(play.textContent!==label)play.textContent=label
    if(online && flight<0 && !held){
      if (seen<match.moves.length) {
        const value=match.moves[seen]
        const other=seen%2!==match.side
        seen++
        land((Math.floor(value/1000)-500)/500,(value%1000-300)/200,other)
      } else {
        const state=scoreline || (match.playing?(match.turn?'Your throw · Hold C':match.opponent+' throws first'):match.notice)
        if(score.textContent!==state)score.textContent=state
      }
    }
    if (held) bar.style.transform = 'scaleX(' + power() + ')'
    if (flight >= 0) {
      flight += Math.min(0.1, (now - last) * 0.001)
      const a = clamp(flight / 1.34, 0, 1)
      bag.position.lerpVectors(start, end, a)
      bag.position.y += 8.82 * a * (1 - a)
      bag.rotation.set(Math.PI * 2 * a, 4 * a, 0)
      if (a === 1) {
        score.textContent = landing
        if (landing.startsWith('In')) bag.visible = false
        else bag.rotation.x = landing.startsWith('On') ? 0.182 : 0
        flight = -1
      }
    }
    last = now
  }
}

// A second, ambient court. Neighbours alternate throws across the grass.
export function pickup(root: T.Group, x: number, z: number) {
  court(root, x, z)
  const bag = new T.Mesh(bagGeometry, red)
  root.add(bag)
  const a = new T.Vector3(x, level(x, z + 7.8) + 0.977, z + 7.8),
    b = hole(x, z)
  return (t: number) => {
    const u = t % 4.5,
      k = Math.min(1, u / 1.26)
    bag.visible = u < 2.9
    bag.position.lerpVectors(a, b, k)
    bag.position.y += 7.78 * k * (1 - k)
    bag.position.z += Math.floor(t / 4.5) % 2 ? 0.32 : 0
    bag.rotation.x = 2 * Math.PI * k
    bag.rotation.y = k * 4.1
    if (u > 1.26 && Math.floor(t / 4.5) % 2 === 0) bag.visible = false
  }
}
