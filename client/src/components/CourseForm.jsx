import { useEffect, useState } from 'react';

const empty = {
  code: '', title: '', credits: 3, semester: 1,
  status: 'planned', gradePoints: '', prerequisites: [],
};

export default function CourseForm({ courses, editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    if (!editing) return setForm(empty);
    setForm({
      ...editing,
      gradePoints: editing.gradePoints ?? '',
      prerequisites: (editing.prerequisites || []).map((p) => p._id || p),
    });
  }, [editing]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const togglePrereq = (id) =>
    set('prerequisites', form.prerequisites.includes(id)
      ? form.prerequisites.filter((p) => p !== id)
      : [...form.prerequisites, id]);

  function submit(event) {
    event.preventDefault();
    onSubmit({
      ...form,
      credits: Number(form.credits),
      semester: Number(form.semester),
      gradePoints: form.gradePoints === '' ? null : Number(form.gradePoints),
    });
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      <h2 className="text-lg font-semibold">{editing ? 'Edit course' : 'Add course'}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="input" placeholder="Code, e.g. CS201" required
          value={form.code} onChange={(e) => set('code', e.target.value)} />
        <input className="input" placeholder="Course title" required
          value={form.title} onChange={(e) => set('title', e.target.value)} />
        <label className="text-sm text-slate-600">Credit hours
          <input className="input mt-1" type="number" min="1" max="6" required
            value={form.credits} onChange={(e) => set('credits', e.target.value)} />
        </label>
        <label className="text-sm text-slate-600">Semester
          <input className="input mt-1" type="number" min="1" max="12" required
            value={form.semester} onChange={(e) => set('semester', e.target.value)} />
        </label>
        <label className="text-sm text-slate-600">Status
          <select className="input mt-1" value={form.status}
            onChange={(e) => set('status', e.target.value)}>
            <option value="planned">Planned</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
        <label className="text-sm text-slate-600">Grade points (0–4, optional)
          <input className="input mt-1" type="number" min="0" max="4" step="0.1"
            value={form.gradePoints} onChange={(e) => set('gradePoints', e.target.value)} />
        </label>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700">Prerequisites</legend>
        <div className="flex flex-wrap gap-2">
          {courses.filter((c) => c._id !== editing?._id).map((course) => (
            <label key={course._id}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 px-3 py-1 text-sm">
              <input type="checkbox" checked={form.prerequisites.includes(course._id)}
                onChange={() => togglePrereq(course._id)} />
              {course.code}
            </label>
          ))}
          {courses.length === 0 && <p className="text-sm text-slate-500">Add another course first to link prerequisites.</p>}
        </div>
      </fieldset>
      <div className="flex gap-2">
        <button className="btn" type="submit">{editing ? 'Save changes' : 'Add course'}</button>
        {editing && <button className="btn-secondary" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
