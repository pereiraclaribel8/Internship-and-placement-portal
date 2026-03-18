import React, { useEffect, useState } from "react";
import { Building2, Bell, ChevronRight, Briefcase, GraduationCap, Calendar, CheckCircle, TrendingUp, Award, BookOpen, Target } from "lucide-react";
import axios from "axios";
import { Link } from "react-router-dom";
import ApplyDriveModal from "./ApplyDriveModal";

const StudentDashboard = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const [effectiveStudentType, setEffectiveStudentType] = useState((user?.student_type || "").toLowerCase());
  const isPassout = effectiveStudentType !== "final_year";
  const [studentData, setStudentData] = useState({ first_name: "", last_name: "", programme: "", batch: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [drives, setDrives] = useState([]);
  const [drivesLoading, setDrivesLoading] = useState(true);
  const [internships, setInternships] = useState([]);
  const [internshipsLoading, setInternshipsLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [progression, setProgression] = useState([]);
  const [progressionLoading, setProgressionLoading] = useState(true);
  const [applyModalDrive, setApplyModalDrive] = useState(null);

  useEffect(() => {
    if (user?.id) {
      fetch(`http://localhost:5000/api/student/profile/${user.id}`)
        .then((res) => res.json())
        .then((data) => {
          setStudentData(data);
          if (data?.student_type) {
            const nextType = String(data.student_type).toLowerCase();
            setEffectiveStudentType(nextType);
            const stored = JSON.parse(localStorage.getItem("user") || "{}");
            localStorage.setItem("user", JSON.stringify({ ...stored, student_type: nextType }));
          }
          setIsLoading(false);
        })
        .catch(() => setIsLoading(false));
    }
  }, [user?.id]);

  const fetchDrives = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/student/drives/all?user_id=${user?.id}`);
      setDrives(res.data);
    } catch (err) {
      console.error("Error fetching drives:", err);
    } finally {
      setDrivesLoading(false);
    }
  };
  useEffect(() => {
    if (user?.id && !isPassout) {
      fetchDrives();
    } else {
      setDrives([]);
      setDrivesLoading(false);
    }
  }, [user?.id, isPassout]);

  useEffect(() => {
    const fetchInternships = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/student/internships/${user?.id}`);
        setInternships(res.data);
      } catch (err) {
        console.error("Error fetching internships:", err);
      } finally {
        setInternshipsLoading(false);
      }
    };
    if (user?.id) fetchInternships();
  }, [user?.id]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const username = user?.username ? encodeURIComponent(user.username) : '';
        const url = username
          ? `http://localhost:5000/api/notifications/students?username=${username}`
          : 'http://localhost:5000/api/notifications/students';
        const res = await fetch(url);
        const data = await res.json();
        if (data.success) {
          setNotifications(data.notifications.slice(0, 5));
          setNotificationCount(data.notifications.length);
        }
      } catch (err) {
        console.error("Error fetching notifications:", err);
      }
    };
    fetchNotifications();
  }, [user?.username]);

  useEffect(() => {
    const fetchProgression = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/student/progression/${user?.id}`);
        const data = await res.json();
        if (data.success) {
          setProgression(data.progression || []);
        }
      } catch (err) {
        console.error("Error fetching progression:", err);
      } finally {
        setProgressionLoading(false);
      }
    };
    if (user?.id) fetchProgression();
  }, [user?.id]);

  // Stats calculation
  const activeDrives = drives.length;
  const upcomingDeadlines = drives.filter(d => new Date(d.last_date) > new Date()).length;
  const completedInternships = internships.filter(i => i.status === 'completed').length;
  const verifiedProgression = progression.filter(p => p.verification_status === 'Verified').length;
  const pendingProgression = progression.filter(p => p.verification_status === 'Pending').length;
  const getCategoryDisplayName = (category) => {
    const names = {
      'placement': 'Placement',
      'higher_studies': 'Higher Studies',
      'competitive_exam': 'Competitive Exam',
      'entrepreneurship': 'Entrepreneurship'
    };
    return names[category] || category;
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'placement': <Briefcase className="text-blue-500" size={18} />,
      'higher_studies': <BookOpen className="text-green-500" size={18} />,
      'competitive_exam': <Target className="text-purple-500" size={18} />,
      'entrepreneurship': <TrendingUp className="text-orange-500" size={18} />
    };
    return icons[category] || <Award className="text-yellow-500" size={18} />;
  };

  const getStatusColor = (status) => {
    const colors = {
      'Accepted': 'bg-green-500/20 text-green-400',
      'Joined': 'bg-blue-500/20 text-blue-400',
      'Offered': 'bg-yellow-500/20 text-yellow-400',
      'Confirmed': 'bg-green-500/20 text-green-400',
      'Provisional': 'bg-yellow-500/20 text-yellow-400',
      'Qualified': 'bg-green-500/20 text-green-400',
      'Not Qualified': 'bg-red-500/20 text-red-400',
      'Awaiting Result': 'bg-yellow-500/20 text-yellow-400',
      'Active': 'bg-green-500/20 text-green-400',
      'Incubated': 'bg-blue-500/20 text-blue-400',
      'Registered': 'bg-yellow-500/20 text-yellow-400'
    };
    return colors[status] || 'bg-gray-500/20 text-gray-400';
  };

  const getVerificationStatusColor = (status) => {
    const colors = {
      Verified: 'bg-green-500/20 text-green-400',
      'Not Verified': 'bg-orange-500/20 text-orange-400',
      Pending: 'bg-yellow-500/20 text-yellow-400'
    };
    return colors[status] || 'bg-gray-500/20 text-gray-400';
  };

  const verificationUpdates = [
    ...progression.map((item, idx) => ({
      id: `prog-${item.id}-${idx}`,
      source: 'Progression',
      label: getCategoryDisplayName(item.category),
      verification_status: item.verification_status || 'Pending',
      rejection_reason: item.rejection_reason || ''
    })),
    ...internships.map((item) => ({
      id: `intern-${item.id}`,
      source: 'Internship',
      label: `${item.company_name || 'Internship'}${item.role ? ` (${item.role})` : ''}`,
      verification_status: item.verification_status || 'Pending',
      rejection_reason: item.rejection_reason || ''
    }))
  ];

  return (
    <div className="min-h-screen text-gray-900">
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Welcome Banner */}
          <div className="rounded-3xl p-8 mb-8 border border-yellow-400/40 shadow-2xl bg-gradient-to-r from-yellow-500 to-yellow-400 text-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  Welcome back, {isLoading ? "..." : `${studentData.first_name} ${studentData.last_name}`}! 👋
                </h1>
                <p className="text-slate-800/80">
                  {studentData.programme} • Batch {studentData.batch || "N/A"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-slate-800/80 text-sm">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            {!isPassout && (
              <div className="bg-[#0f172a] p-6 rounded-2xl border border-slate-800 hover:border-yellow-500/50 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-yellow-500/10 rounded-xl">
                    <Building2 className="text-yellow-500" size={24} />
                  </div>
                  <span className="text-green-400 text-sm font-medium flex items-center gap-1">
                    <CheckCircle size={14} /> Active
                  </span>
                </div>
                <h3 className="text-slate-400 text-sm uppercase tracking-wide">Campus Drives</h3>
                <p className="text-3xl font-bold mt-1">{activeDrives}</p>
                <p className="text-slate-500 text-sm mt-2">{upcomingDeadlines} deadlines coming up</p>
              </div>
            )}

            <div className="bg-[#0f172a] p-6 rounded-2xl border border-slate-800 hover:border-blue-500/50 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-500/10 rounded-xl">
                  <Briefcase className="text-blue-500" size={24} />
                </div>
                <span className="text-blue-400 text-sm font-medium">
                  {internshipsLoading ? "..." : internships.length}
                </span>
              </div>
              <h3 className="text-slate-400 text-sm uppercase tracking-wide">Internships</h3>
              <p className="text-3xl font-bold mt-1">{completedInternships}</p>
              <p className="text-slate-500 text-sm mt-2">completed</p>
            </div>

            <div className="bg-[#0f172a] p-6 rounded-2xl border border-slate-800 hover:border-purple-500/50 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-500/10 rounded-xl">
                  <Bell className="text-purple-500" size={24} />
                </div>
                <span className="text-purple-400 text-sm font-medium">{notificationCount}</span>
              </div>
              <h3 className="text-slate-400 text-sm uppercase tracking-wide">Notifications</h3>
              <p className="text-3xl font-bold mt-1">{notificationCount}</p>
              <p className="text-slate-500 text-sm mt-2">total announcements</p>
            </div>

            <div className="bg-[#0f172a] p-6 rounded-2xl border border-slate-800 hover:border-green-500/50 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-500/10 rounded-xl">
                  <Calendar className="text-green-500" size={24} />
                </div>
                <span className="text-green-400 text-sm font-medium">2024</span>
              </div>
              <h3 className="text-slate-400 text-sm uppercase tracking-wide">Academic Year</h3>
              <p className="text-3xl font-bold mt-1">{new Date().getFullYear()}</p>
              <p className="text-slate-500 text-sm mt-2">Stay focused!</p>
            </div>

            <div className="bg-[#0f172a] p-6 rounded-2xl border border-slate-800 hover:border-purple-500/50 transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-500/10 rounded-xl">
                  <TrendingUp className="text-purple-500" size={24} />
                </div>
                <span className="text-green-400 text-sm font-medium">{verifiedProgression}</span>
              </div>
              <h3 className="text-slate-400 text-sm uppercase tracking-wide">Progression</h3>
              <p className="text-3xl font-bold mt-1">{progression.length}</p>
              <p className="text-slate-500 text-sm mt-2">{pendingProgression} pending verification</p>
            </div>
          </div>

          {/* Main Content - Full Width Stacked Layout */}
          <div className="space-y-8">
            
            {/* Campus Drives Section */}
            {!isPassout && <div className="bg-[#0f172a] p-8 rounded-3xl border border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Building2 className="text-yellow-500" size={24} /> Campus Drive Placements
                </h2>
                <Link to="/student/campus-drive" className="text-yellow-500 hover:text-yellow-400 text-sm font-medium flex items-center gap-1">
                  View All <ChevronRight size={16} />
                </Link>
              </div>
              {drivesLoading ? (
                <div className="h-40 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
                  <p className="text-slate-500 italic">Loading drives...</p>
                </div>
              ) : drives.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {drives.slice(0, 6).map((drive) => {
                    const lastDate = drive.last_date ? new Date(`${drive.last_date}T23:59:59`) : null;
                    const isExpired = !!lastDate && !Number.isNaN(lastDate.getTime()) && lastDate < new Date();
                    const isUnavailable = isExpired && !drive.has_applied;
                    return (
                    <div key={drive.drive_id} className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl hover:bg-slate-800/50 transition-all">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="text-white font-bold text-lg">{drive.company_name}</h3>
                          <p className="text-yellow-400 text-sm">{drive.role}</p>
                        </div>
                        {drive.has_applied ? (
                          <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full font-medium">
                            Applied
                          </span>
                        ) : isUnavailable ? (
                          <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs rounded-full font-medium">
                            Unavailable
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full font-medium">
                            Open
                          </span>
                        )}
                      </div>
                      
                      <p className="text-slate-400 text-sm mb-3">
                        <span className="font-medium">Eligibility:</span> {drive.eligibility || "Open to all batches"}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="bg-slate-800/50 p-2 rounded-lg">
                          <p className="text-slate-500 text-xs">Deadline</p>
                          <p className="text-white text-sm font-medium">{drive.last_date || "N/A"}</p>
                        </div>
                        <div className="bg-slate-800/50 p-2 rounded-lg">
                          <p className="text-slate-500 text-xs">Drive Date</p>
                          <p className="text-white text-sm font-medium">{drive.drive_date || "N/A"}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                        <span className="text-slate-500 text-xs">
                          Posted: {drive.posted_on ? new Date(drive.posted_on).toLocaleDateString() : "N/A"}
                        </span>
                        <button
                          type="button"
                          disabled={drive.has_applied || isUnavailable}
                          onClick={() => !(drive.has_applied || isUnavailable) && setApplyModalDrive(drive)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            drive.has_applied || isUnavailable
                              ? "bg-slate-800 text-slate-400 cursor-not-allowed"
                              : "bg-yellow-500 text-slate-900 hover:bg-yellow-400"
                          }`}
                        >
                          {drive.has_applied ? "Already Applied" : isUnavailable ? "Unavailable" : "Apply Now"}
                        </button>
                      </div>
                    </div>
                  )})}
                </div>
              ) : (
                <div className="h-40 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
                  <p className="text-slate-500 italic">No active drives posted yet.</p>
                </div>
              )}
            </div>}

            {/* Internships Section */}
            <div className="bg-[#0f172a] p-8 rounded-3xl border border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Briefcase className="text-blue-500" size={24} /> Your Internships
                </h2>
                <Link to="/student/internship" className="text-blue-500 hover:text-blue-400 text-sm font-medium flex items-center gap-1">
                  View All <ChevronRight size={16} />
                </Link>
              </div>
              {internshipsLoading ? (
                <div className="h-40 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
                  <p className="text-slate-500 italic">Loading internships...</p>
                </div>
              ) : internships.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {internships.slice(0, 6).map((internship) => (
                    <div key={internship.id} className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl hover:bg-slate-800/50 transition-all">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-white font-bold text-lg">{internship.company_name || "Company Name"}</h3>
                          <p className="text-blue-400 text-sm">{internship.role || "Intern Role"}</p>
                        </div>
                        <span className={`text-xs px-3 py-1 rounded-full ${getVerificationStatusColor(internship.verification_status || 'Pending')}`}>
                          {internship.verification_status || 'Pending'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-800 text-sm text-slate-500">
                        <span>Duration: {internship.duration || "N/A"}</span>
                        <span>Stipend: {internship.stipend || "N/A"}</span>
                      </div>
                      {internship.verification_status === 'Not Verified' && internship.rejection_reason && (
                        <p className="text-xs text-orange-400 mt-3 border-t border-slate-800 pt-3">
                          Resubmit reason: {internship.rejection_reason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-40 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
                  <div className="text-center">
                    <p className="text-slate-500 italic mb-3">No internships added yet.</p>
                    <Link to="/student/internship/add" className="text-blue-500 hover:text-blue-400 text-sm font-medium">
                      + Add Internship
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Verification Updates Section */}
            <div className="bg-[#0f172a] p-8 rounded-3xl border border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-emerald-500 font-bold text-xl flex items-center gap-2">
                  <CheckCircle size={20} /> Verification Updates
                </h3>
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full">
                  {verificationUpdates.length} total
                </span>
              </div>

              {progressionLoading || internshipsLoading ? (
                <div className="h-32 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
                  <p className="text-slate-500 text-sm italic">Loading verification updates...</p>
                </div>
              ) : verificationUpdates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {verificationUpdates.slice(0, 6).map((item) => (
                    <div key={item.id} className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl hover:bg-slate-800/50 transition-all">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-white font-medium text-sm line-clamp-1">{item.label}</p>
                        <span className={`text-[11px] px-2 py-1 rounded-full ${getVerificationStatusColor(item.verification_status)}`}>
                          {item.verification_status}
                        </span>
                      </div>
                      <p className="text-slate-500 text-xs mt-2">{item.source}</p>
                      {item.verification_status === 'Not Verified' && item.rejection_reason && (
                        <p className="text-xs text-orange-400 mt-2 line-clamp-2">
                          Reason: {item.rejection_reason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-32 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
                  <p className="text-slate-500 text-sm italic">No verification updates yet.</p>
                </div>
              )}
            </div>

            {/* Notifications Section */}
            <div className="bg-[#0f172a] p-8 rounded-3xl border border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-purple-500 font-bold text-xl flex items-center gap-2">
                  <Bell size={20} /> Recent Notifications
                </h3>
                <span className="text-xs bg-purple-500/20 text-purple-400 px-3 py-1 rounded-full">
                  {notificationCount} total
                </span>
              </div>
              
              {notifications.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {notifications.map((notif) => (
                    <div key={notif.notification_id} className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl hover:bg-slate-800/50 transition-all">
                      <p className="text-white font-medium text-sm line-clamp-1">{notif.title}</p>
                      <p className="text-slate-500 text-xs line-clamp-2 mt-2">{notif.message_body}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-32 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
                  <p className="text-slate-500 text-sm italic">No notifications yet.</p>
                </div>
              )}
              
              <Link 
                to="/student/notifications"
                className="flex items-center justify-center gap-2 mt-4 text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors"
              >
                View All Notifications <ChevronRight size={14} />
              </Link>
            </div>

            {/* Quick Actions & Deadlines Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Quick Actions */}
              <div className="bg-[#0f172a] p-6 rounded-2xl border border-slate-800">
                <h3 className="text-green-500 font-bold text-lg uppercase mb-4 flex items-center gap-2">
                  <GraduationCap size={20} /> Quick Actions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link to="/student/profile" className="flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:bg-slate-800/50 transition-all">
                    <GraduationCap className="text-green-500" size={18} />
                    <span className="text-sm">View Profile</span>
                  </Link>
                  {!isPassout && (
                    <Link to="/student/campus-drive" className="flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:bg-slate-800/50 transition-all">
                      <Building2 className="text-yellow-500" size={18} />
                      <span className="text-sm">Browse Drives</span>
                    </Link>
                  )}
                  <Link to="/student/internship/add" className="flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:bg-slate-800/50 transition-all">
                    <Briefcase className="text-blue-500" size={18} />
                    <span className="text-sm">Add Internship</span>
                  </Link>
                  <Link to="/student/notifications" className="flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl hover:bg-slate-800/50 transition-all">
                    <Bell className="text-purple-500" size={18} />
                    <span className="text-sm">Notifications</span>
                  </Link>
                </div>
              </div>

              {/* Upcoming Deadlines */}
              {!isPassout && <div className="bg-[#0f172a] p-6 rounded-2xl border border-slate-800">
                <h3 className="text-orange-500 font-bold text-lg uppercase mb-4 flex items-center gap-2">
                  <Calendar size={20} /> Upcoming Deadlines
                </h3>
                {drives.length > 0 ? (
                  <div className="space-y-3">
                    {drives.slice(0, 4).map((drive) => (
                      <div key={drive.drive_id} className="flex items-center gap-3 p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
                        <Calendar className="text-orange-500" size={16} />
                        <div className="flex-1">
                          <p className="text-white font-medium text-sm line-clamp-1">{drive.company_name}</p>
                          <p className="text-slate-500 text-xs">{drive.last_date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-32 flex items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl">
                    <p className="text-slate-500 text-sm italic">No upcoming deadlines.</p>
                  </div>
                )}
              </div>}
            </div>
          </div>

        </div>
      </div>

      {!isPassout && (
        <ApplyDriveModal
          open={!!applyModalDrive}
          onClose={() => setApplyModalDrive(null)}
          drive={applyModalDrive}
          onSuccess={() => fetchDrives()}
        />
      )}
    </div>
  );
};

export default StudentDashboard;
