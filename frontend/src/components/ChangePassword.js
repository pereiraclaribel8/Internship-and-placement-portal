import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, Loader2 } from 'lucide-react';

const ChangePassword = () => {
  const [passwords, setPasswords] = useState({ new: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  // Retrieve user data from localStorage
  const user = JSON.parse(localStorage.getItem('user'));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 1. Session Check
    if (!user || !user.id) {
      setError("Session expired. Please log in again.");
      setTimeout(() => navigate('/login'), 2000);
      return;
    }

    // 2. Validation
    if (passwords.new.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (passwords.new !== passwords.confirm) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:5000/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          new_password: passwords.new
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // --- CRITICAL FIX START ---
        // Instead of removing the user, we update the local flag to 'false'
        const updatedUser = { ...user, is_first_login: false };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        alert("Security verified! Redirecting to your dashboard...");
        
        // Redirect based on role
        if (updatedUser.role === 'Faculty') {
          navigate('/faculty/dashboard');
        } else {
          navigate('/student/dashboard');
        }
        // --- CRITICAL FIX END ---
      } else {
        setError(data.error || "Failed to update password.");
      }
    } catch (err) {
      setError("Network error. Please check if your Flask server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen portal-theme-bg text-gray-900 p-6">
      <div className="portal-auth-card p-8 rounded-2xl shadow-lg border w-full max-w-md">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-yellow-500/10 rounded-full">
            <ShieldCheck className="text-yellow-500" size={32} />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold mb-2 text-center text-gray-900">Secure Your Account</h2>
        <p className="text-gray-500 mb-8 text-center text-sm">
          Hi <span className="text-yellow-500 font-semibold">{user?.username}</span>, please set a permanent password to access your student portal.
        </p>
        
        {error && (
          <div className="text-red-400 mb-6 bg-red-500/10 p-3 rounded-lg border border-red-500/50 text-sm text-center animate-pulse">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs text-slate-400 mb-2 ml-1 uppercase font-bold tracking-wider">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-500" size={18} />
              <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full pl-10 p-3 rounded-xl bg-slate-900/50 border border-slate-700 focus:border-yellow-500 outline-none transition-all"
                onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                required 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-2 ml-1 uppercase font-bold tracking-wider">Confirm New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-500" size={18} />
              <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full pl-10 p-3 rounded-xl bg-slate-900/50 border border-slate-700 focus:border-yellow-500 outline-none transition-all"
                onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                required 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
              loading ? 'bg-gray-300 cursor-not-allowed text-gray-500' : 'bg-yellow-500 hover:bg-yellow-600 text-slate-900 active:scale-95 shadow-lg shadow-yellow-500/20'
            }`}
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Activate Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
