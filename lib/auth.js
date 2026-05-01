import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

const SECRET = process.env.JWT_SECRET || 'punchdesk-secret'

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}

export async function hashPassword(plain) {
  return bcrypt.hash(plain, 8)
}

export async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash)
}

export function getTokenFromReq(request) {
  const h = request.headers.get('authorization') || ''
  if (h.startsWith('Bearer ')) return h.slice(7)
  return null
}

export function authUser(request) {
  const token = getTokenFromReq(request)
  if (!token) return null
  return verifyToken(token)
}
