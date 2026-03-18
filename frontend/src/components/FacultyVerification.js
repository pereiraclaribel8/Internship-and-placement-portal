import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, Eye, Briefcase, GraduationCap, FileText, Download } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:5000';

const FacultyVerification = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rejectionReason, setRejectionReason] = useState('');
  const persistedSelectedRecord = selectedRecord
    ? records.find(r => r.id === selectedRecord.id && r.type === selectedRecord.type)
    : null;
  const isVerifiedLocked = (persistedSelectedRecord?.verification_status || selectedRecord?.verification_status) === 'Verified';

  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;

  useEffect(() => {
    if (!user || user.role !== 'Faculty') {
      navigate('/login/faculty');
      return;
    }

    const fetchRecords = async () => {
      try {
        let department = '';
        try {
          const facultyResponse = await fetch(`${API_BASE}/faculty`);
          if (facultyResponse.ok) {
            const facultyData = await facultyResponse.json();
            const faculty = facultyData.find(f => f.faculty_id === user.id) || facultyData.find(f => f.username === user.username);
            if (faculty && faculty.department) department = faculty.department;
          }
        } catch (_) {}
        const response = await fetch(`${API_BASE}/api/faculty/verifications?department=${encodeURIComponent(department)}`);
        if (!response.ok) {
          setMessage({ type: 'error', text: `Could not load records (${response.status}). Ensure the backend is running on port 5000.` });
          setRecords([]);
          return;
        }
        const data = await response.json();
        if (data.success) {
          setRecords(data.records || []);
        } else {
          setMessage({ type: 'error', text: data.error || 'Failed to load records' });
        }
      } catch (error) {
        console.error("Fetch error:", error);
        setMessage({ type: 'error', text: 'Network error. Ensure the backend is running at http://127.0.0.1:5000 and try again.' });
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [user, navigate]);

  const handleStatusUpdate = async (recordId, recordType, newStatus, customReason = '') => {
    const currentRecord = records.find(r => r.id === recordId && r.type === recordType);
    if ((currentRecord?.verification_status || selectedRecord?.verification_status) === 'Verified' && newStatus !== 'Verified') {
      setMessage({ type: 'error', text: 'Status is locked after verification and cannot be changed.' });
      return;
    }
    if (newStatus === 'Not Verified' && !customReason.trim()) {
      setMessage({ type: 'error', text: 'Reason is required for resubmit status. Open View Details and enter the reason.' });
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/api/faculty/verification/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: recordId,
          type: recordType,
          status: newStatus,
          rejection_reason: newStatus === 'Not Verified' ? customReason : undefined,
          verified_by: user?.id || user?.username
        }),
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: `${recordType === 'progression' ? 'Progression' : 'Internship'} verification status updated to ${newStatus}.` });
        setRecords(prev => prev.map(r =>
          r.id === recordId && r.type === recordType
            ? { ...r, verification_status: newStatus, rejection_reason: newStatus === 'Not Verified' ? (customReason || r.rejection_reason) : null }
            : r
        ));
        if (selectedRecord && selectedRecord.id === recordId && selectedRecord.type === recordType) {
          setSelectedRecord(prev => ({ ...prev, verification_status: newStatus, rejection_reason: newStatus === 'Not Verified' ? customReason : null }));
        }
        setRejectionReason('');
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update status' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Verified':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'Not Verified':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'Pending':
      default:
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Verified':
        return <CheckCircle className="text-green-400" size={16} />;
      case 'Not Verified':
        return <XCircle className="text-orange-400" size={16} />;
      case 'Pending':
      default:
        return <Clock className="text-yellow-400" size={16} />;
    }
  };

  const getCategoryIcon = (category, type) => {
    if (type === 'internship') {
      return <Briefcase className="text-blue-400" size={16} />;
    }
    switch (category) {
      case 'placement':
        return <Briefcase className="text-purple-400" size={16} />;
      case 'higher_studies':
        return <GraduationCap className="text-green-400" size={16} />;
      case 'competitive_exam':
        return <FileText className="text-orange-400" size={16} />;
      case 'entrepreneurship':
        return <Briefcase className="text-pink-400" size={16} />;
      default:
        return <FileText className="text-slate-400" size={16} />;
    }
  };

  const getCategoryLabel = (category, type) => {
    if (type === 'internship') return 'Internship';
    switch (category) {
      case 'placement': return 'Placement';
      case 'higher_studies': return 'Higher Studies';
      case 'competitive_exam': return 'Competitive Exam';
      case 'entrepreneurship': return 'Entrepreneurship';
      default: return category;
    }
  };

  const filterRecords = () => {
    return records.filter(record => {
      const typeMatch = filter === 'all' || record.type === filter;
      const statusMatch = statusFilter === 'all' || record.verification_status === statusFilter;
      return typeMatch && statusMatch;
    });
  };

  const filteredRecords = filterRecords();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400 animate-pulse font-medium">Loading verifications...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Student Verification</h1>
          <p className="text-slate-400">Verify progression and internship records for your department</p>
        </div>
        <div className="flex gap-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Records</option>
            <option value="progression">Progressions</option>
            <option value="internship">Internships</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Not Verified">Resubmit</option>
            <option value="Verified">Verified</option>
          </select>
        </div>
      </header>

      {message && (
        <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Total Records</p>
          <p className="text-2xl font-bold text-white">{filteredRecords.length}</p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Pending</p>
          <p className="text-2xl font-bold text-yellow-400">
            {filteredRecords.filter(r => r.verification_status === 'Pending').length}
          </p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Resubmit</p>
          <p className="text-2xl font-bold text-orange-400">
            {filteredRecords.filter(r => r.verification_status === 'Not Verified').length}
          </p>
        </div>
        <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-500 text-xs uppercase tracking-widest">Verified</p>
          <p className="text-2xl font-bold text-green-400">
            {filteredRecords.filter(r => r.verification_status === 'Verified').length}
          </p>
        </div>
      </div>

      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">Verification Records</h3>
          <span className="text-sm text-slate-400">{filteredRecords.length} records</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">College ID</th>
                <th className="px-6 py-4">Batch</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <tr key={`${record.type}-${record.id}`} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      {record.student_name}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {record.college_id}
                    </td>
                    <td className="px-6 py-4">
                      {record.batch || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                        record.type === 'internship' 
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                          : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      }`}>
                        {record.type === 'internship' ? 'Internship' : 'Progression'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1 capitalize">
                        {getCategoryIcon(record.category, record.type)}
                        {getCategoryLabel(record.category, record.type)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${getStatusColor(record.verification_status)}`}>
                        {getStatusIcon(record.verification_status)}
                        {record.verification_status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => { setSelectedRecord(record); setRejectionReason(''); }}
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
                    No verification records found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedRecord(null)}>
          <div className="bg-slate-800 rounded-2xl border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-700 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white">
                  {selectedRecord.type === 'internship' ? 'Internship Details' : 'Progression Details'}
                </h3>
                <p className="text-sm text-slate-400 capitalize">
                  {getCategoryLabel(selectedRecord.category, selectedRecord.type)}
                </p>
              </div>
              <button onClick={() => { setSelectedRecord(null); setRejectionReason(''); }} className="text-slate-400 hover:text-white transition-colors" aria-label="Close">
                <XCircle size={24} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-slate-900/50 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Student Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-xs text-slate-500">Name</p><p className="text-white font-medium">{selectedRecord.student_name}</p></div>
                  <div><p className="text-xs text-slate-500">College ID</p><p className="text-white font-medium">{selectedRecord.college_id}</p></div>
                  <div><p className="text-xs text-slate-500">Department</p><p className="text-white font-medium">{selectedRecord.department || 'N/A'}</p></div>
                  <div><p className="text-xs text-slate-500">Batch</p><p className="text-white font-medium">{selectedRecord.batch ?? 'N/A'}</p></div>
                </div>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">
                  {selectedRecord.type === 'internship' ? 'Internship Information' : 'Progression Details'}
                </h4>
                {selectedRecord.type === 'internship' ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div><p className="text-xs text-slate-500">Company</p><p className="text-white font-medium">{selectedRecord.company_name}</p></div>
                      <div><p className="text-xs text-slate-500">Role</p><p className="text-white font-medium">{selectedRecord.role}</p></div>
                      <div><p className="text-xs text-slate-500">Duration</p><p className="text-white font-medium">{selectedRecord.duration}</p></div>
                      <div><p className="text-xs text-slate-500">Stipend</p><p className="text-white font-medium">{selectedRecord.stipend}</p></div>
                      <div><p className="text-xs text-slate-500">Start Date</p><p className="text-white font-medium">{selectedRecord.start_date || 'N/A'}</p></div>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(selectedRecord.details || {}).filter(([k]) => !['offer_letter', 'admission_letter', 'result', 'certificate'].includes(k)).map(([key, value]) => (
                      value != null && value !== '' && (
                        <div key={key}>
                          <p className="text-xs text-slate-500 capitalize">{key.replace(/_/g, ' ')}</p>
                          <p className="text-white font-medium">{String(value)}</p>
                        </div>
                      )
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-slate-900/50 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Uploaded Proofs / Documents</h4>
                <div className="space-y-2">
                  {selectedRecord.type === 'internship' && selectedRecord.certificate && (
                    <a href={`${API_BASE}${selectedRecord.certificate.startsWith('/') ? '' : '/'}${selectedRecord.certificate}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm">
                      <Download size={16} /> Internship Certificate
                    </a>
                  )}
                  {selectedRecord.type === 'progression' && selectedRecord.details && (
                    <>
                      {selectedRecord.details.offer_letter && (
                        <a href={`${API_BASE}${selectedRecord.details.offer_letter.startsWith('/') ? '' : '/'}${selectedRecord.details.offer_letter}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm">
                          <Download size={16} /> Offer Letter
                        </a>
                      )}
                      {selectedRecord.details.admission_letter && (
                        <a href={`${API_BASE}${selectedRecord.details.admission_letter.startsWith('/') ? '' : '/'}${selectedRecord.details.admission_letter}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm">
                          <Download size={16} /> Admission Letter
                        </a>
                      )}
                      {selectedRecord.details.result && (
                        <a href={`${API_BASE}${selectedRecord.details.result.startsWith('/') ? '' : '/'}${selectedRecord.details.result}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm">
                          <Download size={16} /> Result / Scorecard
                        </a>
                      )}
                      {selectedRecord.details.certificate && (
                        <a href={`${API_BASE}${selectedRecord.details.certificate.startsWith('/') ? '' : '/'}${selectedRecord.details.certificate}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm">
                          <Download size={16} /> Certificate
                        </a>
                      )}
                    </>
                  )}
                  {selectedRecord.type === 'internship' && !selectedRecord.certificate && selectedRecord.details?.certificate && (
                    <a href={`${API_BASE}${(selectedRecord.details.certificate).startsWith('/') ? '' : '/'}${selectedRecord.details.certificate}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm">
                      <Download size={16} /> Certificate
                    </a>
                  )}
                  {((selectedRecord.type === 'internship' && !selectedRecord.certificate && !selectedRecord.details?.certificate) ||
                    (selectedRecord.type === 'progression' && !selectedRecord.details?.offer_letter && !selectedRecord.details?.admission_letter && !selectedRecord.details?.result && !selectedRecord.details?.certificate)) && (
                    <p className="text-slate-500 text-sm italic">No documents uploaded</p>
                  )}
                </div>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Verification Status</h4>
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold uppercase border ${getStatusColor(selectedRecord.verification_status)}`}>
                  {getStatusIcon(selectedRecord.verification_status)}
                  {selectedRecord.verification_status || 'Pending'}
                </span>
                {selectedRecord.verification_status === 'Not Verified' && selectedRecord.rejection_reason && (
                  <div className="mt-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <p className="text-xs text-slate-500 mb-1">Reason</p>
                    <p className="text-red-400 text-sm">{selectedRecord.rejection_reason}</p>
                  </div>
                )}
              </div>

              <div className="bg-slate-900/50 p-4 rounded-xl">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3">Change Verification Status</h4>
                {isVerifiedLocked && (
                  <p className="text-xs text-slate-500 mb-2">This record is verified and locked. Status cannot be changed further.</p>
                )}
                <div className="space-y-3">
                  <div className="flex gap-2 items-center flex-wrap">
                    <select
                      id="modal-status-select"
                      value={selectedRecord.verification_status || 'Pending'}
                      onChange={(e) => setSelectedRecord(prev => ({ ...prev, verification_status: e.target.value }))}
                      disabled={isVerifiedLocked}
                      className={`px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-green-500 ${isVerifiedLocked ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <option value="Verified">Verified</option>
                      <option value="Not Verified">Resubmit</option>
                      <option value="Pending">Pending</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const newStatus = selectedRecord.verification_status || 'Pending';
                        handleStatusUpdate(selectedRecord.id, selectedRecord.type, newStatus, rejectionReason);
                        setSelectedRecord(prev => ({ ...prev, verification_status: newStatus }));
                      }}
                      disabled={isVerifiedLocked}
                      className={`px-4 py-2 text-white font-medium rounded-lg transition-colors ${isVerifiedLocked ? 'bg-slate-600 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500'}`}
                    >
                      Update status
                    </button>
                  </div>
                  {selectedRecord.verification_status === 'Not Verified' && (
                    <div>
                      <label htmlFor="rejection-reason" className="block text-xs text-slate-500 mb-1">Reason (required)</label>
                      <textarea
                        id="rejection-reason"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="e.g. Please resubmit with correct documents"
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-green-500 resize-none"
                        rows={2}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyVerification;
