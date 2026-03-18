import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, FileText, Loader2 } from 'lucide-react';

const API_BASE = 'http://localhost:5000';

const ApplyDriveModal = ({ open, onClose, drive, onSuccess }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const stdId = user?.std_id ?? user?.profile_id;
  const userId = user?.id;

  const [form, setForm] = useState({
    applicant_name: '',
    phone: '',
    email: '',
    grade_10: '',
    grade_12: '',
    cgpa: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({ applicant_name: '', phone: '', email: '', grade_10: '', grade_12: '', cgpa: '' });
    setResumeFile(null);
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setResumeFile(file || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!drive?.drive_id) return;
    setError('');
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('drive_id', drive.drive_id);
      if (stdId) formData.append('std_id', stdId);
      if (userId) formData.append('user_id', userId);
      formData.append('applicant_name', form.applicant_name.trim());
      formData.append('phone', form.phone.trim());
      formData.append('email', form.email.trim());
      if (form.grade_10 !== '') formData.append('grade_10', form.grade_10);
      if (form.grade_12 !== '') formData.append('grade_12', form.grade_12);
      if (form.cgpa !== '') formData.append('cgpa', form.cgpa);
      if (resumeFile) formData.append('resume', resumeFile);

      await axios.post(`${API_BASE}/api/student/drives/apply`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div>
            <h2 className="text-xl font-bold text-white">Apply for Campus Drive</h2>
            {drive && (
              <p className="text-yellow-500 text-sm mt-1">{drive.company_name} – {drive.role}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-slate-400 text-sm mb-1">Full Name *</label>
            <input
              type="text"
              name="applicant_name"
              value={form.applicant_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/50 outline-none"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-1">Phone Number *</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/50 outline-none"
              placeholder="10-digit mobile number"
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-1">Email *</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/50 outline-none"
              placeholder="your.email@example.com"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-sm mb-1">10th Grade Marks (%)</label>
              <input
                type="number"
                name="grade_10"
                value={form.grade_10}
                onChange={handleChange}
                min="0"
                max="100"
                step="0.01"
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/50 outline-none"
                placeholder="e.g. 85"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1">12th Grade Marks (%)</label>
              <input
                type="number"
                name="grade_12"
                value={form.grade_12}
                onChange={handleChange}
                min="0"
                max="100"
                step="0.01"
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/50 outline-none"
                placeholder="e.g. 90"
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-1">Current CGPA</label>
            <input
              type="number"
              name="cgpa"
              value={form.cgpa}
              onChange={handleChange}
              min="0"
              max="10"
              step="0.01"
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/50 outline-none"
              placeholder="e.g. 8.5"
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-1">Upload Resume *</label>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800 border border-slate-700">
              <FileText className="text-slate-500 shrink-0" size={20} />
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                required
                className="flex-1 text-sm text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-yellow-500/20 file:text-yellow-400 file:text-sm file:font-medium"
              />
            </div>
            {resumeFile && (
              <p className="text-slate-500 text-xs mt-1">Selected: {resumeFile.name}</p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-lg bg-yellow-500 text-slate-900 font-bold hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
            >
              {submitting ? <><Loader2 size={18} className="animate-spin" /> Submitting...</> : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyDriveModal;
