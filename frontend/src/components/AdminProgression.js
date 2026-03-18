import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, TrendingUp, Briefcase, BookOpen, GraduationCap, Award, X, FileText } from 'lucide-react';

const AdminProgression = () => {
  const navigate = useNavigate();
  const [progressions, setProgressions] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProgression, setSelectedProgression] = useState(null);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [filter, setFilter] = useState('all');
  const [moduleView, setModuleView] = useState('progression');

  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;

  useEffect(() => {
    if (!user || (user.role !== 'Admin' && user.role !== 'Faculty')) {
      navigate('/login');
      return;
    }

    const fetchModuleData = async () => {
      try {
        const [progressionResponse, internshipResponse] = await Promise.all([
          fetch('http://127.0.0.1:5000/api/admin/progressions'),
          fetch('http://127.0.0.1:5000/api/faculty/internships')
        ]);
        const progressionData = await progressionResponse.json();
        const internshipData = await internshipResponse.json();

        if (progressionData.success) {
          setProgressions(progressionData.progressions);
        }
        if (internshipData.success) {
          setInternships(internshipData.internships);
        }
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchModuleData();
  }, [user, navigate]);

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'placement':
        return <Briefcase className="text-blue-400" size={20} />;
      case 'higher_studies':
        return <GraduationCap className="text-green-400" size={20} />;
      case 'competitive_exam':
        return <BookOpen className="text-purple-400" size={20} />;
      case 'entrepreneurship':
        return <Award className="text-orange-400" size={20} />;
      default:
        return <TrendingUp className="text-gray-400" size={20} />;
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'placement':
        return 'Placement';
      case 'higher_studies':
        return 'Higher Studies';
      case 'competitive_exam':
        return 'Competitive Exam';
      case 'entrepreneurship':
        return 'Entrepreneurship';
      default:
        return category;
    }
  };

  const getStatusColor = (status) => {
    if (!status) return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    const s = status.toLowerCase();
    if (s === 'active' || s === 'placed' || s === 'admitted' || s === 'qualified' || s === 'verified') {
      return 'bg-green-500/10 text-green-400 border-green-500/20';
    } else if (s === 'pending') {
      return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    } else if (s === 'rejected' || s === 'not qualified') {
      return 'bg-red-500/10 text-red-400 border-red-500/20';
    }
    return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  };

  const filteredProgressions = filter === 'all' 
    ? progressions 
    : progressions.filter(p => p.category === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400 animate-pulse font-medium">Loading Progressions...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* HEADER SECTION */}
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white">{user?.role === 'Faculty' ? 'Faculty' : 'Admin'} Career Module</h1>
          <p className="text-slate-400">Track and manage student progression and internship records</p>
        </div>
      </header>

      {/* MODULE SWITCHER */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setModuleView('progression')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            moduleView === 'progression'
              ? 'bg-red-500 text-white'
              : 'bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700'
          }`}
        >
          Progression Management
        </button>
        <button
          onClick={() => setModuleView('internship')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            moduleView === 'internship'
              ? 'bg-red-500 text-white'
              : 'bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700'
          }`}
        >
          Internship Management
        </button>
      </div>

      {/* FILTER TABS */}
      <div className={`flex gap-3 mb-6 ${moduleView === 'progression' ? '' : 'hidden'}`}>
        {['all', 'placement', 'higher_studies', 'competitive_exam', 'entrepreneurship'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === cat
                ? 'bg-red-500 text-white'
                : 'bg-slate-800/40 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700'
            }`}
          >
            {cat === 'all' ? 'All' : getCategoryLabel(cat)}
          </button>
        ))}
      </div>

      {/* STATS */}
      <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 ${moduleView === 'progression' ? '' : 'hidden'}`}>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Total Progressions</p>
          <p className="text-2xl font-bold text-white">{progressions.length}</p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Placements</p>
          <p className="text-2xl font-bold text-blue-400">
            {progressions.filter(p => p.category === 'placement').length}
          </p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Higher Studies</p>
          <p className="text-2xl font-bold text-green-400">
            {progressions.filter(p => p.category === 'higher_studies').length}
          </p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Exams</p>
          <p className="text-2xl font-bold text-purple-400">
            {progressions.filter(p => p.category === 'competitive_exam').length}
          </p>
        </div>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 ${moduleView === 'internship' ? '' : 'hidden'}`}>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Total Internships</p>
          <p className="text-2xl font-bold text-white">{internships.length}</p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">With Certificate</p>
          <p className="text-2xl font-bold text-green-400">
            {internships.filter((item) => item.certificate).length}
          </p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Pending Verification</p>
          <p className="text-2xl font-bold text-yellow-400">
            {internships.filter((item) => (item.verification_status || '').toLowerCase() === 'pending').length}
          </p>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">
            {moduleView === 'progression' ? 'Student Progressions' : 'Internship Records'}
          </h3>
        </div>
        
        <div className={`overflow-x-auto ${moduleView === 'progression' ? '' : 'hidden'}`}>
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">College ID</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Verification Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {filteredProgressions.length > 0 ? (
                filteredProgressions.map((progression) => (
                  <tr key={progression.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      {progression.student_name}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {progression.college_id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(progression.category)}
                        <span>{getCategoryLabel(progression.category)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${getStatusColor(progression.verification_status)}`}>
                        {progression.verification_status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedProgression(progression)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-colors text-sm"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-500 italic">
                    No progressions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={`overflow-x-auto ${moduleView === 'internship' ? '' : 'hidden'}`}>
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">College ID</th>
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Verification</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {internships.length > 0 ? (
                internships.map((internship) => (
                  <tr key={internship.internship_id || internship.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      {internship.student_name}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {internship.college_id}
                    </td>
                    <td className="px-6 py-4 font-medium">{internship.company_name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm">{internship.role || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm">{internship.duration || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${getStatusColor(internship.verification_status)}`}>
                        {internship.verification_status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedInternship(internship)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-colors text-sm"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-slate-500 italic">
                    No internships found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAILS MODAL */}
      {selectedProgression && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <div className="flex items-center gap-3">
                {getCategoryIcon(selectedProgression.category)}
                <h3 className="text-xl font-bold text-white">
                  {getCategoryLabel(selectedProgression.category)} Details
                </h3>
              </div>
              <button
                onClick={() => setSelectedProgression(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Student Info */}
              <div className="bg-slate-900/50 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Student Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Name</p>
                    <p className="text-white font-medium">{selectedProgression.student_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">College ID</p>
                    <p className="text-white font-medium">{selectedProgression.college_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Department</p>
                    <p className="text-white font-medium">{selectedProgression.department}</p>
                  </div>
                </div>
              </div>

              {/* Category-specific details */}
              {selectedProgression.category === 'placement' && (
                <div className="bg-slate-900/50 p-4 rounded-xl">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Placement Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Company</p>
                      <p className="text-white font-medium">{selectedProgression.details.company_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Designation</p>
                      <p className="text-white font-medium">{selectedProgression.details.designation}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Package</p>
                      <p className="text-white font-medium">{selectedProgression.details.package} LPA</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Location</p>
                      <p className="text-white font-medium">{selectedProgression.details.location}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Joining Date</p>
                      <p className="text-white font-medium">{selectedProgression.details.joining_date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Status</p>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase border ${getStatusColor(selectedProgression.details.status)}`}>
                        {selectedProgression.details.status}
                      </span>
                    </div>
                    {selectedProgression.details.offer_letter && (
                      <div className="col-span-2">
                        <p className="text-xs text-slate-500">Offer Letter</p>
                        <a 
                          href={`http://127.0.0.1:5000${selectedProgression.details.offer_letter}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 underline text-sm"
                        >
                          View Offer Letter
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedProgression.category === 'higher_studies' && (
                <div className="bg-slate-900/50 p-4 rounded-xl">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Study Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">University</p>
                      <p className="text-white font-medium">{selectedProgression.details.university_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Program</p>
                      <p className="text-white font-medium">{selectedProgression.details.program_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Program Type</p>
                      <p className="text-white font-medium">{selectedProgression.details.program_type}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Field</p>
                      <p className="text-white font-medium">{selectedProgression.details.field}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Admission Date</p>
                      <p className="text-white font-medium">{selectedProgression.details.admission_date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Joining Date</p>
                      <p className="text-white font-medium">{selectedProgression.details.joining_date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Status</p>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase border ${getStatusColor(selectedProgression.details.admission_status)}`}>
                        {selectedProgression.details.admission_status}
                      </span>
                    </div>
                    {selectedProgression.details.admission_letter && (
                      <div>
                        <p className="text-xs text-slate-500">Admission Letter</p>
                        <a 
                          href={`http://127.0.0.1:5000${selectedProgression.details.admission_letter}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 underline text-sm"
                        >
                          View Letter
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedProgression.category === 'competitive_exam' && (
                <div className="bg-slate-900/50 p-4 rounded-xl">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Exam Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Exam Name</p>
                      <p className="text-white font-medium">{selectedProgression.details.exam_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Exam Type</p>
                      <p className="text-white font-medium">{selectedProgression.details.exam_type}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Score</p>
                      <p className="text-white font-medium">{selectedProgression.details.score}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Status</p>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase border ${getStatusColor(selectedProgression.details.status)}`}>
                        {selectedProgression.details.status}
                      </span>
                    </div>
                    {selectedProgression.details.result && (
                      <div>
                        <p className="text-xs text-slate-500">Result Document</p>
                        <a 
                          href={`http://127.0.0.1:5000${selectedProgression.details.result}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 underline text-sm"
                        >
                          View Result
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedProgression.category === 'entrepreneurship' && (
                <div className="bg-slate-900/50 p-4 rounded-xl">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Startup Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Startup Name</p>
                      <p className="text-white font-medium">{selectedProgression.details.startup_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Industry</p>
                      <p className="text-white font-medium">{selectedProgression.details.industry}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Website</p>
                      <p className="text-white font-medium">{selectedProgression.details.website || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Founding Year</p>
                      <p className="text-white font-medium">{selectedProgression.details.founding_year}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Email</p>
                      <p className="text-white font-medium">{selectedProgression.details.email || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Phone</p>
                      <p className="text-white font-medium">{selectedProgression.details.phone || 'N/A'}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-slate-500">Description</p>
                      <p className="text-white font-medium">{selectedProgression.details.description || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Status</p>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase border ${getStatusColor(selectedProgression.details.status)}`}>
                        {selectedProgression.details.status}
                      </span>
                    </div>
                    {selectedProgression.details.certificate && (
                      <div>
                        <p className="text-xs text-slate-500">Certificate</p>
                        <a 
                          href={`http://127.0.0.1:5000${selectedProgression.details.certificate}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 underline text-sm"
                        >
                          View Certificate
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedInternship && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 max-w-2xl w-full">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Briefcase className="text-blue-400" size={20} />
                <h3 className="text-xl font-bold text-white">Internship Details</h3>
              </div>
              <button
                onClick={() => setSelectedInternship(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-slate-900/50 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Student Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Name</p>
                    <p className="text-white font-medium">{selectedInternship.student_name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">College ID</p>
                    <p className="text-white font-medium">{selectedInternship.college_id || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Department</p>
                    <p className="text-white font-medium">{selectedInternship.department || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Verification</p>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase border ${getStatusColor(selectedInternship.verification_status)}`}>
                      {selectedInternship.verification_status || 'Pending'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Internship Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Company</p>
                    <p className="text-white font-medium">{selectedInternship.company_name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Role</p>
                    <p className="text-white font-medium">{selectedInternship.role || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Duration</p>
                    <p className="text-white font-medium">{selectedInternship.duration || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Stipend</p>
                    <p className="text-white font-medium">{selectedInternship.stipend ? `Rs ${selectedInternship.stipend}` : 'N/A'}</p>
                  </div>
                </div>
              </div>

              {selectedInternship.certificate ? (
                <a
                  href={`http://127.0.0.1:5000${selectedInternship.certificate}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-blue-500 hover:bg-blue-400 text-white rounded-xl font-bold transition-colors"
                >
                  <FileText size={20} />
                  View Certificate
                </a>
              ) : (
                <p className="text-center text-slate-500 italic py-2">No certificate uploaded.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProgression;
