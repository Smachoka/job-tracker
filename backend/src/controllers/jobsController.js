import asyncHandler from 'express-async-handler'
import prisma from '../prisma.js'

export const getJobApplications = asyncHandler(async (req, res) => {
  const jobs = await prisma.jobApplication.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' }
  })

  res.json({
    success: true,
    data: jobs
  })
})

export const createJobApplication = asyncHandler(async (req, res) => {
  const {
    company,
    position,
    description,
    status = 'Applied',
    appliedDate,
    interviewDate,
    notes,
    resumeUrl,
    source,
    salary,
    location
  } = req.body

  if (!company || !position) {
    res.status(400)
    throw new Error('Company and position are required')
  }

  const job = await prisma.jobApplication.create({
    data: {
      userId: req.user.id,
      company,
      position,
      description,
      status,
      appliedDate: appliedDate ? new Date(appliedDate) : new Date(),
      interviewDate: interviewDate ? new Date(interviewDate) : null,
      notes,
      resumeUrl,
      source,
      salary,
      location
    }
  })

  res.status(201).json({
    success: true,
    data: job
  })
})

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user.id

  const [
    totalApplications,
    activeApplications,
    offersReceived,
    interviewsScheduled
  ] = await Promise.all([
    prisma.jobApplication.count({ where: { userId } }),
    prisma.jobApplication.count({
      where: {
        userId,
        status: { notIn: ['Rejected', 'Accepted', 'Withdrawn'] }
      }
    }),
    prisma.jobApplication.count({
      where: { userId, status: 'Offer' }
    }),
    prisma.jobApplication.count({
      where: {
        userId,
        status: 'Interviewing',
        interviewDate: { gt: new Date() }
      }
    })
  ])

  res.json({
    success: true,
    data: {
      totalApplications,
      activeApplications,
      offersReceived,
      interviewsScheduled
    }
  })
})
