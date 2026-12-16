import { createServer } from 'vite'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
})
try {
  const { level, cameras, field } = await server.ssrLoadModule('/src/site.ts')
  const checks = [
    [-38.8, -6.56],
    [-29, -6.15],
    [-17.76, 0.24],
    [-3.6, 0],
    [8, 0],
    [16, 0],
    [28.8, 0],
    [32, -0.9],
  ]
  const returns = JSON.parse(
    execFileSync(
      'python3',
      [
        '-c',
        `
import numpy as np,json,sys
p=np.load('assets/control-points.npy')
g=p[p[:,3]==2]
out=[]
for x,z in json.loads(sys.argv[1]):
 d=np.hypot(g[:,0]-x,g[:,1]-z)
 idx=d.argsort()[:7]
 out.append([float(np.median(g[idx,2])),float(max(d[idx]))])
print(json.dumps(out))
`,
        JSON.stringify(checks),
      ],
      { encoding: 'utf8' },
    ),
  )
  const samples = checks.map(([x, z], i) => {
    const [lidar, radius] = returns[i]
    return { x, z, level: level(x, z), lidar, radius, difference: level(x, z) - lidar }
  })
  const rmse = Math.sqrt(samples.reduce((a, b) => a + b.difference ** 2, 0) / samples.length)
  const max = Math.max(...samples.map((b) => Math.abs(b.difference)))
  console.table(samples)
  console.log({ rmse, max })
  const method =
    'Seven nearest class 2 returns in USGS tile 31101425, likely same underlying flight as grade fit. Not independent survey checks.'
  const frames = cameras.map(([x, z, yaw, pitch], i) => ({
    id: 'G' + (i + 1),
    x,
    z,
    y: level(x, z) + 1.65,
    yaw,
    pitch,
    vfov: 59,
  }))
  const data = { method, rmse, max, samples, frames, fieldCenterXZY: field }
  await fs.writeFile('reports/grade.json', JSON.stringify(data, null, 2))
  assert.ok(Number.isFinite(rmse))
} finally {
  await server.close()
}
