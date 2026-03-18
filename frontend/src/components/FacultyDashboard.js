import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Users, CheckCircle, LineChart, Bell, ChevronRight } from 'lucide-react';

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);

  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;

  useEffect(() => {
    if (!user) {
      navigate('/login/faculty');
      return;
    }

    const fetchData = async () => {
      try {
        const response = await fetch('http://127.0.0.1:5000/students');
        const data = await response.json();
        
        setStudents(data);
        setStats({
          total: data.length,
          pending: data.filter(s => s.status?.toLowerCase() === 'pending').length
        });

        // Fetch notifications
        const notifResponse = await fetch('http://127.0.0.1:5000/api/notifications/faculty');
        const notifData = await notifResponse.json();
        if (notifData.success) {
          setNotifications(notifData.notifications.slice(0, 3)); // Show latest 3
          setNotificationCount(notifData.notifications.length);
        }
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, navigate]);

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
          <h1 className="text-3xl font-bold text-white">Faculty Dashboard</h1>
          <p className="text-slate-400">Manage students and track progression</p>
        </div>
        <div className="flex items-center gap-4 bg-slate-800/50 p-2 pr-4 rounded-full border border-slate-700">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-slate-900 font-bold shadow-lg">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <span className="text-slate-200 font-semibold">Welcome, {user.username}</span>
        </div>
      </header>

      {/* STATS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 hover:border-green-500/50 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <Users className="text-green-500" size={24} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Total Students</p>
          </div>
          <p className="text-4xl font-black text-white group-hover:text-green-500 transition-colors">{stats.total}</p>
        </div>
        
        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 hover:border-green-500/50 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="text-green-500" size={24} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Pending Verification</p>
          </div>
          <p className="text-4xl font-black text-green-500">{stats.pending}</p>
        </div>

        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 hover:border-blue-500/50 transition-all group">
          <div className="flex items-center gap-3 mb-2">
            <LineChart className="text-blue-500" size={24} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Progression</p>
          </div>
          <p className="text-4xl font-black text-blue-400">85%</p>
        </div>

        <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 transition-all">
          <div className="flex items-center gap-3 mb-2">
            <Bell className="text-purple-500" size={24} />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Notifications</p>
          </div>
          <p className="text-4xl font-black text-purple-400 flex items-center gap-2">
            <span className="w-3 h-3 bg-purple-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.5)]"></span> 
            {notificationCount}
          </p>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Link 
          to="/faculty/students" 
          className="bg-gradient-to-br from-green-500/20 to-slate-800/40 p-6 rounded-2xl border border-green-500/30 hover:border-green-500 transition-all group"
        >
          <Users className="text-green-500 mb-4" size={32} />
          <h3 className="text-xl font-bold text-white mb-2">Student Records</h3>
          <p className="text-slate-400 text-sm">View and manage records for your assigned students.</p>
        </Link>

        <Link 
          to="/faculty/verification" 
          className="bg-gradient-to-br from-green-500/20 to-slate-800/40 p-6 rounded-2xl border border-green-500/30 hover:border-green-500 transition-all group"
        >
          <CheckCircle className="text-green-500 mb-4" size={32} />
          <h3 className="text-xl font-bold text-white mb-2">Verification Requests</h3>
          <p className="text-slate-400 text-sm">Approve or reject pending student verifications.</p>
        </Link>

        <Link 
          to="/faculty/progression" 
          className="bg-gradient-to-br from-blue-500/20 to-slate-800/40 p-6 rounded-2xl border border-blue-500/30 hover:border-blue-500 transition-all group"
        >
          <LineChart className="text-blue-500 mb-4" size={32} />
          <h3 className="text-xl font-bold text-white mb-2">Placement Tracking</h3>
          <p className="text-slate-400 text-sm">Monitor student placement and career progression.</p>
        </Link>
      </div>

      {/* NOTIFICATIONS & TABLE SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notifications */}
        <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
            <h3 className="font-bold text-white text-lg flex items-center gap-2">
              <Bell className="text-purple-500" size={20} /> Notifications
            </h3>
            <Link to="/faculty/notifications" className="text-purple-500 hover:text-purple-400 text-sm font-semibold flex items-center gap-1 transition-colors">
              View All
            </Link>
          </div>
          
          <div className="p-4">
            {notifications.length > 0 ? (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div key={notif.notification_id} className="bg-slate-900/50 border border-slate-700 p-4 rounded-xl hover:bg-slate-700/30 transition-colors">
                    <p className="text-white font-semibold text-sm mb-1">{notif.title}</p>
                    <p className="text-slate-400 text-xs line-clamp-2">{notif.message_body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Bell className="text-slate-500" size={24} />
                </div>
                <p className="text-slate-500 text-sm">No notifications yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Student Activity */}
        <div className="lg:col-span-2 bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
            <h3 className="font-bold text-white text-lg">Recent Student Activity</h3>
            <Link to="/faculty/students" className="text-green-500 hover:text-green-400 text-sm font-semibold flex items-center gap-1 transition-colors">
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
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                          student.status?.toLowerCase() === 'active' 
                          ? 'bg-green-500/10 text-green-500 border border-green-500/20' 
                          : student.status?.toLowerCase() === 'pending'
                          ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                          : 'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                        }`}>
                          {student.status || 'Registered'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-10 text-center text-slate-500 italic">
                      No student records found in database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
