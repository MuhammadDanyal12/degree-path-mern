const idOf = (value) => String(value && value._id ? value._id : value);

/**
 * Returns true if assigning `prerequisiteIds` to `courseId` would create
 * a cycle in the prerequisite graph.
 */
function wouldCreateCycle(courses, courseId, prerequisiteIds) {
  const target = idOf(courseId);
  const byId = new Map(courses.map((course) => [idOf(course), course]));
  const visited = new Set();

  function reachesTarget(currentId) {
    if (currentId === target) return true;
    if (visited.has(currentId)) return false;
    visited.add(currentId);
    const course = byId.get(currentId);
    if (!course) return false;
    return (course.prerequisites || []).some((pre) => reachesTarget(idOf(pre)));
  }

  return prerequisiteIds.some((pre) => reachesTarget(idOf(pre)));
}

/** Kahn's algorithm: prerequisites always appear before dependent courses. */
function topologicalSort(courses) {
  const byId = new Map(courses.map((course) => [idOf(course), course]));
  const indegree = new Map(courses.map((course) => [idOf(course), 0]));
  const dependents = new Map(courses.map((course) => [idOf(course), []]));

  for (const course of courses) {
    for (const pre of course.prerequisites || []) {
      const preId = idOf(pre);
      if (!byId.has(preId)) continue;
      indegree.set(idOf(course), indegree.get(idOf(course)) + 1);
      dependents.get(preId).push(idOf(course));
    }
  }

  const queue = courses
    .filter((course) => indegree.get(idOf(course)) === 0)
    .sort((a, b) => a.semester - b.semester || a.code.localeCompare(b.code))
    .map(idOf);
  const sorted = [];

  while (queue.length) {
    const currentId = queue.shift();
    sorted.push(byId.get(currentId));
    for (const dependentId of dependents.get(currentId)) {
      indegree.set(dependentId, indegree.get(dependentId) - 1);
      if (indegree.get(dependentId) === 0) queue.push(dependentId);
    }
    queue.sort((a, b) => {
      const ca = byId.get(a);
      const cb = byId.get(b);
      return ca.semester - cb.semester || ca.code.localeCompare(cb.code);
    });
  }

  return sorted.length === courses.length ? sorted : [];
}

/** Planned courses whose prerequisites are all completed. */
function getEligibleCourses(courses) {
  const completed = new Set(
    courses.filter((c) => c.status === 'completed').map(idOf)
  );
  return courses.filter(
    (course) =>
      course.status === 'planned' &&
      (course.prerequisites || []).every((pre) => completed.has(idOf(pre)))
  );
}

/** Greedily fill a semester from eligible courses, in topological order. */
function suggestNextSemester(courses, creditLimit = 18) {
  const eligibleIds = new Set(getEligibleCourses(courses).map(idOf));
  const ordered = topologicalSort(courses).filter((c) => eligibleIds.has(idOf(c)));
  const suggestion = [];
  let credits = 0;
  for (const course of ordered) {
    if (credits + course.credits > creditLimit) continue;
    suggestion.push(course);
    credits += course.credits;
  }
  return { courses: suggestion, totalCredits: credits, creditLimit };
}

/**
 * Planned courses that cannot be taken yet, each with the prerequisites
 * still missing. Lets the dashboard explain *why* a course is locked
 * instead of silently leaving it out of the eligible list.
 */
function getBlockedCourses(courses) {
  const byId = new Map(courses.map((course) => [idOf(course), course]));
  const completed = new Set(
    courses.filter((c) => c.status === 'completed').map(idOf)
  );
  return courses
    .filter((course) => course.status === 'planned')
    .map((course) => ({
      course,
      missingPrerequisites: (course.prerequisites || [])
        .map((pre) => byId.get(idOf(pre)))
        .filter((pre) => pre && !completed.has(idOf(pre))),
    }))
    .filter((entry) => entry.missingPrerequisites.length > 0)
    .sort(
      (a, b) =>
        a.course.semester - b.course.semester ||
        a.course.code.localeCompare(b.course.code)
    );
}

/**
 * The longest chain of not-yet-completed courses linked by prerequisites.
 * Its length is the minimum number of semesters still needed for that
 * chain, because each course in it must wait for the previous one.
 * Returns an empty path when everything is completed or the graph has
 * a cycle (topological sort fails).
 */
function getCriticalPath(courses) {
  const remaining = courses.filter((c) => c.status !== 'completed');
  const remainingIds = new Set(remaining.map(idOf));
  const ordered = topologicalSort(remaining);
  if (ordered.length === 0) {
    return { courses: [], length: 0, totalCredits: 0, minimumSemesters: 0 };
  }

  // Longest path ending at each course, built in topological order so
  // every prerequisite is resolved before the course that needs it.
  const bestEndingAt = new Map();
  let best = [];
  for (const course of ordered) {
    let chain = [course];
    for (const pre of course.prerequisites || []) {
      const preId = idOf(pre);
      if (!remainingIds.has(preId)) continue;
      const candidate = [...(bestEndingAt.get(preId) || []), course];
      if (candidate.length > chain.length) chain = candidate;
    }
    bestEndingAt.set(idOf(course), chain);
    if (chain.length > best.length) best = chain;
  }

  return {
    courses: best,
    length: best.length,
    totalCredits: best.reduce((sum, c) => sum + (c.credits || 0), 0),
    minimumSemesters: best.length,
  };
}

module.exports = {
  wouldCreateCycle,
  topologicalSort,
  getEligibleCourses,
  suggestNextSemester,
  getBlockedCourses,
  getCriticalPath,
};
