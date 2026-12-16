import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const walking = process.argv.includes('--walk')
const pass = process.argv.includes('--pass')
const life = process.argv.includes('--life')
const output = 'reports/' + (life ? 'life/street' : pass ? 'passing' : walking ? 'walking' : 'crossing')
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
try {
  if (life) await fs.mkdir('reports/life', { recursive: true })
  const page = await b.newPage({
    viewport: { width: 1152, height: 720 },
    ...(life ? { reducedMotion: 'reduce' } : {}),
  })
  const data = []
  await page.exposeFunction('sendChunk', (s) => data.push(Buffer.from(s, 'base64')))
  await page.goto(
    (process.env.BASE_URL ?? 'http://127.0.0.1:4190/') + (life ? '?study&view=65' : '?study&view=1&hdr=0'),
  )
  await page.waitForFunction(() => window.walkStudy !== undefined, null, { timeout: 60000 })
  await page.waitForTimeout(2300)
  const stats = await page.evaluate(
    async ({ walking, pass, life }) => {
      const w = window.walkStudy,
        view = document.querySelector('#view')
      const recorder = new MediaRecorder(view.captureStream(30), {
        mimeType: 'video/webm;codecs=vp8',
        videoBitsPerSecond: 6500000,
      })
      let transfer = Promise.resolve()
      const done = new Promise((resolve) => (recorder.onstop = resolve))
      recorder.ondataavailable = ({ data }) => {
        transfer = transfer.then(async () => {
          const a = new Uint8Array(await data.arrayBuffer())
          let text = ''
          for (let i = 0; i < a.length; i += 65536) text += String.fromCharCode(...a.subarray(i, i + 65536))
          await window.sendChunk(btoa(text))
        })
      }
      // Metre positions and look angles, accelerated to one minute. Turn on the campus side.
      const poses = [
        [0, -38.8, -6.15, 100, 6],
        [7, -20, -6.15, 121, 5],
        [10, -15, 0, 90, 9],
        [15, -2.8, 0, 90, 13],
        [19, 7.4, 0, 92, 5],
        [27, 28.8, 0, 90, 3],
        [32, 28.8, 0, 270, 2],
        [41, 6, 0, 270, 6],
        [44, -1.7, 0, 270, 7],
        [49, -15, 0, 270, 5],
        [52, -20, -6.15, 262, 4],
        [59, -38.8, -6.15, 270, 4],
        [60, -38.8, -6.15, 270, 4],
      ]
      if (walking) {
        for (let j = 1; j < poses.length; j++) {
          const p = poses[j - 1],
            q = poses[j]
          const distance = Math.hypot(q[1] - p[1], q[2] - p[2])
          q[0] = p[0] + (distance > 0 ? distance / 6.48 : j === 6 ? 5 : 1)
        }
      }
      if (pass) {
        poses.splice(
          0,
          poses.length,
          [0, 15.6, 0.5, 90, -5],
          [8.4, 15.6, 0.5, 90, -5],
          [10.5, 15.6, 0.5, 251, -7],
          [14, 15.6, 0.5, 270, -5],
        )
      }
      if (life) {
        // Follow a passing rider, then cut to wildlife, the study bench and the path
        // behind the gates. Warm up with the featured actors at their starts.
        poses.splice(
          0,
          poses.length,
          [0, -54.92, -3.54, 92, 3],
          [1.12, -54.92, -3.54, 123, -9],
          [1.92, -54.92, -3.54, 181, -15],
          [2.76, -54.92, -3.54, 231, -10],
          [2.76, -12.7, 0.88, 1, -31],
          [4.15, -12.71, -0.02, -3, -43],
          [5.76, -12.71, -0.02, -80, -18],
          [5.76, -11.62, -1.29, 55, -8],
          [9.83, -9.82, -1.38, 26, -14],
          [9.83, 21.7, 0.05, 89, -2],
          [14.1, 26.65, 0.05, 82, 1],
        )
        document.querySelector('#motion').click()
      }
      const animal =
        life &&
        w.scene
          .getObjectByName('Little 500 practice · Indiana Avenue')
          .children.filter((o) => o.name === 'Grey squirrel')[0]
      const duration = poses.at(-1)[0]
      const next = () => new Promise((r) => requestAnimationFrame(r))
      let t0 = await next(),
        t = t0,
        i = 0,
        failures = 0
      const trace = []
      recorder.start(1000)
      w.clear()
      for (;;) {
        const sec = Math.min(duration, (t - t0) * 0.001)
        while (poses[i + 1][0] < sec) i++
        const p = poses[i],
          q = poses[i + 1],
          f = (sec - p[0]) / (q[0] - p[0])
        let [x, z, heading, pitch] = p
          .slice(1)
          .map((n, j) => n + (q[j + 1] - n) * (j >= 2 ? f * f * (3 - 2 * f) : f))
        if (life && sec > 2.76 && sec <= 5.76 && animal.visible) {
          const dx = animal.position.x - x,
            dz = animal.position.z - z
          heading = (Math.atan2(dx, -dz) * 180) / Math.PI
          pitch = (-Math.atan2(1.36, Math.hypot(dx, dz)) * 180) / Math.PI
        }
        if (!w.inspection(x, z, heading, pitch)) failures++
        if (sec === duration) break
        const s = await next()
        trace.push(+(s - t).toFixed(2))
        t = s
      }
      recorder.stop()
      await done
      await transfer
      const sorted = trace.slice().sort((a, b) => a - b)
      return {
        duration,
        failures,
        backend: w.diagnostics().backend,
        frames: trace.length,
        fps: +(trace.length / duration).toFixed(2),
        p95: sorted[Math.floor(trace.length * 0.95)],
        worst: sorted.at(-1),
        frameIntervalsMs: trace,
      }
    },
    { walking, pass, life },
  )
  await fs.writeFile(output + '.webm', Buffer.concat(data))
  await fs.writeFile(output + '.json', JSON.stringify(stats))
  const { frameIntervalsMs, ...report } = stats
  console.log(report)
  assert.equal(stats.failures, 0)
} finally {
  await b.close()
}

if (life) {
  // The live monitor may resize the canvas during recording. Normalize
  // those frames for players that can't switch dimensions mid-stream.
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-reinit_filter',
    '0',
    '-i',
    output + '.webm',
    '-vf',
    'scale=1152:720:flags=lanczos,fps=30,setsar=1',
    '-c:v',
    'libx264',
    '-crf',
    '21',
    '-threads',
    '4',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    output + '.mp4',
  ])
}
