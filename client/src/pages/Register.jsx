import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    degree: 'BS Computer Science', totalCreditsRequired: 130,
  });
  const [error, setError] = useState('');
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await register({ ...form, totalCreditsRequired: Number(form.totalCreditsRequired) });
      navigate('/');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-3xl font-bold">Create your account</h1>
      <form onSubmit={submit} className="card space-y-4">
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <input className="input" placeholder="Full name" required
          value={form.name} onChange={(e) => set('name', e.target.value)} />
        <input className="input" type="email" placeholder="Email" required
          value={form.email} onChange={(e) => set('email', e.target.value)} />
        <input className="input" type="password" placeholder="Password (min. 6 characters)" required minLength="6"
          value={form.password} onChange={(e) => set('password', e.target.value)} />
        <input className="input" placeholder="Degree"
          value={form.degree} onChange={(e) => set('degree', e.target.value)} />
        <label className="block text-sm text-slate-600">Total credits required
          <input className="input mt-1" type="number" min="1" required
            value={form.totalCreditsRequired}
            onChange={(e) => set('totalCreditsRequired', e.target.value)} />
        </label>
        <button className="btn w-full" type="submit">Create account</button>
        <p className="text-center text-sm text-slate-600">
          Already have an account? <Link className="font-medium text-indigo-700" to="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}
