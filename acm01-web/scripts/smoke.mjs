/**
 * Minimal API smoke: login → contests → solutions → wiki health (via gateway if up).
 * Usage: npm run smoke
 * Env: ACM_API=http://127.0.0.1:8080  ACM_GATEWAY=http://127.0.0.1:5174
 *      ACM_USER=demo  ACM_PASS=demo123456
 */
const API = process.env.ACM_API || 'http://127.0.0.1:8080'
const GATEWAY = process.env.ACM_GATEWAY || 'http://127.0.0.1:5174'
const USER = process.env.ACM_USER || 'demo'
const PASS = process.env.ACM_PASS || 'demo123456'

async function req(base, path, { method = 'GET', token, body } = {}) {
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (body != null) headers['Content-Type'] = 'application/json'
  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body == null ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = text
  }
  return { status: res.status, json }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

async function step(name, fn) {
  process.stdout.write(`• ${name} ... `)
  await fn()
  console.log('ok')
}

async function main() {
  let token = null

  await step('Java /api/auth/login', async () => {
    const { status, json } = await req(API, '/api/auth/login', {
      method: 'POST',
      body: { username: USER, password: PASS },
    })
    assert(status === 200 && json?.code === 200, `login failed: ${status} ${JSON.stringify(json)}`)
    token = json.data.token
    assert(typeof token === 'string' && token.length > 10, 'missing token')
  })

  await step('GET /api/user/me', async () => {
    const { status, json } = await req(API, '/api/user/me', { token })
    assert(status === 200 && json?.code === 200, `me failed: ${status}`)
    assert(json.data?.username, 'missing username')
  })

  await step('GET /api/contests', async () => {
    const { status, json } = await req(API, '/api/contests?pageNum=1&pageSize=5', { token })
    assert(status === 200 && json?.code === 200, `contests failed: ${status}`)
    assert(Array.isArray(json.data?.list), 'contests list missing')
  })

  await step('GET /api/solutions', async () => {
    const { status, json } = await req(API, '/api/solutions?pageNum=1&pageSize=5', { token })
    assert(status === 200 && json?.code === 200, `solutions failed: ${status}`)
    assert(Array.isArray(json.data?.list), 'solutions list missing')
  })

  await step('GET /api/teams', async () => {
    const { status, json } = await req(API, '/api/teams?pageNum=1&pageSize=5', { token })
    assert(status === 200 && json?.code === 200, `teams failed: ${status}`)
  })

  // Optional: desktop gateway + wiki
  try {
    const probe = await fetch(`${GATEWAY}/`, { signal: AbortSignal.timeout(2000) })
    if (probe.ok) {
      await step('Gateway /wiki-api/health', async () => {
        const { status, json } = await req(GATEWAY, '/wiki-api/health')
        assert(status === 200 && (json?.ok === true || json?.status === 'ok' || json), `wiki health: ${status}`)
      })
    } else {
      console.log('• Gateway skipped (non-200)')
    }
  } catch {
    console.log('• Gateway skipped (not running)')
  }

  console.log(`\nAll checks passed against ${API}`)
}

main().catch((err) => {
  console.error('\nFAIL:', err.message)
  process.exit(1)
})
