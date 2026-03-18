import React from 'react';
import { useNavigate } from 'react-router-dom';

function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[#1C2B40] text-[#e0e0e0]" 
         style={{
           backgroundImage: `radial-gradient(circle at top, rgba(255, 255, 255, 0.05) 1%, transparent 60%), 
                             linear-gradient(to top, #1C2B40 0%, #1C2B40 60%, #FFC300 100%)`,
           backgroundSize: 'cover'
         }}>
      
      <header className="text-center py-16 px-4">
        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 leading-tight font-['Dancing_Script']">
          Internship and Placement Portal
        </h1>
        <p className="text-xl text-gray-300 font-medium">
          A Single Source of Truth for Student Career Success
        </p>
      </header>

      <section className="container mx-auto px-6 max-w-6xl">
        <h2 className="text-center text-white text-2xl font-bold mb-12">Select Your Portal</h2>
        
        <div className="flex flex-wrap justify-center gap-8">
          
          {/* Student Portal Card */}
          <div onClick={() => navigate('/login/student')} 
               className="bg-gray-900/60 backdrop-blur-md p-8 rounded-2xl w-80 text-center border border-gray-700 hover:border-yellow-500 transition-all cursor-pointer group shadow-2xl">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 group-hover:scale-110 transition-transform">🎓</div>
            <h3 className="text-white text-xl font-bold mb-4">Student Portal</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6 h-12">
              Track internships, campus drives, and placement status.
            </p>
            <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-colors">
              Enter Student Login
            </button>
          </div>

          {/* Faculty Portal Card */}
          <div onClick={() => navigate('/login/faculty')} 
               className="bg-gray-900/60 backdrop-blur-md p-8 rounded-2xl w-80 text-center border border-gray-700 hover:border-green-500 transition-all cursor-pointer group shadow-2xl">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 group-hover:scale-110 transition-transform">👨‍🏫</div>
            <h3 className="text-white text-xl font-bold mb-4">Faculty Portal</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6 h-12">
              Monitor student progress and manage internship data.
            </p>
            <button className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg transition-colors">
              Enter Faculty Login
            </button>
          </div>

          {/* Admin Portal Card */}
          <div onClick={() => navigate('/login/admin')} 
               className="bg-gray-900/60 backdrop-blur-md p-8 rounded-2xl w-80 text-center border border-gray-700 hover:border-red-500 transition-all cursor-pointer group shadow-2xl">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 group-hover:scale-110 transition-transform">🛡️</div>
            <h3 className="text-white text-xl font-bold mb-4">Admin Portal</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6 h-12">
              System configuration, user management, and global reports.
            </p>
            <button className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-colors">
              Enter Admin Login
            </button>
          </div>

        </div>
      </section>

      <footer className="mt-auto py-10 text-center text-gray-500 text-sm">
        <p>© 2025 Claribel Pereira | Roll No: BCA231322</p>
      </footer>
    </div>
  );
}

export default Welcome;