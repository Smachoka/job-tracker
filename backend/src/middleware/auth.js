import jwt from 'jsonwebtoken'
import asyncHandler from 'express-async-handler'
import prisma from '../prisma.js'

export const protect = asyncHandler(async (req, res, next) => {
  let token

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          name: true,
          isActive: true
        }
      })

      if (!user) {
        res.status(401)
        throw new Error('User not found')
      }

      if (!user.isActive) {
        res.status(401)
        throw new Error('User account is deactivated')
      }

      req.user = user
      next()
    } catch (error) {
      console.error('Auth error:', error)
      res.status(401)
      throw new Error('Not authorized, token failed')
    }
  }

  if (!token) {
    res.status(401)
    throw new Error('Not authorized, no token')
  }
})
