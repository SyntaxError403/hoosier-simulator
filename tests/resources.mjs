import assert from 'node:assert/strict'
import { FrameClock, ResourceBudget, pixelRatio } from '../src/resources.ts'
const b = new ResourceBudget(false)
const frame = (n, fps, graphicsMB = 330, heapRatio) => {
  while (n-- > 0) b.sample({ fps, graphicsMB, heapRatio })
}
frame(2, 10)
assert.equal(b.tier, 0)
frame(1, 50)
frame(3, 17)
assert.equal(b.tier, 1)
frame(3, 17)
assert.equal(b.tier, 2)
assert.equal(b.targetFPS, 60)
frame(14, 30)
assert.equal(b.tier, 2)
frame(1, 30)
assert.equal(b.tier, 1)
frame(15, 56)
assert.equal(b.tier, 0)
frame(1, 58, b.softMB + 1)
assert.equal(b.tier, 1)
frame(1, 60, b.softMB * 1.4)
assert.equal(b.tier, 2)
frame(30, 55)
assert.equal(b.tier, 0)
frame(1, 55, 230, 0.89)
assert.equal(b.tier, 2)
b.lowPower = true
assert.equal(b.targetFPS, 30)
frame(90, 60)
assert.equal(b.tier, 2)
b.lowPower = false
frame(15, 47)
assert.equal(b.tier, 0)
assert.equal(pixelRatio(3840, 2160, 2, 0, true), 1)
assert.ok(pixelRatio(3840, 2160, 2, 2, true) < 0.35)
assert.ok(pixelRatio(7680, 1024, 2, 0, true) <= 4096 / 7680)
console.log('Adaptive rendering passed budget, fallback, recovery and native resolution checks.')

const mobile = new ResourceBudget(false, true)
assert.equal(mobile.targetFPS, 30)
assert.equal(mobile.tier, 1)
for (const [w, h] of [
  [402, 714],
  [714, 402],
  [440, 956],
  [956, 440],
]) {
  for (const [tier, native, cap] of [
    [1, false, 980000],
    [1, true, 1500000],
    [2, true, 500000],
    [2, false, 500000],
  ]) {
    const scale = pixelRatio(w, h, 3, tier, native, true)
    assert.ok(w * h * scale * scale <= cap + 1)
  }
}
mobile.sample({ fps: 30, graphicsMB: 425 })
assert.equal(mobile.tier, 2)
for (let i = 0; i < 60; i++) mobile.sample({ fps: 60, graphicsMB: 260 })
assert.equal(mobile.tier, 1)
console.log('Phone budget passed rotation, memory backoff and recovery checks.')
for (const rate of [30, 60]) {
  const clock = new FrameClock()
  let frames = 0
  for (let i = 0; i < 240; i++) {
    const t = i * (1000 / 60) + (i % 3) * 1.3
    if (clock.take(t, rate)) frames++
  }
  assert(frames >= 4 * rate - 1 && frames <= 4 * rate + 1)
  assert(clock.take(10000, rate))
  assert(!clock.take(10001, rate))
}
