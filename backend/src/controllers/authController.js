import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import asyncHandler from 'express-async-handler'
import prisma from '../prisma.js'

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  })
}

export const registerUser = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body

  if (!email || !password || !name) {
    res.status(400)
    throw new Error('Please add all fields')
  }

  const userExists = await prisma.user.findUnique({
    where: { email }
  })

  if (userExists) {
    res.status(400)
    throw new Error('User already exists')
  }

  const salt = await bcrypt.genSalt(10)
  const hashedPassword = await bcrypt.hash(password, salt)

  const user = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword
    },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true
    }
  })

  res.status(201).json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      token: generateToken(user.id)
    }
  })
})

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      password: true,
      isActive: true
    }
  })

  if (!user) {
    res.status(401)
    throw new Error('Invalid credentials')
  }

  if (!user.isActive) {
    res.status(401)
    throw new Error('Account is deactivated')
  }

  const isPasswordValid = await bcrypt.compare(password, user.password)

  if (!isPasswordValid) {
    res.status(401)
    throw new Error('Invalid credentials')
  }

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      token: generateToken(user.id)
    }
  })
})

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: req.user
  })
})
