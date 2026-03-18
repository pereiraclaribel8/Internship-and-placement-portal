import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutDashboard, User, LineChart, Briefcase, Building2, Bell, LogOut, UserCircle, Camera 
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const StudentSidebar = () => {
  // Retrieve user from local storage
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  
  // State for profile photo
  const [profilePhoto, setProfilePhoto] = useState(
    localStorage.getItem(`profilePhoto_${user?.username}`) || null
  );
  const [isFinalYearStudent, setIsFinalYearStudent] = useState(
    (user?.student_type || '').toLowerCase() === 'final_year'
  );

  // Menu configuration
  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/student/dashboard' },
    { name: 'Profile', icon: <User size={20} />, path: '/student/profile' },
    { name: 'Progression', icon: <LineChart size={20} />, path: '/student/progression' },
    { name: 'Internship', icon: <Briefcase size={20} />, path: '/student/internship' },
    { name: 'Notification', icon: <Bell size={20} />, path: '/student/notifications' },
  ];
  const visibleMenuItems = isFinalYearStudent
    ? [...menuItems.slice(0, 4), { name: 'Campus Drive', icon: <Building2 size={20} />, path: '/student/campus-drive' }, ...menuItems.slice(4)]
    : menuItems;

  useEffect(() => {
    if (!user?.id) return;
    fetch(`http://localhost:5000/api/student/profile/${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        const nextIsFinalYear = String(data?.student_type || '').toLowerCase() === 'final_year';
        setIsFinalYearStudent(nextIsFinalYear);
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        localStorage.setItem("user", JSON.stringify({ ...stored, student_type: data?.student_type || stored.student_type }));
      })
      .catch(() => {
        // keep fallback from localStorage
      });
  }, [user?.id]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const photoData = reader.result;
        setProfilePhoto(photoData);
        localStorage.setItem(`profilePhoto_${user?.username}`, photoData);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-64 h-screen portal-glass-sidebar flex flex-col fixed left-0 top-0 z-50">
      
      {/* Profile Header Section */}
      <div className="p-8 border-b border-gray-200 flex flex-col items-center">
        <div className="relative group">
          <div className="w-16 h-16 rounded-full bg-yellow-500/10 border-2 border-yellow-500 flex items-center justify-center mb-3 overflow-hidden">
            {profilePhoto ? (
              <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <UserCircle size={40} className="text-yellow-500" />
            )}
          </div>
          {/* Camera Icon Overlay */}
          <button
            onClick={handlePhotoClick}
            className="absolute bottom-2 right-0 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-yellow-400 transition-colors shadow-lg"
            title="Change profile photo"
          >
            <Camera size={14} className="text-slate-900" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
        </div>
        <div className="text-center">
          <p className="text-gray-800 font-bold text-sm italic">
            @{user?.username || 'user'}
          </p>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">
            Student Panel
          </p>
        </div>
      </div>

      {/* Navigation Links Section */}
      <nav className="flex-1 p-4 space-y-2 mt-4 overflow-y-auto">
        {visibleMenuItems.map((item) => {
          // Check if the current route matches the menu item path
          const isActive = location.pathname === item.path;
          
          return (
            <div
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                isActive 
                  ? 'bg-yellow-500 text-slate-900 font-bold shadow-lg shadow-yellow-500/20' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {item.icon}
              <span className="text-sm">{item.name}</span>
            </div>
          );
        })}
      </nav>

      {/* Logout Action Section */}
      <div className="p-4 border-t border-gray-200">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 border border-red-500/30 text-red-500 rounded-xl hover:bg-red-500/10 transition-colors font-bold text-sm"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );
};

export default StudentSidebar;
