import React, { useEffect, useState } from 'react';
import { Building2, Users, ExternalLink, FileText } from 'lucide-react';

const API_BASE = 'http://localhost:5000';

const AdminCampusDrive = () => {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(false);

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/admin/drives`);
      const data = await res.json();
      if (data.success) {
        setDrives(data.drives || []);
      }
    } catch (error) {
      console.error('Error fetching campus drives:', error);
    } finally {
      setLoading(false);
    }
  };

  const openApplications = async (drive) => {
    try {
      setSelectedDrive(drive);
      setLoadingApplications(true);
      const res = await fetch(`${API_BASE}/api/admin/drives/${drive.drive_id}/applications`);
      const data = await res.json();
      if (data.success) {
        setApplications(data.applications || []);
      } else {
        setApplications([]);
      }
    } catch (error) {
      console.error('Error fetching drive applications:', error);
      setApplications([]);
    } finally {
      setLoadingApplications(false);
    }
  };

  const closeApplications = () => {
    setSelectedDrive(null);
    setApplications([]);
    setLoadingApplications(false);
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
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white">Campus Drive</h1>
          <p className="text-slate-400">View all posted drives and student applications</p>
        </div>
      </header>

      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">Available Campus Drives</h3>
          <span className="text-slate-500 text-sm">{drives.length} drive(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Drive Date</th>
                <th className="px-6 py-4">Last Date</th>
                <th className="px-6 py-4">Applicants</th>
                <th className="px-6 py-4">Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {drives.length > 0 ? (
                drives.map((drive) => (
                  <tr key={drive.drive_id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                          <Building2 size={20} className="text-yellow-400" />
                        </div>
                        <span className="font-semibold text-white">{drive.company_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{drive.role}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {drive.drive_date ? new Date(drive.drive_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {drive.last_date ? new Date(drive.last_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => openApplications(drive)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/60 hover:bg-slate-700 rounded-lg text-sm transition-colors"
                      >
                        <Users size={16} />
                        {drive.application_count || 0}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={drive.apply_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex p-2 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors"
                        title="Open Apply Link"
                      >
                        <ExternalLink size={18} />
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-500 italic">
                    No campus drives available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDrive && (
        <div className="mt-8 bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
            <div>
              <h3 className="font-bold text-white text-lg">
                Applicants - {selectedDrive.company_name} ({selectedDrive.role})
              </h3>
              <p className="text-slate-500 text-sm">Drive ID: {selectedDrive.drive_id}</p>
            </div>
            <button
              onClick={closeApplications}
              className="px-3 py-2 text-sm rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors"
            >
              Close
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">College ID</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Academics</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Resume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50 text-slate-300">
                {loadingApplications ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-slate-500">
                      Loading applications...
                    </td>
                  </tr>
                ) : applications.length > 0 ? (
                  applications.map((app) => (
                    <tr key={app.app_id} className="hover:bg-slate-700/30 transition-colors align-top">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{app.student_name}</div>
                        <div className="text-xs text-slate-400">Applied: {new Date(app.applied_on).toLocaleString()}</div>
                      </td>
                      <td className="px-4 py-3 text-sm">{app.college_id || 'N/A'}</td>
                      <td className="px-4 py-3 text-sm">
                        {app.department || 'N/A'}
                        <div className="text-xs text-slate-500">{app.programme || 'N/A'} | {app.batch || 'N/A'}</div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div>{app.email || app.student_email || 'N/A'}</div>
                        <div className="text-xs text-slate-400">{app.phone || app.student_phone || 'N/A'}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-300">
                        <div>10th: {app.grade_10 ?? 'N/A'}</div>
                        <div>12th: {app.grade_12 ?? 'N/A'}</div>
                        <div>CGPA: {app.cgpa ?? 'N/A'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          app.status === 'Approved'
                            ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                            : app.status === 'Rejected'
                            ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                            : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'
                        }`}>
                          {app.status || 'Pending'}
                        </span>
                        {app.rejection_reason && (
                          <div className="text-xs text-red-400 mt-2">Reason: {app.rejection_reason}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {app.resume_url ? (
                          <a
                            href={`${API_BASE}${app.resume_url.startsWith('/') ? '' : '/'}${app.resume_url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 text-sm"
                          >
                            <FileText size={14} />
                            View
                          </a>
                        ) : (
                          <span className="text-xs text-slate-500">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-slate-500 italic">
                      No students have applied for this drive.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCampusDrive;
