import React, { useEffect, useState } from 'react';
import { Download, Upload } from 'lucide-react';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [studentBulkFile, setStudentBulkFile] = useState(null);
  const [uploadingBulk, setUploadingBulk] = useState(false);
  const [bulkUploadResult, setBulkUploadResult] = useState(null);
  const [groupByDepartment, setGroupByDepartment] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    college_id: '',
    First_name: '',
    Last_name: '',
    email: '',
    department: '',
    student_type: 'final_year',
    Batch: '',
    programme: ''
  });

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/students');
      const data = await response.json();
      
      // LOG THIS to check your key names (e.g., is it 'Batch' or 'batch'?)
      console.log("Students API Data:", data);
      
      setStudents(data);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const getCurrentAcademicEndYear = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-11
    // Academic year end is next year from July onward, else current year.
    return month >= 6 ? year + 1 : year;
  };

  const getDerivedStudentType = (student) => {
    const batchValue = String(student.Batch || student.batch || '').trim();
    if (!batchValue) {
      return (student.student_type || 'passout').toLowerCase();
    }

    const years = (batchValue.match(/\d{4}/g) || []).map((y) => parseInt(y, 10));
    if (years.length === 0) {
      return (student.student_type || 'passout').toLowerCase();
    }

    const batchEndYear = years.length >= 2 ? years[1] : years[0];
    return batchEndYear === getCurrentAcademicEndYear() ? 'final_year' : 'passout';
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://127.0.0.1:5000/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        const emailMessage = result.email_sent
          ? `Credentials have been sent to: ${formData.email}\n\nThe student should check their inbox and spam folder.`
          : `Student created, but email could not be sent.\nReason: ${result.email_error || 'Unknown SMTP issue'}\n\nShare these credentials manually with the student.`;

        alert(
          `SUCCESS! Student Registered.\n\n` +
          `Username: ${result.generated_username}\n` +
          `Temporary Password: ${result.temp_password}\n\n` +
          `${emailMessage}`
        );

        setShowModal(false);
        setFormData({ college_id: '', First_name: '', Last_name: '', email: '', department: '', student_type: 'final_year', Batch: '', programme: '' });
        fetchStudents(); 
      } else {
        alert("Failed to add student: " + (result.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Error adding student:", error);
      alert("Network error: Ensure the Flask backend is running on port 5000.");
    }
  };

  const normalizeHeader = (value) => (value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  const parseCsvLine = (line) => {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    values.push(current.trim());
    return values;
  };

  const parseCsvText = (text) => {
    const lines = text
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      throw new Error('CSV must include a header row and at least one data row.');
    }

    const headers = parseCsvLine(lines[0]).map(normalizeHeader);
    return lines.slice(1).map((line) => {
      const values = parseCsvLine(line);
      const row = {};
      headers.forEach((header, index) => {
        row[header] = (values[index] || '').trim();
      });
      return row;
    });
  };

  const buildStudentPayloadRows = (rows) => rows.map((row) => ({
    college_id: row.collegeid || row.college_id,
    First_name: row.firstname || row.first_name,
    Last_name: row.lastname || row.last_name,
    email: row.email,
    department: row.department,
    student_type: row.studenttype || row.student_type || 'final_year',
    Batch: row.batch,
    programme: row.programme
  }));

  const downloadStudentTemplate = () => {
    const csv = [
      'college_id,First_name,Last_name,email,department,student_type,Batch,programme',
      '23CS1001,Anita,Sharma,anita.sharma@example.com,Computer,final_year,2022,B.Tech'
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_bulk_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleStudentBulkUpload = async () => {
    if (!studentBulkFile) {
      alert('Please choose a CSV file first.');
      return;
    }

    setUploadingBulk(true);
    setBulkUploadResult(null);
    try {
      const text = await studentBulkFile.text();
      const parsedRows = parseCsvText(text);
      const payloadRows = buildStudentPayloadRows(parsedRows);
      const response = await fetch('http://127.0.0.1:5000/students/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ students: payloadRows })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Bulk upload failed');
      }

      setBulkUploadResult(data);
      setStudentBulkFile(null);
      await fetchStudents();
    } catch (error) {
      console.error('Student bulk upload error:', error);
      alert(error.message || 'Failed to process bulk upload.');
    } finally {
      setUploadingBulk(false);
    }
  };

  const toggleStudentStatus = async (student) => {
    const currentStatus = (student.status || 'Active').toLowerCase();
    const nextStatus = currentStatus === 'active' ? 'Inactive' : 'Active';
    const studentName = `${student.First_name || student.first_name || ''} ${student.Last_name || student.last_name || ''}`.trim();
    const confirmed = window.confirm(`Set ${studentName || 'this student'} as ${nextStatus}?`);
    if (!confirmed) return;

    try {
      const response = await fetch(`http://127.0.0.1:5000/students/${student.std_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to update student status');
      }

      setStudents((prev) =>
        prev.map((row) => (row.std_id === student.std_id ? { ...row, status: nextStatus } : row))
      );
    } catch (error) {
      console.error('Error updating student status:', error);
      alert(error.message || 'Unable to update student status.');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white">Student Management</h2>
          <p className="text-slate-400">View, add, and manage student records</p>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 px-6 py-2.5 rounded-lg font-bold transition-all shadow-lg flex items-center gap-2"
        >
          <i className="fas fa-plus"></i> Add New Student
        </button>
      </div>

      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl mb-8">
        <div className="p-6 border-b border-slate-700 bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">Student Bulk Upload</h3>
          <p className="text-slate-500 text-sm mt-1">Required columns: college_id, First_name, Last_name, email, department, Batch, programme. Batch accepts start year (e.g., 2022) or range, and is auto-normalized by rule. Optional: student_type (use final_year).</p>
        </div>
        <div className="p-6">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setStudentBulkFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-600 mb-3"
          />
          {studentBulkFile && (
            <p className="text-xs text-slate-500 mb-3">Selected: {studentBulkFile.name}</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleStudentBulkUpload}
              disabled={uploadingBulk}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              <Upload size={16} />
              {uploadingBulk ? 'Uploading...' : 'Upload Students'}
            </button>
            <button
              onClick={downloadStudentTemplate}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              <Download size={16} />
              Template
            </button>
          </div>
        </div>
        {bulkUploadResult?.summary && (
          <div className="px-6 pb-6">
            <div className="p-4 rounded-lg border border-slate-700 bg-slate-900/40 mb-4">
              <p className="text-sm text-slate-200">
                Upload completed. Total: {bulkUploadResult.summary.total}, Success: {bulkUploadResult.summary.success}, Failed: {bulkUploadResult.summary.failed}
              </p>
            </div>
            <div className="max-h-48 overflow-y-auto border border-slate-700 rounded-lg">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900 text-slate-400">
                  <tr>
                    <th className="px-4 py-2">Row</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700 text-slate-300">
                  {bulkUploadResult.results?.map((row) => (
                    <tr key={`${row.row}-${row.college_id || 'na'}`}>
                      <td className="px-4 py-2">{row.row}</td>
                      <td className={`px-4 py-2 font-semibold ${row.success ? 'text-green-400' : 'text-red-400'}`}>
                        {row.success ? 'Success' : 'Failed'}
                      </td>
                      <td className="px-4 py-2 text-xs">
                        {row.success
                          ? (row.email_sent
                            ? `Username: ${row.generated_username}, Credentials emailed`
                            : `Username: ${row.generated_username}, Email failed (${row.email_error || 'SMTP issue'}). Share credentials manually.`)
                          : row.error}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* TABLE SECTION */}
      <div className="bg-slate-800/40 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
        <div className="flex justify-between items-center px-6 py-4 bg-slate-900/30 border-b border-slate-700">
          <h3 className="text-lg font-bold text-slate-200">Student Directory</h3>
          <button
            onClick={() => setGroupByDepartment(!groupByDepartment)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              groupByDepartment 
                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' 
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {groupByDepartment ? '👥 Ungroup' : '📂 Group by Department'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-700">
              <tr>
                <th className="px-6 py-4">COLLEGE ID</th>
                <th className="px-6 py-4">NAME</th>
                <th className="px-6 py-4">EMAIL</th>
                <th className="px-6 py-4">DEPT</th>
                <th className="px-6 py-4">TYPE</th>
                <th className="px-6 py-4">STATUS</th>
                <th className="px-6 py-4">BATCH</th>
                <th className="px-6 py-4">PROGRAMME</th>
                <th className="px-6 py-4 text-center">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {loading ? (
                <tr><td colSpan="9" className="px-6 py-20 text-center text-slate-500 animate-pulse">Fetching Student Directory...</td></tr>
              ) : students.length > 0 ? (
                groupByDepartment ? (
                  Object.entries(
                    students.reduce((groups, student) => {
                      const dept = student.department || student.dept || 'Unknown';
                      if (!groups[dept]) groups[dept] = [];
                      groups[dept].push(student);
                      return groups;
                    }, {})
                  ).sort(([a], [b]) => a.localeCompare(b)).map(([dept, deptStudents]) => (
                    <React.Fragment key={dept}>
                      <tr className="bg-slate-800/60">
                        <td colSpan="9" className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <span className="text-lg">📚</span>
                            <span className="font-bold text-yellow-400 text-lg">{dept}</span>
                            <span className="text-slate-500 text-sm">({deptStudents.length} {deptStudents.length === 1 ? 'student' : 'students'})</span>
                          </div>
                        </td>
                      </tr>
                      {deptStudents.map((student, index) => (
                        <tr key={`${dept}-${index}`} className="hover:bg-slate-700/30 transition-colors group">
                          <td className="px-6 py-4 font-mono text-xs text-slate-500">{student.college_id}</td>
                          <td className="px-6 py-4 font-semibold text-slate-200">
                            {(student.First_name || student.first_name)} {(student.Last_name || student.last_name)}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-400">{student.email}</td>
                          <td className="px-6 py-4 text-sm">{student.department || student.dept}</td>
                          <td className="px-6 py-4 text-sm capitalize">{getDerivedStudentType(student).replace('_', ' ')}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              String(student.status || 'Active').toLowerCase() === 'active'
                                ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                                : 'bg-red-500/10 text-red-400 border border-red-500/30'
                            }`}>
                              {student.status || 'Active'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-yellow-500/80">{student.Batch || student.batch}</td>
                          <td className="px-6 py-4 text-sm">{student.programme || student.Programme}</td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => toggleStudentStatus(student)}
                              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                                String(student.status || 'Active').toLowerCase() === 'active'
                                  ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                                  : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                              }`}
                            >
                              {String(student.status || 'Active').toLowerCase() === 'active' ? 'Set Inactive' : 'Set Active'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))
                ) : (
                  students.map((student, index) => (
                    <tr key={index} className="hover:bg-slate-700/30 transition-colors group">
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">{student.college_id}</td>
                      <td className="px-6 py-4 font-semibold text-slate-200">
                        {/* Fallback check for case sensitivity */}
                        {(student.First_name || student.first_name)} {(student.Last_name || student.last_name)}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400">{student.email}</td>
                      <td className="px-6 py-4 text-sm">{student.department || student.dept}</td>
                      <td className="px-6 py-4 text-sm capitalize">{getDerivedStudentType(student).replace('_', ' ')}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          String(student.status || 'Active').toLowerCase() === 'active'
                            ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                            : 'bg-red-500/10 text-red-400 border border-red-500/30'
                        }`}>
                          {student.status || 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-yellow-500/80">{student.Batch || student.batch}</td>
                      <td className="px-6 py-4 text-sm">{student.programme || student.Programme}</td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => toggleStudentStatus(student)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                            String(student.status || 'Active').toLowerCase() === 'active'
                              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                          }`}
                        >
                          {String(student.status || 'Active').toLowerCase() === 'active' ? 'Set Inactive' : 'Set Active'}
                        </button>
                      </td>
                    </tr>
                  ))
                )
              ) : (
                <tr>
                  <td colSpan="9" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2">
                       <i className="fas fa-user-slash text-3xl text-slate-600"></i>
                       <p className="text-slate-500 italic">No student records found in the system.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL OVERLAY */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 w-full max-w-md shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <h3 className="text-2xl font-bold text-white mb-6">Register New Student</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Academic Info</label>
                <input type="text" name="college_id" placeholder="College ID" value={formData.college_id} onChange={handleInputChange} required className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:border-yellow-500 outline-none transition-all" />
              </div>
              <div className="flex gap-4">
                <input type="text" name="First_name" placeholder="First Name" value={formData.First_name} onChange={handleInputChange} required className="w-1/2 bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:border-yellow-500 outline-none transition-all" />
                <input type="text" name="Last_name" placeholder="Last Name" value={formData.Last_name} onChange={handleInputChange} required className="w-1/2 bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:border-yellow-500 outline-none transition-all" />
              </div>
              <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleInputChange} required className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:border-yellow-500 outline-none transition-all" />
              <select name="department" value={formData.department} onChange={handleInputChange} required className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:border-yellow-500 outline-none transition-all">
                <option value="">Select Department</option>
                <option value="Management">Management</option>
                <option value="Commerce">Commerce</option>
                <option value="Animation">Animation</option>
                <option value="Computer">Computer</option>
                <option value="English">English</option>
              </select>
              <input
                type="text"
                value="Final Year (Admin Added)"
                disabled
                className="w-full bg-slate-800/60 border border-slate-700 rounded-xl p-3 text-slate-400 cursor-not-allowed"
              />
              <input type="text" name="Batch" placeholder="Admission Start Year or Batch (e.g., 2022 or 2022-2025)" value={formData.Batch} onChange={handleInputChange} required className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:border-yellow-500 outline-none transition-all" />
              <input type="text" name="programme" placeholder="Programme" value={formData.programme} onChange={handleInputChange} required className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:border-yellow-500 outline-none transition-all" />
              
              <div className="flex gap-4 mt-8">
                <button type="submit" className="flex-1 bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all">Save Record</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl transition-all">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;
