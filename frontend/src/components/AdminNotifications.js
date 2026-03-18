import React, { useEffect, useState } from 'react';
import { Bell, Clock, Users, ChevronRight, Send } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch('http://127.0.0.1:5000/api/admin/notifications');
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

    fetchNotifications();
  }, []);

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

  const getAudienceBadge = (audience) => {
    const colors = {
      all: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      students: 'bg-green-500/20 text-green-400 border-green-500/30',
      faculty: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    };
    return colors[audience] || colors.all;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400 animate-pulse font-medium">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Notification History</h1>
          <p className="text-slate-400">View all broadcasted notifications</p>
        </div>
        <Link 
          to="/admin-dashboard"
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Send size={18} />
          Broadcast New
        </Link>
      </div>

      {/* NOTIFICATIONS LIST */}
      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div 
              key={notification.notification_id}
              className="bg-slate-800/40 rounded-2xl border border-slate-700 p-6 hover:border-purple-500/30 transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Bell className="text-purple-500" size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-white">
                      {notification.title}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs capitalize border ${getAudienceBadge(notification.target_audience)}`}>
                      <div className="flex items-center gap-1">
                        <Users size={10} />
                        {notification.target_audience === 'all' ? 'All Users' : notification.target_audience}
                      </div>
                    </span>
                  </div>
                  <p className="text-slate-300 mb-4">{notification.message_body}</p>
                  <div className="flex items-center gap-4 text-slate-500 text-sm">
                    <div className="flex items-center gap-1">
                      <Clock size={14} />
                      <span>{formatDate(notification.created_at)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Send size={14} />
                      <span className="capitalize">{notification.delivery_method}</span>
                    </div>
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
            <h3 className="text-xl font-bold text-white mb-2">No Notifications Sent</h3>
            <p className="text-slate-400 mb-4">You haven't broadcasted any notifications yet.</p>
            <Link 
              to="/admin-dashboard"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Send size={18} />
              Broadcast Your First Notification
            </Link>
          </div>
        )}
      </div>

      {/* QUICK LINKS */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link 
          to="/admin-dashboard" 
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
          to="/admin/students" 
          className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700 hover:border-slate-600 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <ChevronRight className="text-green-500" size={20} />
            </div>
            <span className="text-white font-medium">Manage Students</span>
          </div>
        </Link>

        <Link 
          to="/admin/faculty" 
          className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700 hover:border-slate-600 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <ChevronRight className="text-purple-500" size={20} />
            </div>
            <span className="text-white font-medium">Manage Faculty</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AdminNotifications;
