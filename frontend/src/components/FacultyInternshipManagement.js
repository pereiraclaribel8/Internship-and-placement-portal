import React, { useState, useEffect } from 'react';
import { Briefcase, Users, FileText, Eye } from 'lucide-react';

const FacultyInternshipManagement = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInternship, setSelectedInternship] = useState(null);

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/faculty/internships');
      const data = await res.json();
      if (data.success) {
        setInternships(data.internships);
      }
    } catch (err) {
      console.error('Error fetching internships:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewCertificate = (internship) => {
    setSelectedInternship(internship);
  };

  const closeCertificateModal = () => {
    setSelectedInternship(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400 animate-pulse font-medium">Loading Internships...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* HEADER SECTION */}
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white">Student Internships</h1>
          <p className="text-slate-400">View and track student internship records</p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center">
              <Briefcase size={24} className="text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-black text-white">{internships.length}</p>
              <p className="text-xs text-slate-500 uppercase tracking-widest">Total Internships</p>
            </div>
          </div>
        </div>
      </header>

      {/* INTERNSHIPS TABLE */}
      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">Internship Records</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">College ID</th>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Stipend</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {internships.length > 0 ? (
                internships.map((internship) => (
                  <tr key={internship.internship_id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                          <Users size={20} className="text-yellow-500" />
                        </div>
                        <div>
                          <p className="font-semibold text-white">{internship.student_name}</p>
                          <p className="text-xs text-slate-500">{internship.department}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {internship.college_id}
                    </td>
                    <td className="px-6 py-4 font-medium">{internship.company_name}</td>
                    <td className="px-6 py-4 text-sm">{internship.role}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">{internship.duration}</td>
                    <td className="px-6 py-4">
                      <span className="text-green-400 font-medium">
                        ₹{internship.stipend?.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewCertificate(internship)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-sm transition-colors"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-slate-500 italic">
                    No internship records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CERTIFICATE MODAL */}
      {selectedInternship && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-2xl shadow-2xl">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-white">Internship Certificate</h2>
                <p className="text-slate-400 text-sm">{selectedInternship.student_name}</p>
              </div>
              <button
                onClick={closeCertificateModal}
                className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <span className="text-slate-400 text-xl">&times;</span>
              </button>
            </div>
            
            <div className="p-6">
              <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6 mb-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest">Company</p>
                    <p className="text-white font-medium">{selectedInternship.company_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest">Role</p>
                    <p className="text-white font-medium">{selectedInternship.role}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest">Duration</p>
                    <p className="text-white font-medium">{selectedInternship.duration}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest">Stipend</p>
                    <p className="text-green-400 font-medium">₹{selectedInternship.stipend?.toLocaleString()}</p>
                  </div>
                </div>
              </div>
              
              {selectedInternship.certificate ? (
                <a
                  href={`http://localhost:5000${selectedInternship.certificate}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-slate-900 rounded-xl font-bold transition-colors"
                >
                  <FileText size={20} />
                  View Full Certificate
                </a>
              ) : (
                <p className="text-center text-slate-500 italic py-4">No certificate uploaded.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyInternshipManagement;
