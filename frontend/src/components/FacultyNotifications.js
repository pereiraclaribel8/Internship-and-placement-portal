import React, { useEffect, useState } from 'react';
import { Bell, Clock, User, ChevronRight, Send, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const API_BASE = 'http://127.0.0.1:5000';

const FacultyNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    message_body: '',
    target_audience: 'students'
  });
  
  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/notifications/faculty`);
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
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.message_body.trim()) {
      setMessage({ type: 'error', text: 'Title and message are required' });
      return;
    }

    setSending(true);
    setMessage(null);

    try {
      const response = await fetch(`${API_BASE}/api/faculty/notifications/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setMessage({ type: 'success', text: 'Notification sent successfully!' });
        setFormData({ title: '', message_body: '', target_audience: 'students' });
        setShowCreateForm(false);
        
        // Refresh notifications
        const notifResponse = await fetch(`${API_BASE}/api/notifications/faculty`);
        const notifData = await notifResponse.json();
        if (notifData.success) {
          setNotifications(notifData.notifications);
        }
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to send notification' });
      }
    } catch (error) {
      console.error("Error sending notification:", error);
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSending(false);
    }
  };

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
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Notifications</h1>
          <p className="text-slate-400">Stay updated with announcements and important information</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
        >
          <Send size={18} />
          Send Notification
        </button>
      </div>

      {/* CREATE NOTIFICATION FORM MODAL */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowCreateForm(false)}>
          <div className="bg-slate-800 rounded-2xl border border-slate-700 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white">Send Notification</h3>
                <p className="text-sm text-slate-400">Create a new notification for students</p>
              </div>
              <button 
                onClick={() => setShowCreateForm(false)} 
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {message && (
                <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {message.text}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter notification title"
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Message</label>
                <textarea
                  name="message_body"
                  value={formData.message_body}
                  onChange={handleInputChange}
                  placeholder="Enter notification message"
                  rows={4}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Send To</label>
                <select
                  name="target_audience"
                  value={formData.target_audience}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="students">Students</option>
                  <option value="faculty">Faculty</option>
                  <option value="all">All Users</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {sending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Send
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
          to="/faculty/dashboard" 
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
          to="/faculty/verification" 
          className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700 hover:border-slate-600 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <ChevronRight className="text-green-500" size={20} />
            </div>
            <span className="text-white font-medium">View Verifications</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default FacultyNotifications;
