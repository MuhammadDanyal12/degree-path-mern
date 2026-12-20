const express = require('express');
const Course = require('../models/Course');
const SemesterPlan = require('../models/SemesterPlan');
const { protect } = require('../middleware/auth');
const { wouldCreateCycle } = require('../utils/graph');

const router = express.Router();
router.use(protect);

async function validatePrerequisites(userId, courseId, prerequisiteIds = []) {
  const unique = [...new Set(prerequisiteIds.map(String))];
  if (courseId && unique.includes(String(courseId))) {
    return 'A course cannot be its own prerequisite.';
  }
  const owned = await Course.find({ user: userId }).lean();
  const ownedIds = new Set(owned.map((c) => String(c._id)));
  if (unique.some((id) => !ownedIds.has(id))) {
    return 'One or more prerequisites do not belong to you.';
  }
  if (courseId && wouldCreateCycle(owned, courseId, unique)) {
    return 'These prerequisites would create a cycle.';
  }
  return null;
}

router.get('/', async (req, res, next) => {
  try {
    const courses = await Course.find({ user: req.user._id })
      .populate('prerequisites', 'code title')
      .sort({ semester: 1, code: 1 });
    res.json({ courses });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const error = await validatePrerequisites(req.user._id, null, req.body.prerequisites);
    if (error) return res.status(400).json({ message: error });
    const course = await Course.create({ ...req.body, user: req.user._id });
    return res.status(201).json({ course });
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const course = await Course.findOne({ _id: req.params.id, user: req.user._id });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    const prerequisites = req.body.prerequisites ?? course.prerequisites;
    const error = await validatePrerequisites(req.user._id, course._id, prerequisites);
    if (error) return res.status(400).json({ message: error });
    Object.assign(course, req.body, { user: req.user._id });
    await course.save();
    return res.json({ course });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const course = await Course.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    await Course.updateMany(
      { user: req.user._id },
      { $pull: { prerequisites: course._id } }
    );
    await SemesterPlan.updateMany(
      { user: req.user._id },
      { $pull: { courses: course._id } }
    );
    return res.json({ message: 'Course deleted.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
