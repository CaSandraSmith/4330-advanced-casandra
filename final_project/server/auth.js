import jwt from 'jsonwebtoken'
import { GraphQLError } from 'graphql'

export function signToken(user) {
  return jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  })
}

export function getUserFromToken(authHeader = '') {
  const token = authHeader.replace('Bearer ', '')
  if (!token) return null
  try {
    return jwt.verify(token, process.env.JWT_SECRET) // { userId, iat, exp }
  } catch {
    return null // expired or tampered token: treat as logged out
  }
}

export function requireAuth(context) {
  if (!context.user) {
    throw new GraphQLError('You must be logged in', {
      extensions: { code: 'UNAUTHENTICATED' },
    })
  }
  return context.user
}

export function requireOwner(context, project) {
  const user = requireAuth(context)
  if (project.userId.toString() !== user.userId) {
    throw new GraphQLError('You can only access your own projects', {
      extensions: { code: 'FORBIDDEN' },
    })
  }
  return user
}