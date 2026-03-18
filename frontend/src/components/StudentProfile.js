import React, { useState, useEffect } from 'react';
import { Save, User, Edit, X } from 'lucide-react';

const StudentProfile = () => {
  const [student, setStudent] = useState({
    std_id: '',
    college_id: '',
    First_name: '',
    Last_name: '',
    email: '',
    Phno: '',
    programme: '',
    department: '',
    Batch: '',
    Graduation_year: '',
    cgpa: ''
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Load student data from backend
  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (!userData || !userData.username) {
          setMessage({ type: 'error', text: 'User not logged in' });
          setLoading(false);
          return;
        }

        const response = await fetch(`http://127.0.0.1:5000/students`);
        const students = await response.json();
        
        // Find the student by username
        const currentStudent = students.find(s => s.username === userData.username);
        
        if (currentStudent) {
          setStudent({
            std_id: currentStudent.std_id || '',
            college_id: currentStudent.college_id || '',
            First_name: currentStudent.First_name || '',
            Last_name: currentStudent.Last_name || '',
            email: currentStudent.email || '',
            Phno: currentStudent.Phno || '',
            programme: currentStudent.programme || '',
            department: currentStudent.department || '',
            Batch: currentStudent.Batch || '',
            Graduation_year: currentStudent.Graduation_year || '',
            cgpa: currentStudent.cgpa || ''
          });
        } else {
          setMessage({ type: 'error', text: 'Student profile not found' });
        }
      } catch (error) {
        console.error('Error fetching student data:', error);
        setMessage({ type: 'error', text: 'Failed to load profile data' });
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStudent(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`http://127.0.0.1:5000/students/${student.std_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(student),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setIsEditing(false);
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.error || 'Failed to update profile' });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: 'Server error. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400 animate-pulse font-medium">Loading Profile...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-3 animate-in fade-in duration-500">
      <form onSubmit={handleSubmit} className="bg-[#1b2430] p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4 border-b border-slate-700 pb-3">
          <h1 className="text-2xl font-bold text-yellow-500 flex items-center gap-2">
            <User size={18} className="text-yellow-500" /> My Profile
          </h1>

          <div className="flex items-center gap-2">
            {message.text && (
              <div className={`px-3 py-1.5 rounded-lg text-xs ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/50' : 'bg-red-500/10 text-red-400 border border-red-500/50'}`}>
                {message.text}
              </div>
            )}

            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-2.5 px-4 rounded-xl transition-all shadow-lg text-sm"
              >
                <Edit size={16} /> Edit
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setMessage({ type: '', text: '' });
                  }}
                  className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-bold py-2.5 px-4 rounded-xl transition-all text-sm"
                >
                  <X size={16} /> Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-800 text-slate-900 font-bold py-2.5 px-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-yellow-500/20 text-sm"
                >
                  {saving ? 'Saving...' : <><Save size={16} /> Save</>}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <DisplayField label="College ID" value={student.college_id} />
          <InputField 
            label="First Name" 
            name="First_name" 
            value={student.First_name} 
            onChange={handleChange} 
            disabled={!isEditing}
            required
          />
          <InputField 
            label="Last Name" 
            name="Last_name" 
            value={student.Last_name} 
            onChange={handleChange} 
            disabled={!isEditing}
            required
          />
          <InputField 
            label="Email Address" 
            name="email" 
            type="email" 
            value={student.email} 
            onChange={handleChange} 
            disabled={!isEditing}
            required
          />
          <InputField 
            label="Phone Number" 
            name="Phno" 
            value={student.Phno} 
            onChange={handleChange} 
            disabled={!isEditing}
            placeholder="Enter your contact number"
          />
          <InputField 
            label="Programme" 
            name="programme" 
            value={student.programme} 
            onChange={handleChange} 
            disabled={!isEditing}
            placeholder="e.g., B.Tech, M.Tech"
          />
          <InputField 
            label="Department" 
            name="department" 
            value={student.department} 
            onChange={handleChange} 
            disabled={!isEditing}
            placeholder="e.g., Computer Science"
          />
          <InputField 
            label="Batch Year" 
            name="Batch" 
            value={student.Batch} 
            onChange={handleChange} 
            disabled={!isEditing}
            placeholder="e.g., 2023-2024"
          />
          <InputField 
            label="Graduation Year" 
            name="Graduation_year" 
            value={student.Graduation_year} 
            onChange={handleChange} 
            disabled={!isEditing}
            placeholder="e.g., 2027"
          />
          <InputField 
            label="CGPA" 
            name="cgpa" 
            type="number" 
            step="0.01"
            value={student.cgpa} 
            onChange={handleChange} 
            disabled={!isEditing}
            placeholder="e.g., 8.5"
          />
        </div>
      </form>
    </div>
  );
};

// Display-only field component
const DisplayField = ({ label, value }) => (
  <div className="flex flex-col">
    <label className="text-slate-400 text-[11px] uppercase font-bold mb-1 ml-1">{label}</label>
    <div className="bg-slate-900/30 border border-slate-700/50 p-2.5 rounded-xl text-slate-300 text-sm">
      {value || 'N/A'}
    </div>
  </div>
);

// Input field component
const InputField = ({ label, name, value, onChange, type = "text", placeholder, disabled, required, step }) => (
  <div className="flex flex-col">
    <label className="text-slate-400 text-[11px] uppercase font-bold mb-1 ml-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input 
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      step={step}
      className={`border p-2.5 rounded-xl text-white text-sm outline-none transition-all ${
        disabled 
          ? 'bg-slate-900/30 border-slate-700/50 cursor-not-allowed' 
          : 'bg-slate-900/50 border-slate-700 focus:border-yellow-500'
      }`}
    />
  </div>
);

export default StudentProfile;
