import express from 'express'
import {
  getJobApplications,
  createJobApplication,
  getDashboardStats
} from '../controllers/jobsController.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

router.use(protect)

router.route('/')
  .get(getJobApplications)
  .post(createJobApplication)

router.route('/stats')
  .get(getDashboardStats)

export default router
