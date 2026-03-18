import React, { useState, useEffect } from 'react';
import { Building2, Plus, Trash2, Users, ExternalLink, X } from 'lucide-react';

const API_BASE = 'http://localhost:5000';

const FacultyCampusDrive = () => {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [applications, setApplications] = useState([]);
  const [reasonByAppId, setReasonByAppId] = useState({});
  const [updatingAppId, setUpdatingAppId] = useState(null);
  const [formData, setFormData] = useState({
    company_name: '',
    role: '',
    eligibility: '',
    apply_link: '',
    last_date: '',
    drive_date: ''
  });

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/faculty/drives`);
      const data = await res.json();
      if (data.success) {
        setDrives(data.drives);
      }
    } catch (err) {
      console.error('Error fetching drives:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/api/faculty/drives`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        alert('Campus drive added successfully!');
        setShowModal(false);
        setFormData({
          company_name: '',
          role: '',
          eligibility: '',
          apply_link: '',
          last_date: '',
          drive_date: ''
        });
        fetchDrives();
      } else {
        alert(data.error || 'Failed to add drive');
      }
    } catch (err) {
      console.error('Error adding drive:', err);
      alert('Failed to add drive');
    }
  };

  const handleDelete = async (driveId) => {
    if (!window.confirm('Are you sure you want to delete this drive? All applications will also be deleted.')) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/faculty/drives/${driveId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        alert('Drive deleted successfully!');
        fetchDrives();
      } else {
        alert(data.error || 'Failed to delete drive');
      }
    } catch (err) {
      console.error('Error deleting drive:', err);
      alert('Failed to delete drive');
    }
  };

  const handleViewApplications = async (drive) => {
    setSelectedDrive(drive);
    try {
      const res = await fetch(`${API_BASE}/api/faculty/drives/${drive.drive_id}/applications`);
      const data = await res.json();
      if (data.success) {
        setApplications(data.applications);
        const nextReasons = {};
        (data.applications || []).forEach((app) => {
          nextReasons[app.app_id] = app.rejection_reason || '';
        });
        setReasonByAppId(nextReasons);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
    }
  };

  const closeApplicationsModal = () => {
    setSelectedDrive(null);
    setApplications([]);
    setReasonByAppId({});
    setUpdatingAppId(null);
  };

  const handleReasonChange = (appId, value) => {
    setReasonByAppId((prev) => ({ ...prev, [appId]: value }));
  };

  const handleApplicationStatusUpdate = async (app, newStatus) => {
    const reason = (reasonByAppId[app.app_id] || '').trim();
    if (newStatus === 'Rejected' && !reason) {
      alert('Please enter a reason before rejecting this application.');
      return;
    }

    try {
      setUpdatingAppId(app.app_id);
      const res = await fetch(`${API_BASE}/api/faculty/drives/applications/${app.app_id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          rejection_reason: newStatus === 'Rejected' ? reason : ''
        })
      });
      const data = await res.json();
      if (!data.success) {
        alert(data.error || 'Failed to update application status');
        return;
      }

      setApplications((prev) =>
        prev.map((row) =>
          row.app_id === app.app_id
            ? { ...row, status: newStatus, rejection_reason: newStatus === 'Rejected' ? reason : null }
            : row
        )
      );

      if (newStatus !== 'Rejected') {
        setReasonByAppId((prev) => ({ ...prev, [app.app_id]: '' }));
      }
    } catch (err) {
      console.error('Error updating application status:', err);
      alert('Failed to update application status');
    } finally {
      setUpdatingAppId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400 animate-pulse font-medium">Loading Campus Drives...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* HEADER SECTION */}
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white">Campus Drive Management</h1>
          <p className="text-slate-400">Add and manage company placement drives</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-green-500 text-slate-900 px-5 py-3 rounded-xl font-bold hover:bg-green-400 transition-all shadow-lg shadow-green-500/20"
        >
          <Plus size={20} />
          Add New Drive
        </button>
      </header>

      {/* DRIVES TABLE */}
      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">Posted Campus Drives</h3>
          <span className="text-slate-500 text-sm">{drives.length} drive(s)</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Last Date</th>
                <th className="px-6 py-4">Drive Date</th>
                <th className="px-6 py-4">Applications</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {drives.length > 0 ? (
                drives.map((drive) => (
                  <tr key={drive.drive_id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                          <Building2 size={20} className="text-green-500" />
                        </div>
                        <span className="font-semibold text-white">{drive.company_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{drive.role}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {drive.last_date ? new Date(drive.last_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {drive.drive_date ? new Date(drive.drive_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewApplications(drive)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-sm transition-colors"
                      >
                        <Users size={16} />
                        {drive.application_count || 0}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <a
                          href={drive.apply_link}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors"
                          title="View Apply Link"
                        >
                          <ExternalLink size={18} />
                        </a>
                        <button
                          onClick={() => handleDelete(drive.drive_id)}
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-red-500 hover:text-red-400 transition-colors"
                          title="Delete Drive"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-500 italic">
                    No campus drives posted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD DRIVE MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Add New Campus Drive</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Company Name *</label>
                <input
                  type="text"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-green-500 transition-colors"
                  placeholder="e.g., Google, Amazon, TCS"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Role/Position *</label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-green-500 transition-colors"
                  placeholder="e.g., Software Engineer, Data Analyst"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Eligibility Criteria</label>
                <textarea
                  name="eligibility"
                  value={formData.eligibility}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-green-500 transition-colors resize-none"
                  placeholder="e.g., CGPA >= 7.0, B.Tech CSE/IT"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Apply Link *</label>
                <input
                  type="url"
                  name="apply_link"
                  value={formData.apply_link}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-green-500 transition-colors"
                  placeholder="https://careers.company.com/..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Last Date to Apply</label>
                  <input
                    type="date"
                    name="last_date"
                    value={formData.last_date}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-green-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Drive Date</label>
                  <input
                    type="date"
                    name="drive_date"
                    value={formData.drive_date}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-green-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-green-500 hover:bg-green-400 text-slate-900 rounded-xl font-bold transition-colors"
                >
                  Add Drive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* APPLICATIONS MODAL */}
      {selectedDrive && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-2xl shadow-2xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-white">{selectedDrive.company_name}</h2>
                <p className="text-slate-400 text-sm">{selectedDrive.role} - Applications</p>
              </div>
              <button
                onClick={closeApplicationsModal}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>
            
            <div className="overflow-y-auto flex-1 p-6">
              {applications.length > 0 ? (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div key={app.app_id} className="bg-slate-900/50 border border-slate-700 p-4 rounded-xl">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-white">{app.student_name}</p>
                          <p className="text-sm text-slate-400">College ID: {app.college_id}</p>
                          <p className="text-sm text-slate-400">Department: {app.department}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          app.status === 'Approved' ? 'bg-green-500/10 text-green-500' : 
                          app.status === 'Rejected' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-slate-300">
                        <p><span className="text-slate-500">Applicant:</span> {app.applicant_name || app.student_name || 'N/A'}</p>
                        <p><span className="text-slate-500">Phone:</span> {app.phone || 'N/A'}</p>
                        <p><span className="text-slate-500">Email:</span> {app.email || 'N/A'}</p>
                        <p><span className="text-slate-500">10th:</span> {app.grade_10 ?? 'N/A'}</p>
                        <p><span className="text-slate-500">12th:</span> {app.grade_12 ?? 'N/A'}</p>
                        <p><span className="text-slate-500">CGPA:</span> {app.cgpa ?? 'N/A'}</p>
                      </div>
                      {app.resume_url && (
                        <a
                          href={`${API_BASE}${app.resume_url.startsWith('/') ? '' : '/'}${app.resume_url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex mt-3 text-sm text-blue-400 hover:text-blue-300"
                        >
                          View Resume
                        </a>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={updatingAppId === app.app_id}
                          onClick={() => handleApplicationStatusUpdate(app, 'Approved')}
                          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500/20 disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={updatingAppId === app.app_id}
                          onClick={() => handleApplicationStatusUpdate(app, 'Pending')}
                          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/20 disabled:opacity-50"
                        >
                          Mark Pending
                        </button>
                        <button
                          type="button"
                          disabled={updatingAppId === app.app_id}
                          onClick={() => handleApplicationStatusUpdate(app, 'Rejected')}
                          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                      <div className="mt-3">
                        <label className="block text-xs text-slate-500 mb-1">Reason for rejection (required only for Reject)</label>
                        <textarea
                          value={reasonByAppId[app.app_id] || ''}
                          onChange={(e) => handleReasonChange(app.app_id, e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-red-400 resize-none"
                          placeholder="e.g. CGPA does not meet the drive criteria."
                        />
                        {app.status === 'Rejected' && app.rejection_reason && (
                          <p className="text-xs text-red-400 mt-2">Saved reason: {app.rejection_reason}</p>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-2">
                        Applied on: {new Date(app.applied_on).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-slate-500 italic py-8">No applications yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyCampusDrive;
