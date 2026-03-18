import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, Filter } from 'lucide-react';

const FacultyStudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [filterBatch, setFilterBatch] = useState('All');
  const navigate = useNavigate();

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/faculty/students');
      if (!response.ok) throw new Error('Failed to load students');
      const data = await response.json();
      setStudents(Array.isArray(data) ? data : []);
      setFilteredStudents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
      setFilteredStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Filter and search logic
  useEffect(() => {
    let result = students;

    // Search filter
    if (searchTerm) {
      result = result.filter(student => {
        const fullName = `${student.First_name || student.first_name} ${student.Last_name || student.last_name}`.toLowerCase();
        const collegeId = (student.college_id || '').toLowerCase();
        const email = (student.email || '').toLowerCase();
        return fullName.includes(searchTerm.toLowerCase()) || 
               collegeId.includes(searchTerm.toLowerCase()) ||
               email.includes(searchTerm.toLowerCase());
      });
    }

    // Department filter
    if (filterDept !== 'All') {
      result = result.filter(student => 
        (student.department || student.dept) === filterDept
      );
    }

    // Batch filter
    if (filterBatch !== 'All') {
      result = result.filter(student => 
        (student.Batch || student.batch) === filterBatch
      );
    }

    setFilteredStudents(result);
  }, [searchTerm, filterDept, filterBatch, students]);

  // Get unique departments and batches for filters
  const departments = ['All', 'Computer', 'Management', 'Commerce', 'Animation', 'English'];
  const batches = ['All', ...new Set(students.map(s => s.Batch || s.batch).filter(Boolean))];

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Users className="text-green-500" size={32} />
            Student Records
          </h2>
          <p className="text-slate-400">View and manage your assigned students</p>
        </div>
        <div className="bg-slate-800/50 px-4 py-2 rounded-lg border border-slate-700">
          <p className="text-slate-400 text-sm">Total Students: <span className="text-green-500 font-bold text-lg">{filteredStudents.length}</span></p>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Search by name, ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:border-green-500 outline-none transition-all"
            />
          </div>

          {/* Department Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:border-green-500 outline-none transition-all appearance-none cursor-pointer"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept === 'All' ? 'All Departments' : dept}</option>
              ))}
            </select>
          </div>

          {/* Batch Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
            <select
              value={filterBatch}
              onChange={(e) => setFilterBatch(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:border-green-500 outline-none transition-all appearance-none cursor-pointer"
            >
              {batches.map(batch => (
                <option key={batch} value={batch}>{batch === 'All' ? 'All Batches' : batch}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-slate-800/40 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">COLLEGE ID</th>
                <th className="px-6 py-4">NAME</th>
                <th className="px-6 py-4">EMAIL</th>
                <th className="px-6 py-4">DEPT</th>
                <th className="px-6 py-4">BATCH</th>
                <th className="px-6 py-4">STATUS</th>
                <th className="px-6 py-4 text-center">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {loading ? (
                <tr><td colSpan="7" className="px-6 py-20 text-center text-slate-500 animate-pulse">Loading Student Records...</td></tr>
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => (
                  <tr key={index} className="hover:bg-slate-700/30 transition-colors group">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">{student.college_id}</td>
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      {(student.First_name || student.first_name)} {(student.Last_name || student.last_name)}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{student.email}</td>
                    <td className="px-6 py-4 text-sm">{student.department || student.dept}</td>
                    <td className="px-6 py-4 text-sm font-bold text-green-500/80">{student.Batch || student.batch}</td>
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
                    <td className="px-6 py-4 text-center">
                      <button 
                        className="text-slate-500 hover:text-green-500 transition-colors p-2 hover:bg-green-500/10 rounded-lg"
                        title="View Details"
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2">
                       <i className="fas fa-user-slash text-3xl text-slate-600"></i>
                       <p className="text-slate-500 italic">
                         {searchTerm || filterDept !== 'All' || filterBatch !== 'All' 
                           ? 'No students match your search criteria.' 
                           : 'No student records found in the system.'}
                       </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* STATS FOOTER */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Active Students</p>
          <p className="text-2xl font-bold text-green-500">
            {students.filter(s => s.status?.toLowerCase() === 'active').length}
          </p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Pending Verification</p>
          <p className="text-2xl font-bold text-green-500">
            {students.filter(s => s.status?.toLowerCase() === 'pending').length}
          </p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Total Departments</p>
          <p className="text-2xl font-bold text-green-500">
            {departments.length - 1}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FacultyStudentManagement;
