import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ExternalLink, CheckCircle, Clock, XCircle } from 'lucide-react';

const CampusDrivePage = () => {
  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));
  const std_id = user?.std_id; // Ensure std_id is saved in localStorage during login

  useEffect(() => {
    fetchDrives();
    if (std_id) fetchApplications();
  }, [std_id]);

  const fetchDrives = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/student/drives/all');
      setDrives(res.data);
    } catch (err) { console.error("Error fetching drives", err); }
  };

  const fetchApplications = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/student/applications/${std_id}`);
      setApplications(res.data);
    } catch (err) { console.error("Error fetching applications", err); }
  };

  const handleApply = async (driveId) => {
    try {
      await axios.post('http://localhost:5000/api/student/drives/apply', {
        drive_id: driveId,
        std_id: std_id
      });
      alert("Application submitted successfully!");
      fetchApplications(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.error || "Failed to apply");
    }
  };

  return (
    <div className="p-8 bg-[#020617] min-h-screen text-white ml-64">
      <h1 className="text-2xl font-bold mb-6 text-yellow-500">Campus Drive Management</h1>

      {/* SECTION 1: AVAILABLE DRIVES */}
      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Building2 className="text-slate-400" /> Available Drives
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drives.map((drive) => (
            <div key={drive.drive_id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-white">{drive.company_name}</h3>
                  <p className="text-slate-400 text-sm">{drive.role}</p>
                </div>
                <a href={drive.apply_link} target="_blank" rel="noreferrer" className="text-yellow-500 hover:text-yellow-400">
                  <ExternalLink size={18} />
                </a>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">
                  Last Date: {drive.last_date}
                </span>
                <button 
                  onClick={() => handleApply(drive.drive_id)}
                  className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-yellow-400"
                >
                  Mark as Applied
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: MY APPLICATIONS */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Clock className="text-slate-400" /> My Applications
        </h2>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-800/50 text-slate-400 text-xs uppercase">
              <tr>
                <th className="p-4">Company</th>
                <th className="p-4">Role</th>
                <th className="p-4">Applied Date</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {applications.map((app) => (
                <tr key={app.app_id} className="border-t border-slate-800">
                  <td className="p-4 font-medium">{app.company_name}</td>
                  <td className="p-4 text-slate-400">{app.role}</td>
                  <td className="p-4 text-slate-400">{new Date(app.applied_on).toLocaleDateString()}</td>
                  <td className="p-4">
                    <span className={`flex items-center gap-1 font-bold ${
                      app.status === 'Approved' ? 'text-green-500' : 
                      app.status === 'Rejected' ? 'text-red-500' : 'text-yellow-500'
                    }`}>
                      {app.status === 'Approved' && <CheckCircle size={14} />}
                      {app.status === 'Pending' && <Clock size={14} />}
                      {app.status === 'Rejected' && <XCircle size={14} />}
                      {app.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CampusDrivePage;