import assert from 'node:assert/strict'
import {
  back,
  centre,
  entrance,
  floorAt,
  globeX,
  globeZ,
  north,
  run,
  start,
  storey,
  top,
  ballantineStep,
} from '../src/ballantineSite.ts'
const visit = (x, z, y) => ballantineStep(x, z, y)
for (let f = 0; f < top; f++) {
  for (const direction of [1, -1]) {
    let h = floorAt(f + (direction < 0 ? 1 : 0))
    for (const side of [-direction, direction]) {
      for (let k = 0; k <= 40; k++) {
        const x = side * direction < 0 ? start + (run * k) / 40 : back - (run * k) / 40
        const y = visit(x, centre + 1.2 * side, h)
        assert.ok(Number.isFinite(y))
        assert.ok((y - h) * direction >= -0.0001 && Math.abs(y - h) < 0.06)
        if (k > 0 && k < 40) {
          assert.equal(visit(x, centre, h), null, 'crossed central rail')
          assert.equal(visit(x, centre + 3.2 * side, h), null, 'crossed a stair wall')
        }
        h = y
      }
      if (side === -direction) assert.ok(Math.abs(visit(back + 1.1, centre, h) - floorAt(f + 0.5)) < 0.001)
    }
    assert.ok(Math.abs(h - floorAt(f + (direction > 0 ? 1 : 0))) < 0.001)
  }
}
assert.equal(visit(start + 0.02, centre + 1.4, entrance), null)
assert.equal(visit(start + 0.02, centre - 1.4, floorAt(top)), null)
assert.equal(visit(globeX, globeZ, north), null)
assert.equal(visit(443, 36, floorAt(2)), null)
assert.equal(visit(443, 36, floorAt(3)), entrance + storey * 3)
console.log('Ballantine · both directions, every landing, guardrails, classroom and globe barriers')
