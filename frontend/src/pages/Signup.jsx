import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function set(key) {
    return (e) => setForm({ ...form, [key]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-bone p-6">
      <div className="w-full max-w-md">
        <div className="brut-panel bg-white p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 bg-teal border-3 border-ink flex items-center justify-center font-display text-lg mb-4 shadow-brut-sm">
              AF
            </div>
            <h1 className="font-display text-2xl uppercase">Create Account</h1>
            <p className="text-ink/50 text-sm mt-1 text-center">
              Sign up creates a standard Employee account. Admin roles are assigned later, in the Employee Directory.
            </p>
          </div>

          {error && <div className="brut-badge bg-coral-light text-coral-dark border-ink w-full justify-center mb-4 py-2">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Full name</label>
              <input required value={form.name} onChange={set('name')} placeholder="Priya Shah" className="brut-input" />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Email</label>
              <input type="email" required value={form.email} onChange={set('email')} placeholder="name@company.com" className="brut-input" />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Password</label>
              <input type="password" required minLength={6} value={form.password} onChange={set('password')} placeholder="At least 6 characters" className="brut-input" />
            </div>
            <button type="submit" disabled={loading} className="brut-btn-primary w-full !py-3 mt-2 !bg-teal !text-ink hover:!bg-teal-dark hover:!text-white">
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div className="border-t-3 border-ink mt-6 pt-4 text-center">
            <Link to="/login" className="text-sm font-heading font-bold uppercase underline">Already have an account? Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
