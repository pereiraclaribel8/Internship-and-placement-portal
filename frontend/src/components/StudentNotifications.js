import React, { useEffect, useState } from 'react';
import { Bell, Clock, User, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const StudentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const username = user?.username ? encodeURIComponent(user.username) : '';
        const url = username
          ? `http://127.0.0.1:5000/api/notifications/students?username=${username}`
          : 'http://127.0.0.1:5000/api/notifications/students';
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.success) {
          setNotifications(data.notifications);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchNotifications();
    }
  }, [user?.username]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400 animate-pulse font-medium">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Notifications</h1>
        <p className="text-slate-400">Stay updated with announcements and important information</p>
      </div>

      {/* NOTIFICATIONS LIST */}
      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div 
              key={notification.notification_id}
              className="bg-slate-800/40 rounded-2xl border border-slate-700 p-6 hover:border-purple-500/30 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Bell className="text-purple-500" size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors">
                      {notification.title}
                    </h3>
                    <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded-full capitalize">
                      {notification.target_audience === 'all' ? 'All Users' : notification.target_audience}
                    </span>
                  </div>
                  <p className="text-slate-300 mb-4">{notification.message_body}</p>
                  <div className="flex items-center gap-2 text-slate-500 text-sm">
                    <Clock size={14} />
                    <span>{formatDate(notification.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-slate-800/40 rounded-2xl border border-slate-700 p-12 text-center">
            <div className="w-20 h-20 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="text-slate-500" size={40} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Notifications</h3>
            <p className="text-slate-400">You don't have any notifications at the moment.</p>
          </div>
        )}
      </div>

      {/* QUICK LINKS */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link 
          to="/student/dashboard" 
          className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700 hover:border-slate-600 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <ChevronRight className="text-blue-500" size={20} />
            </div>
            <span className="text-white font-medium">Back to Dashboard</span>
          </div>
        </Link>
        
        <Link 
          to="/student/progression" 
          className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700 hover:border-slate-600 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <ChevronRight className="text-green-500" size={20} />
            </div>
            <span className="text-white font-medium">View Progression</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default StudentNotifications;
