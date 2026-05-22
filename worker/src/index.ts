import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import * as jwt from '@tsndr/cloudflare-worker-jwt'

type Bindings = {
  DB: D1Database
  STORAGE: R2Bucket
  JWT_SECRET: string
  FRONTEND_URL: string
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', async (c, next) => {
  const corsMiddleware = cors({
    origin: c.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['POST', 'GET', 'OPTIONS', 'DELETE', 'PUT'],
  })
  return corsMiddleware(c, next)
})

// Types
type User = {
  id: string
  name: string
  email: string
  profile_picture: string
}

// Auth Middleware
const authMiddleware = async (c: any, next: any) => {
  const token = getCookie(c, 'auth_token') || c.req.header('Authorization')?.replace('Bearer ', '')
  if (!token) return c.json({ error: 'Unauthorized' }, 401)
  
  try {
    const isValid = await jwt.verify(token, c.env.JWT_SECRET)
    if (!isValid) return c.json({ error: 'Invalid token' }, 401)
    const { payload } = jwt.decode(token)
    c.set('user', payload)
    await next()
  } catch (err) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
}

// Routes
app.get('/', (c) => c.text('Dari AI Worker API'))

// Auth: Redirect to Google
app.get('/auth/google', (c) => {
  const redirectUri = `${new URL(c.req.url).origin}/auth/callback`
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${c.env.GOOGLE_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=email profile`
  return c.redirect(url)
})

// Auth: Callback
app.get('/auth/callback', async (c) => {
  const code = c.req.query('code')
  const redirectUri = `${new URL(c.req.url).origin}/auth/callback`
  
  if (!code) return c.json({ error: 'No code provided' }, 400)

  // Get tokens
  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: c.env.GOOGLE_CLIENT_ID,
      client_secret: c.env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri
    })
  })
  const tokenData: any = await tokenResp.json()
  
  if (tokenData.error) return c.json({ error: tokenData.error }, 400)

  // Get user info
  const userResp = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` }
  })
  const userData: any = await userResp.json()

  // DB logic
  let user: User | null = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(userData.email).first()
  
  if (!user) {
    const id = crypto.randomUUID()
    await c.env.DB.prepare(
      'INSERT INTO users (id, name, email, profile_picture) VALUES (?, ?, ?, ?)'
    ).bind(id, userData.name, userData.email, userData.picture).run()
    user = { id, name: userData.name, email: userData.email, profile_picture: userData.picture }
  }

  // Generate JWT
  const authToken = await jwt.sign(
    { id: user.id, email: user.email, name: user.name, picture: user.profile_picture, exp: Math.floor(Date.now() / 1000) + (24 * (60 * 60)) },
    c.env.JWT_SECRET
  )

  setCookie(c, 'auth_token', authToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'None',
    maxAge: 24 * 60 * 60,
    path: '/'
  })

  // Redirect to frontend
  return c.redirect(`${c.env.FRONTEND_URL}/auth/callback?token=${authToken}`)
})

// Auth: Me
app.get('/auth/me', authMiddleware, (c) => {
  const user = c.get('user')
  return c.json({ user })
})

// Auth: Logout
app.post('/auth/logout', (c) => {
  deleteCookie(c, 'auth_token', { path: '/' })
  return c.json({ success: true })
})

// Agents: List
app.get('/agents', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM agents ORDER BY created_at DESC').all()
  return c.json(results)
})

// Agents: Upload
app.post('/agents/upload', authMiddleware, async (c) => {
  const user = c.get('user')
  const body = await c.req.parseBody()
  
  const name = body['agent_name'] as string
  const description = body['description'] as string
  const image = body['image'] as File
  const file = body['file'] as File

  if (!name || !image || !file) {
    return c.json({ error: 'Missing required fields' }, 400)
  }

  const id = crypto.randomUUID()
  const imageExt = image.name.split('.').pop()
  const fileExt = file.name.split('.').pop()
  
  const imageKey = `agents/${id}/image.${imageExt}`
  const fileKey = `agents/${id}/file.${fileExt}`

  await c.env.STORAGE.put(imageKey, await image.arrayBuffer(), {
    httpMetadata: { contentType: image.type }
  })
  await c.env.STORAGE.put(fileKey, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type }
  })

  // For simplicity, we assume R2 bucket is public and mapped to a domain, or we serve them through the worker
  const imageUrl = `/api/storage/${imageKey}`
  const fileUrl = `/api/storage/${fileKey}`

  await c.env.DB.prepare(
    'INSERT INTO agents (id, user_id, agent_name, description, image_url, file_url) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(id, user.id, name, description, imageUrl, fileUrl).run()

  return c.json({ success: true, id })
})

// Agents: Delete
app.delete('/agents/:id', authMiddleware, async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  
  const agent: any = await c.env.DB.prepare('SELECT * FROM agents WHERE id = ?').bind(id).first()
  if (!agent) return c.json({ error: 'Not found' }, 404)
  if (agent.user_id !== user.id) return c.json({ error: 'Unauthorized' }, 403)

  // Extract keys and delete from R2
  const imageKey = agent.image_url.replace('/api/storage/', '')
  const fileKey = agent.file_url.replace('/api/storage/', '')
  
  await c.env.STORAGE.delete(imageKey)
  await c.env.STORAGE.delete(fileKey)

  await c.env.DB.prepare('DELETE FROM agents WHERE id = ?').bind(id).run()

  return c.json({ success: true })
})

// Storage: Proxy R2 files
app.get('/api/storage/*', async (c) => {
  const url = new URL(c.req.url)
  const key = url.pathname.replace('/api/storage/', '')
  const object = await c.env.STORAGE.get(key)
  
  if (!object) return c.json({ error: 'Not found' }, 404)
  
  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('etag', object.httpEtag)
  
  return new Response(object.body, { headers })
})

export default app
