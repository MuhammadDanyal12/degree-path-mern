require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Course = require('./models/Course');
const SemesterPlan = require('./models/SemesterPlan');

const curriculum = [
  ['CS101', 'Programming Fundamentals', 3, 1, 'completed', 3.7, []],
  ['MATH101', 'Calculus and Analytical Geometry', 3, 1, 'completed', 3.3, []],
  ['CS102', 'Object Oriented Programming', 3, 2, 'completed', 3.7, ['CS101']],
  ['MATH201', 'Discrete Structures', 3, 2, 'completed', 3.0, ['MATH101']],
  ['CS201', 'Data Structures and Algorithms', 3, 3, 'completed', 3.3, ['CS102']],
  ['CS202', 'Database Systems', 3, 4, 'completed', 3.7, ['CS201']],
  ['CS301', 'Operating Systems', 3, 5, 'in-progress', null, ['CS201']],
  ['CS302', 'Computer Architecture', 3, 5, 'in-progress', null, ['MATH201']],
  ['MATH301', 'Graph Theory', 3, 5, 'in-progress', null, ['MATH201']],
  ['SE301', 'Object Oriented Analysis and Design', 3, 5, 'in-progress', null, ['CS102']],
  ['CS303', 'Computer Networks', 3, 6, 'planned', null, ['CS301']],
  ['SE302', 'Software Engineering', 3, 6, 'planned', null, ['SE301']],
  ['CS401', 'Cloud Computing', 3, 7, 'planned', null, ['CS301', 'CS303']],
  ['CS402', 'Artificial Intelligence', 3, 7, 'planned', null, ['CS201', 'MATH301']],
];

async function seed() {
  await connectDB();
  const email = 'demo@degreepath.dev';
  const existing = await User.findOne({ email });
  if (existing) {
    await Course.deleteMany({ user: existing._id });
    await SemesterPlan.deleteMany({ user: existing._id });
    await existing.deleteOne();
  }

  const user = await User.create({
    name: 'Demo Student',
    email,
    password: 'demo1234',
    degree: 'BS Computer Science',
    totalCreditsRequired: 130,
  });

  const byCode = {};
  for (const [code, title, credits, semester, status, gradePoints, prereqCodes] of curriculum) {
    byCode[code] = await Course.create({
      user: user._id,
      code,
      title,
      credits,
      semester,
      status,
      gradePoints,
      prerequisites: prereqCodes.map((pre) => byCode[pre]._id),
    });
  }

  await SemesterPlan.create({
    user: user._id,
    name: 'Semester 6 Plan',
    semester: 6,
    creditLimit: 18,
    courses: [byCode.CS303._id, byCode.SE302._id],
  });

  console.log('Seed complete. Login: demo@degreepath.dev / demo1234');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
