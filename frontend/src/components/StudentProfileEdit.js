import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, ArrowLeft, User, Mail, Phone, Calendar, GraduationCap } from 'lucide-react';

const StudentProfileEdit = () => {
  const navigate = useNavigate();
  
  // 1. Initialize state matching your PHP variables and database columns
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    dept: '',
    course: '',
    batch_year: '',
    gpa: ''
  });

  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ type: '', msg: '' });

  // 2. Fetch current data (Replacing your PHP Fetch Logic)
  useEffect(() => {
    const fetchCurrentData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        const response = await fetch(`http://localhost:5000/api/student/profile/${user.id}`);
        const data = await response.json();
        
        // Map database keys (DOB, GPA) to state keys
        setFormData({
          ...data,
          dob: data.DOB || '', // Ensure case matches your PHP/DB
          gpa: data.GPA || '',
        });
      } catch (err) {
        setStatus({ type: 'error', msg: 'Could not fetch profile data.' });
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentData();
  }, []);

  // 3. Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 4. Submit Update (Replacing your PHP POST Logic)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'loading', msg: 'Updating profile...' });

    try {
      const response = await fetch('http://localhost:5000/api/student/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus({ type: 'success', msg: 'Profile updated successfully!' });
        setTimeout(() => navigate('/student/profile'), 2000);
      } else {
        setStatus({ type: 'error', msg: 'Update failed. Please try again.' });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'Network error.' });
    }
  };

  if (loading) return <div className="text-white p-10">Loading form...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-[#1c2b40] p-6 rounded-t-xl border-b-4 border-yellow-500 shadow-lg">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <User className="text-yellow-500" /> Edit Profile
        </h2>
        <button 
          onClick={() => navigate('/student/profile')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={18} /> Back to Profile
        </button>
      </div>

      {/* Message Alerts */}
      {status.msg && (
        <div className={`mx-6 p-4 rounded-lg text-sm font-semibold ${
          status.type === 'success' ? 'bg-green-900/30 text-green-400 border border-green-500/50' : 
          status.type === 'error' ? 'bg-red-900/30 text-red-400 border border-red-500/50' : 
          'bg-yellow-900/30 text-yellow-400 border border-yellow-500/50'
        }`}>
          {status.msg}
        </div>
      )}

      {/* Main Form (2-Column Grid) */}
      <form onSubmit={handleSubmit} className="bg-[#273a50] p-8 rounded-b-xl shadow-2xl space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          
          <InputField label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} />
          <InputField label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} />
          
          <InputField label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} />
          <InputField label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} />
          
          <InputField label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleChange} />
          
          <div className="flex flex-col gap-2">
            <label className="text-slate-300 text-sm font-medium ml-1">Gender</label>
            <select 
              name="gender" 
              value={formData.gender} 
              onChange={handleChange}
              className="bg-[#374a60] border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-yellow-500 outline-none"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <InputField label="Department" name="dept" value={formData.dept} onChange={handleChange} />
          <InputField label="Course" name="course" value={formData.course} onChange={handleChange} />
          
          <InputField label="Batch Year" name="batch_year" value={formData.batch_year} onChange={handleChange} />
          <InputField label="GPA" name="gpa" value={formData.gpa} onChange={handleChange} />
          
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 pt-6 border-t border-slate-700">
          <button 
            type="button" 
            onClick={() => navigate('/student/profile')}
            className="px-6 py-3 rounded-lg font-bold bg-slate-600 text-white hover:bg-slate-700 transition-all flex items-center gap-2"
          >
            <X size={18} /> Cancel
          </button>
          <button 
            type="submit" 
            className="px-8 py-3 rounded-lg font-bold bg-yellow-500 text-[#1c2b40] hover:bg-yellow-600 transition-all shadow-lg flex items-center gap-2"
          >
            <Save size={18} /> Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

// Helper Input Component to keep code clean
const InputField = ({ label, name, value, onChange, type = "text" }) => (
  <div className="flex flex-col gap-2">
    <label className="text-slate-300 text-sm font-medium ml-1">{label}</label>
    <input 
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className="bg-[#374a60] border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-yellow-500 outline-none transition-all"
    />
  </div>
);

export default StudentProfileEdit;