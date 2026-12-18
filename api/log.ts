// Client diagnostics sink. Each report from a player's browser becomes one
// line in Vercel's Runtime Logs (Project → Logs, filter "client-report").
// Reports carry device and renderer details only: no names, tokens or input.
const MAX_BYTES = 12000

export async function POST(request: Request) {
  const text = await request.text()
  if (text.length > MAX_BYTES) return new Response(null, { status: 413 })
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return new Response(null, { status: 400 })
  }
  if (!body || typeof body !== 'object' || typeof (body as { kind?: unknown }).kind !== 'string')
    return new Response(null, { status: 400 })
  const country = request.headers.get('x-vercel-ip-country') ?? undefined
  const region = request.headers.get('x-vercel-ip-country-region') ?? undefined
  const line = JSON.stringify({ ...body, country, region, deployment: process.env.VERCEL_DEPLOYMENT_ID })
  const kind = (body as { kind: string }).kind
  if (/error|lost|memory|crash|interrupted|recover/.test(kind)) console.error('client-report', line)
  else console.log('client-report', line)
  return new Response(null, { status: 204 })
}

declare const process: { env: Record<string, string | undefined> }
