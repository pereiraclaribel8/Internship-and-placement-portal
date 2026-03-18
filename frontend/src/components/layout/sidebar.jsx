import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  UserCircle, 
  TrendingUp, 
  Briefcase, 
  Building2, 
  LogOut 
} from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Profile Overview', path: '/student/profile', icon: <UserCircle size={20} /> },
    { name: 'Progression', path: '/student/progression', icon: <TrendingUp size={20} /> },
    { name: 'Internship', path: '/student/internship', icon: <Briefcase size={20} /> },
    { name: 'CampusDrive Management', path: '/student/campus-drive', icon: <Building2 size={20} /> },
  ];

  const handleLogout = () => {
    // Clear any local storage/session here if needed
    navigate('/login');
  };

  return (
    /* h-screen and min-w-[256px] ensures it takes full height and fixed width */
    <div className="flex flex-col h-screen w-64 bg-slate-900 text-white shadow-xl flex-shrink-0">
      <div className="p-6 text-2xl font-bold border-b border-slate-700 text-blue-400">
        Student Portal
      </div>
      
      <nav className="flex-1 mt-6 px-4 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            /* The 'block' and 'flex' classes here are vital for the layout */
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg transition-all duration-200 no-underline ${
                isActive 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'hover:bg-slate-800 text-slate-300 hover:text-white'
              }`
            }
          >
            {item.icon}
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 w-full p-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-colors border-none cursor-pointer bg-transparent"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;