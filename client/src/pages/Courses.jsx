import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api';
import CourseForm from '../components/CourseForm';

const badge = {
  completed: 'bg-emerald-100 text-emerald-800',
  'in-progress': 'bg-amber-100 text-amber-800',
  planned: 'bg-slate-100 text-slate-700',
};

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    const { data } = await api.get('/courses');
    setCourses(data.courses);
  }

  useEffect(() => { load().catch((err) => setError(errorMessage(err))); }, []);

  async function save(payload) {
    setError('');
    try {
      if (editing) await api.put(`/courses/${editing._id}`, payload);
      else await api.post('/courses', payload);
      setEditing(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(course) {
    if (!window.confirm(`Delete ${course.code}?`)) return;
    await api.delete(`/courses/${course._id}`);
    await load();
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[380px_1fr]">
      <div>
        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <CourseForm courses={courses} editing={editing} onSubmit={save}
          onCancel={() => setEditing(null)} />
      </div>
      <section className="card h-fit overflow-x-auto">
        <h1 className="mb-4 text-xl font-bold">My courses ({courses.length})</h1>
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b text-slate-500">
            <th className="py-2">Course</th><th>Sem</th><th>Credits</th>
            <th>Prerequisites</th><th>Status</th><th />
          </tr></thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course._id} className="border-b last:border-0">
                <td className="py-3"><strong>{course.code}</strong><br />
                  <span className="text-slate-500">{course.title}</span></td>
                <td>{course.semester}</td>
                <td>{course.credits}</td>
                <td>{course.prerequisites.map((p) => p.code).join(', ') || '—'}</td>
                <td><span className={`rounded-full px-2 py-1 text-xs font-medium ${badge[course.status]}`}>
                  {course.status}</span></td>
                <td className="whitespace-nowrap text-right">
                  <button className="mr-2 font-medium text-indigo-700"
                    onClick={() => setEditing(course)}>Edit</button>
                  <button className="font-medium text-red-600"
                    onClick={() => remove(course)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {courses.length === 0 && <p className="py-6 text-slate-500">No courses yet. Add your first course.</p>}
      </section>
    </main>
  );
}
