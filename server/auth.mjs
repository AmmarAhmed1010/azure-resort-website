import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const account = 'abdullah pro'
const cookie = 'site_session'
const lifetime = 8 * 60 * 60
const attempts = new Map()
const digest = value => createHash('sha256').update(String(value)).digest()
const equal = (a, b) => timingSafeEqual(digest(a), digest(b))
const sign = (value, secret) => createHmac('sha256', secret).update(value).digest('base64url')

export async function authHandler(req, res, env) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  const reply = (status, data) => { res.statusCode = status; res.end(JSON.stringify(data)) }
  const secret = env.SITE_SESSION_SECRET
  const password = env.SITE_PASSWORD
  if (!secret || secret.length < 32 || !password) return reply(503, { error: 'Sign-in is not configured.' })
  const token = (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(cookie + '='))?.slice(cookie.length + 1)
  const [payload, signature] = (token || '').split('.')
  let valid = false
  if (payload && signature && equal(signature, sign(payload, secret))) {
    try { valid = JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now() } catch {}
  }
  if (req.method === 'GET') return reply(200, { signedIn: valid })
  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' })
  if (!req.headers.origin) return reply(403, { error: 'Invalid origin.' })
  try {
    if (new URL(req.headers.origin).host !== req.headers.host) return reply(403, { error: 'Invalid origin.' })
  } catch { return reply(403, { error: 'Invalid origin.' }) }
  let body = req.body
  if (!body || typeof body === 'string') {
    try {
      if (typeof body === 'string') body = JSON.parse(body)
      else {
        let raw = ''
        for await (const chunk of req) {
          raw += chunk.toString()
          if (raw.length > 4096) return reply(413, { error: 'Request too large.' })
        }
        body = JSON.parse(raw)
      }
    } catch { return reply(400, { error: 'Invalid request.' }) }
  }
  const secure = req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket?.encrypted)
  const cookieOptions = '; HttpOnly; SameSite=Strict; Path=/' + (secure ? '; Secure' : '')
  if (body.action === 'logout') {
    res.setHeader('Set-Cookie', cookie + '=; Max-Age=0' + cookieOptions)
    return reply(200, { signedIn: false })
  }
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()
  const now = Date.now()
  let limit = attempts.get(ip)
  if (!limit || limit.until < now) limit = { count: 0, until: now + 60000 }
  if (limit.count >= 10) return reply(429, { error: 'Too many attempts. Try again in a minute.' })
  if (!equal(body.account || '', account) || !equal(body.password || '', password)) {
    limit.count++; attempts.set(ip, limit)
    return reply(401, { error: 'Incorrect account or password.' })
  }
  attempts.delete(ip)
  const value = Buffer.from(JSON.stringify({ exp: now + lifetime * 1000, nonce: randomBytes(16).toString('hex') })).toString('base64url')
  res.setHeader('Set-Cookie', cookie + '=' + value + '.' + sign(value, secret) + '; Max-Age=' + lifetime + cookieOptions)
  return reply(200, { signedIn: true })
}
