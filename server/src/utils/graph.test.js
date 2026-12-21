const test = require('node:test');
const assert = require('node:assert/strict');
const {
  wouldCreateCycle,
  topologicalSort,
  getEligibleCourses,
  suggestNextSemester,
  getBlockedCourses,
  getCriticalPath,
} = require('./graph');

const courses = [
  { _id: 'pf', code: 'CS101', credits: 3, semester: 1, status: 'completed', prerequisites: [] },
  { _id: 'oop', code: 'CS102', credits: 3, semester: 2, status: 'completed', prerequisites: ['pf'] },
  { _id: 'ds', code: 'CS201', credits: 3, semester: 3, status: 'planned', prerequisites: ['oop'] },
  { _id: 'algo', code: 'CS202', credits: 3, semester: 4, status: 'planned', prerequisites: ['ds'] },
];

test('detects a prerequisite cycle', () => {
  assert.equal(wouldCreateCycle(courses, 'pf', ['algo']), true);
  assert.equal(wouldCreateCycle(courses, 'algo', ['ds']), false);
});

test('topological sort puts prerequisites first', () => {
  assert.deepEqual(
    topologicalSort(courses).map((c) => c.code),
    ['CS101', 'CS102', 'CS201', 'CS202']
  );
});

test('only courses with completed prerequisites are eligible', () => {
  assert.deepEqual(getEligibleCourses(courses).map((c) => c.code), ['CS201']);
});

test('suggestion respects the credit limit', () => {
  const result = suggestNextSemester(courses, 3);
  assert.equal(result.totalCredits, 3);
  assert.equal(result.courses[0].code, 'CS201');
});

test('blocked courses name their missing prerequisites', () => {
  const blocked = getBlockedCourses(courses);
  assert.deepEqual(blocked.map((b) => b.course.code), ['CS202']);
  assert.deepEqual(
    blocked[0].missingPrerequisites.map((c) => c.code),
    ['CS201']
  );
});

test('critical path is the longest remaining prerequisite chain', () => {
  const withBranch = [
    ...courses,
    { _id: 'ai', code: 'CS401', credits: 3, semester: 7, status: 'planned', prerequisites: ['algo'] },
    { _id: 'web', code: 'CS301', credits: 3, semester: 5, status: 'planned', prerequisites: ['oop'] },
  ];
  const path = getCriticalPath(withBranch);
  assert.deepEqual(path.courses.map((c) => c.code), ['CS201', 'CS202', 'CS401']);
  assert.equal(path.length, 3);
  assert.equal(path.totalCredits, 9);
  assert.equal(path.minimumSemesters, 3);
});

test('critical path is empty once every course is completed', () => {
  const done = courses.map((c) => ({ ...c, status: 'completed' }));
  assert.deepEqual(getCriticalPath(done), {
    courses: [],
    length: 0,
    totalCredits: 0,
    minimumSemesters: 0,
  });
  assert.deepEqual(getBlockedCourses(done), []);
});
