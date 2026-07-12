import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in - check your credentials');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-bone p-6">
      <div className="w-full max-w-md">
        <div className="brut-panel bg-white p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 bg-violet border-3 border-ink flex items-center justify-center font-display text-lg mb-4 shadow-brut-sm">
              AF
            </div>
            <h1 className="font-display text-2xl uppercase">AssetFlow</h1>
            <p className="text-ink/50 text-sm mt-1">Enterprise Asset &amp; Resource Management</p>
          </div>

          {error && <div className="brut-badge bg-coral-light text-coral-dark border-ink w-full justify-center mb-4 py-2">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="brut-input"
              />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="brut-input"
              />
            </div>
            <button type="submit" disabled={loading} className="brut-btn-primary w-full !py-3 mt-2">
              {loading ? 'Signing in…' : 'Log in'}
            </button>
          </form>

          <div className="border-t-3 border-ink mt-6 pt-4 text-center">
            <p className="text-sm text-ink/60 mb-3">New here? Signup creates an employee account — admin roles are assigned later.</p>
            <Link to="/signup" className="brut-btn-secondary w-full">Create Account</Link>
          </div>

          <div className="mt-6 text-center text-xs text-ink/40 font-mono">
            demo admin · admin@assetflow.com / Admin@123
          </div>
        </div>
      </div>
    </div>
  );
}
