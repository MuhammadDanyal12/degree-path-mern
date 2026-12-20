const mongoose = require('mongoose');

const semesterPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    creditLimit: { type: Number, default: 18, min: 1, max: 30 },
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('SemesterPlan', semesterPlanSchema);
