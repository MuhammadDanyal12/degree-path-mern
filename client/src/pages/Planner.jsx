import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';

export default function Planner() {
  const [courses, setCourses] = useState([]);
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({ name: '', semester: 6, creditLimit: 18, courses: [] });
  const [error, setError] = useState('');

  async function load() {
    const [courseRes, planRes] = await Promise.all([api.get('/courses'), api.get('/plans')]);
    setCourses(courseRes.data.courses);
    setPlans(planRes.data.plans);
  }

  useEffect(() => { load().catch((err) => setError(errorMessage(err))); }, []);

  const selectedCredits = courses
    .filter((c) => form.courses.includes(c._id))
    .reduce((sum, c) => sum + c.credits, 0);

  function toggle(id) {
    setForm((prev) => ({
      ...prev,
      courses: prev.courses.includes(id)
        ? prev.courses.filter((c) => c !== id)
        : [...prev.courses, id],
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await api.post('/plans', {
        ...form,
        semester: Number(form.semester),
        creditLimit: Number(form.creditLimit),
      });
      setForm({ name: '', semester: 6, creditLimit: 18, courses: [] });
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(plan) {
    if (!window.confirm(`Delete "${plan.name}"?`)) return;
    await api.delete(`/plans/${plan._id}`);
    await load();
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[380px_1fr]">
      <form onSubmit={submit} className="card h-fit space-y-4">
        <h1 className="text-xl font-bold">Create semester plan</h1>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <input className="input" placeholder="Plan name, e.g. Semester 6 Plan" required
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm text-slate-600">Semester
            <input className="input mt-1" type="number" min="1" max="12" required
              value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
          </label>
          <label className="text-sm text-slate-600">Credit limit
            <input className="input mt-1" type="number" min="1" max="30" required
              value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: e.target.value })} />
          </label>
        </div>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Courses</legend>
          {courses.map((course) => (
            <label key={course._id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.courses.includes(course._id)}
                onChange={() => toggle(course._id)} />
              <span><strong>{course.code}</strong> · {course.title} ({course.credits} cr)</span>
            </label>
          ))}
        </fieldset>
        <p className={selectedCredits > Number(form.creditLimit)
          ? 'font-medium text-red-600' : 'text-slate-600'}>
          Selected: {selectedCredits}/{form.creditLimit} credits
          {selectedCredits > Number(form.creditLimit) && ' — over the limit!'}
        </p>
        <button className="btn w-full" type="submit">Save plan</button>
      </form>

      <section className="space-y-4">
        {plans.map((plan) => (
          <article key={plan._id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{plan.name}</h2>
                <p className={plan.overLimit ? 'font-medium text-red-600' : 'text-slate-600'}>
                  Semester {plan.semester} · {plan.totalCredits}/{plan.creditLimit} credits
                  {plan.overLimit && ' — over limit'}
                </p>
              </div>
              <button className="font-medium text-red-600" onClick={() => remove(plan)}>Delete</button>
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {plan.courses.map((course) => (
                <li key={course._id} className="rounded-full bg-indigo-50 px-3 py-1 text-sm">
                  {course.code} · {course.credits} cr
                </li>
              ))}
            </ul>
          </article>
        ))}
        {plans.length === 0 && <p className="card text-slate-500">No plans yet. Create your first semester plan.</p>}
      </section>
    </main>
  );
}
