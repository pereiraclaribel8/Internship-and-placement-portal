import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Users, CheckCircle, LineChart, Bell, Send, X, FileText, Building2, Briefcase } from 'lucide-react';

const AdminDashboard = () => {
  const brandLogo = '/college-logo.png';
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [progressions, setProgressions] = useState([]);
  const [internships, setInternships] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  
  // Notification form state
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [targetAudience, setTargetAudience] = useState('all');
  const [sendingNotification, setSendingNotification] = useState(false);
  const [notificationSuccess, setNotificationSuccess] = useState(false);

  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;

  const fetchDashboardData = async () => {
    try {
      const [studentsRes, progressionsRes, internshipsRes] = await Promise.all([
        fetch('http://127.0.0.1:5000/students'),
        fetch('http://127.0.0.1:5000/api/admin/progressions'),
        fetch('http://127.0.0.1:5000/api/faculty/internships')
      ]);
      
      const studentsData = await studentsRes.json();
      const progressionsData = await progressionsRes.json();
      const internshipsData = await internshipsRes.json();
      
      setStudents(studentsData);
      setProgressions(progressionsData.progressions || []);
      setInternships(internshipsData.internships || []);
      setStats({
        total: studentsData.length,
        pending: studentsData.filter(s => s.status?.toLowerCase() === 'pending').length
      });
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login/admin');
      return;
    }
    fetchDashboardData();
  }, [user, navigate]);

  const getCurrentAcademicEndYear = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-11
    return month >= 6 ? year + 1 : year;
  };

  const getDerivedStudentType = (student) => {
    const batchValue = String(student.Batch || student.batch || '').trim();
    if (!batchValue) {
      return (student.student_type || 'passout').toLowerCase();
    }

    const years = (batchValue.match(/\d{4}/g) || []).map((y) => parseInt(y, 10));
    if (years.length === 0) {
      return (student.student_type || 'passout').toLowerCase();
    }

    const batchEndYear = years.length >= 2 ? years[1] : years[0];
    return batchEndYear === getCurrentAcademicEndYear() ? 'final_year' : 'passout';
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    setSendingNotification(true);
    setNotificationSuccess(false);

    try {
      const response = await fetch('http://127.0.0.1:5000/api/admin/notifications/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: notificationTitle,
          message_body: notificationMessage,
          target_audience: targetAudience
        })
      });

      const data = await response.json();
      if (data.success) {
        setNotificationSuccess(true);
        setNotificationTitle('');
        setNotificationMessage('');
        setTargetAudience('all');

        setTimeout(() => {
          setShowNotificationModal(false);
          setNotificationSuccess(false);
        }, 1500);
      }
    } catch (error) {
      console.error("Send notification error:", error);
    } finally {
      setSendingNotification(false);
    }
  };

  if (!user || loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400 animate-pulse font-medium">Loading Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* HEADER SECTION */}
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-slate-400">Manage students and track progression</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowNotificationModal(true)}
            className="flex items-center gap-2 bg-[#1282c7] hover:bg-[#0f73b3] text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Bell size={18} />
            Broadcast Notification
          </button>
          <div className="flex items-center gap-4 bg-slate-800/50 p-2 pr-4 rounded-full border border-slate-700">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center overflow-hidden p-1">
              <img
                src={brandLogo}
                alt="RCMAS Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-slate-200 font-semibold text-sm">@{user.username}</span>
              <span className="text-[#1282c7] text-xs font-medium">Admin Panel</span>
            </div>
          </div>
        </div>
      </header>

      {/* STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 hover:border-[#1282c7]/50 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <Users className="text-[#1282c7]" size={24} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Total Students</p>
          </div>
          <p className="text-4xl font-black text-white group-hover:text-[#1282c7] transition-colors">{stats.total}</p>
        </div>
        
        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 hover:border-[#1282c7]/50 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="text-[#1282c7]" size={24} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Pending Verification</p>
          </div>
          <p className="text-4xl font-black text-[#1282c7]">{stats.pending}</p>
        </div>

        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 hover:border-blue-500/50 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <LineChart className="text-blue-500" size={24} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Progression</p>
          </div>
          <p className="text-4xl font-black text-blue-400">{progressions.length}</p>
        </div>

        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 hover:border-green-500/50 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="text-green-500" size={24} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Internships</p>
          </div>
          <p className="text-4xl font-black text-green-400">{internships.length}</p>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-10">
        <Link 
          to="/admin/students" 
          className="bg-gradient-to-br from-[#1282c7]/20 to-slate-800/40 p-6 rounded-2xl border border-[#1282c7]/30 hover:border-[#1282c7] transition-all group"
        >
          <Users className="text-[#1282c7] mb-4" size={32} />
          <h3 className="text-xl font-bold text-white mb-2">Student Records</h3>
          <p className="text-slate-400 text-sm">View and manage all student records in the system.</p>
        </Link>

        <Link 
          to="/admin/faculty" 
          className="bg-gradient-to-br from-[#1282c7]/20 to-slate-800/40 p-6 rounded-2xl border border-[#1282c7]/30 hover:border-[#1282c7] transition-all group"
        >
          <CheckCircle className="text-[#1282c7] mb-4" size={32} />
          <h3 className="text-xl font-bold text-white mb-2">Faculty Management</h3>
          <p className="text-slate-400 text-sm">Manage faculty accounts and permissions.</p>
        </Link>

        <Link 
          to="/admin/campus-drive" 
          className="bg-gradient-to-br from-blue-500/20 to-slate-800/40 p-6 rounded-2xl border border-blue-500/30 hover:border-blue-500 transition-all group"
        >
          <Building2 className="text-blue-500 mb-4" size={32} />
          <h3 className="text-xl font-bold text-white mb-2">Campus Drives</h3>
          <p className="text-slate-400 text-sm">View all drives and see which students applied with details.</p>
        </Link>

        <Link
          to="/admin/internships"
          className="bg-gradient-to-br from-green-500/20 to-slate-800/40 p-6 rounded-2xl border border-green-500/30 hover:border-green-500 transition-all group"
        >
          <Briefcase className="text-green-500 mb-4" size={32} />
          <h3 className="text-xl font-bold text-white mb-2">Internships</h3>
          <p className="text-slate-400 text-sm">View and manage all student internship records.</p>
        </Link>

        <Link
          to="/admin/notifications"
          className="bg-gradient-to-br from-[#1282c7]/20 to-slate-800/40 p-6 rounded-2xl border border-[#1282c7]/30 hover:border-[#1282c7] transition-all group"
        >
          <Bell className="text-[#1282c7] mb-4" size={32} />
          <h3 className="text-xl font-bold text-white mb-2">Notification History</h3>
          <p className="text-slate-400 text-sm">View all sent notifications and their status.</p>
        </Link>
      </div>

      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 p-6 mb-10 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-white">Need Reports?</h3>
          <p className="text-slate-400 text-sm">Generate Students, Progressions, and Internships reports from the Reports page.</p>
        </div>
        <Link
          to="/admin/reports"
          className="bg-[#1282c7] hover:bg-[#0f73b3] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          Open Reports
        </Link>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">Recent Student Activity</h3>
          <Link to="/admin/students" className="text-[#1282c7] hover:text-[#4ca8e0] text-sm font-semibold flex items-center gap-1 transition-colors">
            View All <span className="text-xs">→</span>
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">College ID</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {students.length > 0 ? (
                students.slice(0, 5).map((student) => (
                  <tr key={student.std_id || student.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {student.college_id}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      {student.First_name || student.first_name} {student.Last_name || student.last_name}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {student.department || student.dept}
                    </td>
                    <td className="px-6 py-4 text-sm capitalize">
                      {getDerivedStudentType(student).replace('_', ' ')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        student.status?.toLowerCase() === 'active' 
                        ? 'bg-[#1282c7]/10 text-[#1282c7] border border-[#1282c7]/20' 
                        : student.status?.toLowerCase() === 'pending'
                        ? 'bg-[#1282c7]/10 text-[#1282c7] border border-[#1282c7]/20'
                        : 'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                      }`}>
                        {student.status || 'Registered'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-500 italic">
                    No student records found in database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* NOTIFICATION MODAL */}
      {showNotificationModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-lg shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#1282c7]/20 rounded-lg flex items-center justify-center">
                  <Send className="text-[#1282c7]" size={20} />
                </div>
                <h2 className="text-xl font-bold text-white">Broadcast Notification</h2>
              </div>
              <button 
                onClick={() => {
                  setShowNotificationModal(false);
                  setNotificationSuccess(false);
                }}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSendNotification} className="p-6">
              {notificationSuccess && (
                <div className="mb-4 p-4 bg-green-500/20 border border-green-500/30 rounded-lg">
                  <p className="text-green-400 text-center font-medium">✓ Notification sent successfully!</p>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
                <input
                  type="text"
                  value={notificationTitle}
                  onChange={(e) => setNotificationTitle(e.target.value)}
                  placeholder="Enter notification title"
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-[#1282c7] transition-colors"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">Message</label>
                <textarea
                  value={notificationMessage}
                  onChange={(e) => setNotificationMessage(e.target.value)}
                  placeholder="Enter your notification message"
                  rows="4"
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-[#1282c7] transition-colors resize-none"
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">Target Audience</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setTargetAudience('all')}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      targetAudience === 'all'
                        ? 'bg-[#1282c7]/20 border-[#1282c7] text-[#4ca8e0]'
                        : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      <Users size={20} className="mb-1" />
                      <span className="text-sm font-medium">All</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetAudience('students')}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      targetAudience === 'students'
                        ? 'bg-[#1282c7]/20 border-[#1282c7] text-[#4ca8e0]'
                        : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      <Users size={20} className="mb-1" />
                      <span className="text-sm font-medium">Students</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetAudience('faculty')}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      targetAudience === 'faculty'
                        ? 'bg-[#1282c7]/20 border-[#1282c7] text-[#4ca8e0]'
                        : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      <Users size={20} className="mb-1" />
                      <span className="text-sm font-medium">Faculty</span>
                    </div>
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotificationModal(false);
                    setNotificationSuccess(false);
                  }}
                  className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingNotification}
                  className="flex-1 px-4 py-3 bg-[#1282c7] hover:bg-[#0f73b3] disabled:bg-[#1282c7]/50 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
                >
                  {sendingNotification ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Broadcast
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
