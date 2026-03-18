import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { User, Lock, Loader2 } from 'lucide-react';

const Login = () => {
  const { type } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('std_id');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        if (type === 'student' && data.user.role !== 'Student') {
          setError('Use the correct portal login for your account role.');
          return;
        }
        if (type === 'faculty' && data.user.role !== 'Faculty') {
          setError('Use the correct portal login for your account role.');
          return;
        }
        if (type === 'admin' && data.user.role !== 'Admin') {
          setError('Use the correct portal login for your account role.');
          return;
        }

        localStorage.setItem('user', JSON.stringify(data.user));

        if ((data.user.role === 'Student' || data.user.role === 'Faculty') && data.user.is_first_login) {
          navigate('/change-password');
          return;
        }

        const routes = {
          Admin: '/admin-dashboard',
          Student: '/student/dashboard',
          Faculty: '/faculty-dashboard',
        };

        navigate(routes[data.user.role] || '/');
      } else {
        setError(data.error || 'Invalid username or password');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(`Connection error: ${err.message}. Please ensure the backend is running on port 5000.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center portal-theme-bg p-4">
      <div className="portal-auth-card p-8 rounded-2xl shadow-lg w-full max-w-md border">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{type ? 'Welcome Back' : 'Select Login Type'}</h2>
          <p className="text-gray-500 capitalize">{type ? `${type} Login` : 'Choose your portal to continue'}</p>
        </div>

        {!type ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => navigate('/login/student')}
              className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 rounded-xl transition-all"
            >
              Student Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/login/faculty')}
              className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-xl transition-all"
            >
              Faculty Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/login/admin')}
              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl transition-all"
            >
              Admin Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full border border-gray-300 text-gray-700 hover:bg-white/60 font-semibold py-3 rounded-xl transition-all mt-3"
            >
              Go to Home Page
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg mb-6 text-sm text-center animate-pulse">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <label className="block text-gray-500 text-sm mb-1 ml-1">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="text"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all"
                    placeholder="Enter username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <label className="block text-gray-500 text-sm mb-1 ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="password"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all"
                    placeholder="********"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-800 text-slate-900 font-bold py-3 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/10"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Sign In'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full border border-gray-300 text-gray-700 hover:bg-white/60 font-semibold py-3 rounded-xl transition-all"
              >
                Back to Login Options
              </button>
              {type === 'student' && (
                <button
                  type="button"
                  onClick={() => navigate('/register/passout')}
                  className="w-full border border-teal-500 text-teal-700 hover:bg-teal-50 font-semibold py-3 rounded-xl transition-all"
                >
                  Passout Student? Register Here
                </button>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Login;
