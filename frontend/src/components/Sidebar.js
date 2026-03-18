import React from 'react';
import {
  LayoutDashboard, Users, UserCog, FileText, LogOut, TrendingUp, Bell, Building2, Briefcase
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
  // Retrieve user from local storage
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  const location = useLocation();
  const brandLogo = '/college-logo.png?v=1';

  // Menu configuration for Admin
  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin-dashboard' },
    { name: 'Progression', icon: <TrendingUp size={20} />, path: '/admin/progression' },
    { name: 'Students', icon: <Users size={20} />, path: '/admin/students' },
    { name: 'Faculty Management', icon: <UserCog size={20} />, path: '/admin/faculty' },
    { name: 'Campus Drives', icon: <Building2 size={20} />, path: '/admin/campus-drive' },
    { name: 'Internships', icon: <Briefcase size={20} />, path: '/admin/internships' },
    { name: 'Notifications', icon: <Bell size={20} />, path: '/admin/notifications' },
    { name: 'Reports', icon: <FileText size={20} />, path: '/admin/reports' },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="w-64 h-screen portal-glass-sidebar flex flex-col fixed left-0 top-0 z-50">
      
      {/* Profile Header Section with Admin Logo */}
      <div className="p-8 border-b border-gray-200 flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-[#0b1f3a]/10 border-2 border-[#1282c7] flex items-center justify-center mb-3 overflow-hidden p-1.5">
          <img
            src={brandLogo}
            alt="College Logo"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="text-center">
          <p className="text-[#0b1f3a] font-bold text-sm italic">
            @{user?.username || 'admin'}
          </p>
          <p className="text-[10px] text-[#1282c7] uppercase tracking-widest mt-1 font-semibold">
            Admin Panel
          </p>
        </div>
      </div>

      {/* Navigation Links Section */}
      <nav className="flex-1 p-4 space-y-2 mt-4 overflow-y-auto">
        {menuItems.map((item) => {
          // Check if the current route matches the menu item path
          const isActive = location.pathname === item.path;
          
          return (
            <div
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                isActive 
                  ? 'bg-[#1282c7] text-white font-bold shadow-lg shadow-[#1282c7]/30' 
                  : 'text-gray-600 hover:bg-[#1282c7]/10 hover:text-[#0b1f3a]'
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
          className="w-full flex items-center justify-center gap-2 py-3 border border-[#1282c7]/40 text-[#1282c7] rounded-xl hover:bg-[#1282c7]/10 transition-colors font-bold text-sm"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
