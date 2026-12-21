import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

function Stat({ label, value }) {
  return (
    <div className="card">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard').then(({ data: result }) => setData(result))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <p className="mx-auto max-w-6xl px-4 py-8 text-red-700">{error}</p>;
  if (!data) return <p className="p-8 text-center text-slate-500">Loading dashboard…</p>;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold">Assalam-o-Alaikum, {user.name.split(' ')[0]}</h1>
        <p className="text-slate-600">{user.degree} · {data.progressPercent}% complete</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-indigo-600" style={{ width: `${data.progressPercent}%` }} />
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Completed credits" value={`${data.completedCredits}/${data.totalCreditsRequired}`} />
        <Stat label="Remaining credits" value={data.remainingCredits} />
        <Stat label="CGPA" value={data.cgpa ?? '—'} />
        <Stat label="Courses completed" value={`${data.completedCourses}/${data.totalCourses}`} />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 text-lg font-semibold">Eligible to take now</h2>
          {data.eligibleCourses.length === 0
            ? <p className="text-slate-500">No planned course has all prerequisites completed yet.</p>
            : <ul className="space-y-2">{data.eligibleCourses.map((c) => (
                <li key={c._id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span><strong>{c.code}</strong> · {c.title}</span><span>{c.credits} cr</span>
                </li>))}</ul>}
        </div>
        <div className="card">
          <h2 className="mb-3 text-lg font-semibold">
            Suggested next semester ({data.suggestedNextSemester.totalCredits}/
            {data.suggestedNextSemester.creditLimit} credits)
          </h2>
          {data.suggestedNextSemester.courses.length === 0
            ? <p className="text-slate-500">Complete more prerequisites to unlock suggestions.</p>
            : <ul className="space-y-2">{data.suggestedNextSemester.courses.map((c) => (
                <li key={c._id} className="flex justify-between rounded-lg bg-indigo-50 px-3 py-2">
                  <span><strong>{c.code}</strong> · {c.title}</span><span>{c.credits} cr</span>
                </li>))}</ul>}
          <Link to="/graph" className="btn mt-4">View prerequisite graph</Link>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-1 text-lg font-semibold">Critical path</h2>
          {data.criticalPath.courses.length === 0
            ? <p className="text-slate-500">Every course is completed — no chain left.</p>
            : <>
                <p className="mb-3 text-sm text-slate-500">
                  Longest remaining prerequisite chain: at least{' '}
                  {data.criticalPath.minimumSemesters}{' '}
                  {data.criticalPath.minimumSemesters === 1 ? 'semester' : 'semesters'}{' '}
                  ({data.criticalPath.totalCredits} credits), because each course
                  must wait for the one before it.
                </p>
                <ol
                  aria-label="Critical path courses in order"
                  className="flex flex-wrap items-center gap-2"
                >
                  {data.criticalPath.courses.map((c, index) => (
                    <li key={c._id} className="flex items-center gap-2">
                      {index > 0 && <span aria-hidden="true" className="text-slate-400">→</span>}
                      <span className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white">
                        {c.code}
                      </span>
                    </li>
                  ))}
                </ol>
              </>}
        </div>
        <div className="card">
          <h2 className="mb-3 text-lg font-semibold">Blocked courses</h2>
          {data.blockedCourses.length === 0
            ? <p className="text-slate-500">Nothing is blocked — every planned course is unlocked.</p>
            : <ul className="space-y-2">{data.blockedCourses.map(({ course, missingPrerequisites }) => (
                <li key={course._id} className="rounded-lg bg-amber-50 px-3 py-2">
                  <strong>{course.code}</strong> · {course.title}
                  <span className="block text-sm text-slate-600">
                    Waiting on: {missingPrerequisites.map((c) => c.code).join(', ')}
                  </span>
                </li>))}</ul>}
        </div>
      </section>
    </main>
  );
}
