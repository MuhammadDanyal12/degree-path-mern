const express = require('express');
const Course = require('../models/Course');
const SemesterPlan = require('../models/SemesterPlan');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

async function validateCourses(userId, courseIds = []) {
  const unique = [...new Set(courseIds.map(String))];
  const count = await Course.countDocuments({ _id: { $in: unique }, user: userId });
  return count === unique.length ? unique : null;
}

function withTotals(plan) {
  const obj = plan.toObject ? plan.toObject() : plan;
  obj.totalCredits = obj.courses.reduce((sum, c) => sum + (c.credits || 0), 0);
  obj.overLimit = obj.totalCredits > obj.creditLimit;
  return obj;
}

router.get('/', async (req, res, next) => {
  try {
    const plans = await SemesterPlan.find({ user: req.user._id })
      .populate('courses', 'code title credits status')
      .sort({ semester: 1, createdAt: 1 });
    res.json({ plans: plans.map(withTotals) });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const courses = await validateCourses(req.user._id, req.body.courses);
    if (!courses) return res.status(400).json({ message: 'Invalid course selection.' });
    const plan = await SemesterPlan.create({ ...req.body, courses, user: req.user._id });
    await plan.populate('courses', 'code title credits status');
    return res.status(201).json({ plan: withTotals(plan) });
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const plan = await SemesterPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) return res.status(404).json({ message: 'Plan not found.' });
    if (req.body.courses) {
      const courses = await validateCourses(req.user._id, req.body.courses);
      if (!courses) return res.status(400).json({ message: 'Invalid course selection.' });
      req.body.courses = courses;
    }
    Object.assign(plan, req.body, { user: req.user._id });
    await plan.save();
    await plan.populate('courses', 'code title credits status');
    return res.json({ plan: withTotals(plan) });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const plan = await SemesterPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!plan) return res.status(404).json({ message: 'Plan not found.' });
    return res.json({ message: 'Plan deleted.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
