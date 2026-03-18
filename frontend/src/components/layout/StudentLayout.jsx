import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './sidebar';

const StudentLayout = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* The Sidebar stays fixed on the left */}
      <Sidebar />

      {/* The main content area on the right */}
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet /> 
        {/* ^ Outlet is where Profile, Internship, etc. will render */}
      </main>
    </div>
  );
};

export default StudentLayout;