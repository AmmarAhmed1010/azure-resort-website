import { authHandler } from '../server/auth.mjs'
export default function handler(req, res) {
  return authHandler(req, res, process.env)
}
