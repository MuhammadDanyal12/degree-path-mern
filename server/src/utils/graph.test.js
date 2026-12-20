const test = require('node:test');
const assert = require('node:assert/strict');
const {
  wouldCreateCycle,
  topologicalSort,
  getEligibleCourses,
  suggestNextSemester,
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
