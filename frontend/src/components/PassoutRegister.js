import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const initialForm = {
  college_id: '',
  First_name: '',
  Last_name: '',
  email: '',
  department: '',
  Batch: '',
  programme: '',
};

const departments = ['Management', 'Commerce', 'Animation', 'Computer', 'English'];

const PassoutRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:5000/students/passout/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          college_id: formData.college_id,
          First_name: formData.First_name,
          Last_name: formData.Last_name,
          email: formData.email,
          department: formData.department,
          Batch: formData.Batch,
          programme: formData.programme,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }

      const emailNotice = data.email_sent
        ? ' We also emailed your username and password to your inbox.'
        : data.email_error
        ? ` We could not send the email (${data.email_error}). Please note down your credentials.`
        : '';

      const passwordInfo = data.temp_password ? ` Password: ${data.temp_password}` : '';
      setSuccessMessage(`Registration successful. Your username is ${data.username}.${passwordInfo}${emailNotice}`);
      setFormData(initialForm);
    } catch (err) {
      setError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center portal-theme-bg p-4">
      <div className="portal-auth-card p-8 rounded-2xl shadow-lg w-full max-w-xl border">
        <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">Passout Student Registration</h2>
        <p className="text-gray-500 text-center mb-6">Create your account to submit progression updates.</p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg mb-5 text-sm text-center">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="bg-green-500/10 border border-green-500/50 text-green-400 p-3 rounded-lg mb-5 text-sm text-center">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="college_id" value={formData.college_id} onChange={handleInputChange} placeholder="College ID" required className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all" />
            <input name="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="Email" required className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all" />
            <input name="First_name" value={formData.First_name} onChange={handleInputChange} placeholder="First Name" required className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all" />
            <input name="Last_name" value={formData.Last_name} onChange={handleInputChange} placeholder="Last Name" required className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all" />
            <select name="department" value={formData.department} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all">
              <option value="">Select Department (Optional)</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
            <input name="Batch" value={formData.Batch} onChange={handleInputChange} placeholder="Batch (Optional, e.g. 2022 or 2022-2025)" className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all" />
            <input name="programme" value={formData.programme} onChange={handleInputChange} placeholder="Programme (Optional)" className="w-full px-4 py-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-300 focus:outline-none focus:border-yellow-500 transition-all md:col-span-2" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-800 text-slate-900 font-bold py-3 rounded-xl transition-all"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/login/student')}
            className="w-full border border-gray-300 text-gray-700 hover:bg-white/60 font-semibold py-3 rounded-xl transition-all"
          >
            Back to Student Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default PassoutRegister;
