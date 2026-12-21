import { loadEnv } from 'vite'
import { authHandler } from './auth.mjs'

export function authPlugin() {
  let env
  const install = server => {
    server.middlewares.use((req, res, next) => {
      if (req.url?.split('?')[0] !== '/api/session') return next()
      authHandler(req, res, env).catch(() => {
        if (!res.headersSent) { res.statusCode = 500; res.end('{"error":"Sign-in unavailable."}') }
      })
    })
  }
  return {
    name: 'site-auth',
    configResolved(config) { env = { ...loadEnv(config.mode, config.root, ''), ...process.env } },
    configureServer: install,
    configurePreviewServer: install,
  }
}
