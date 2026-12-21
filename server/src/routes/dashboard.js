const express = require('express');
const Course = require('../models/Course');
const { protect } = require('../middleware/auth');
const {
  getEligibleCourses,
  suggestNextSemester,
  getBlockedCourses,
  getCriticalPath,
} = require('../utils/graph');

const router = express.Router();
router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const courses = await Course.find({ user: req.user._id }).lean();
    const completed = courses.filter((c) => c.status === 'completed');
    const completedCredits = completed.reduce((sum, c) => sum + c.credits, 0);
    const graded = completed.filter((c) => typeof c.gradePoints === 'number');
    const gradedCredits = graded.reduce((sum, c) => sum + c.credits, 0);
    const cgpa = gradedCredits
      ? graded.reduce((sum, c) => sum + c.gradePoints * c.credits, 0) / gradedCredits
      : null;
    const creditLimit = Number(req.query.creditLimit) || 18;

    res.json({
      totalCourses: courses.length,
      completedCourses: completed.length,
      inProgressCourses: courses.filter((c) => c.status === 'in-progress').length,
      completedCredits,
      totalCreditsRequired: req.user.totalCreditsRequired,
      remainingCredits: Math.max(req.user.totalCreditsRequired - completedCredits, 0),
      progressPercent: Math.min(
        Math.round((completedCredits / req.user.totalCreditsRequired) * 100),
        100
      ),
      cgpa: cgpa === null ? null : Number(cgpa.toFixed(2)),
      eligibleCourses: getEligibleCourses(courses),
      blockedCourses: getBlockedCourses(courses),
      criticalPath: getCriticalPath(courses),
      suggestedNextSemester: suggestNextSemester(courses, creditLimit),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
