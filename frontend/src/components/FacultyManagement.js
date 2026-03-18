import React, { useEffect, useState } from 'react';
import { Download, Upload } from 'lucide-react';

const FacultyManagement = () => {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [facultyBulkFile, setFacultyBulkFile] = useState(null);
  const [uploadingBulk, setUploadingBulk] = useState(false);
  const [bulkUploadResult, setBulkUploadResult] = useState(null);
  const [formData, setFormData] = useState({
    faculty_id: '', First_name: '', Last_name: '', email: '', department: '', designation: ''
  });

  const fetchFaculty = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/faculty');
      const data = await response.json();
      
      // SAFETY CHECK: If backend returns an error object instead of an array, 
      // it prevents the "faculty.map is not a function" crash.
      if (Array.isArray(data)) {
        setFaculty(data);
      } else {
        console.error('Expected array but got:', data);
        setFaculty([]);
      }
    } catch (error) { 
      console.error('Fetch Error:', error); 
      setFaculty([]); // Reset to empty array on network failure
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchFaculty(); }, []);

  const generateFacultyId = () => {
    return 'FAC' + Math.floor(Math.random() * 1000000); // Cleaner ID format
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://127.0.0.1:5000/faculty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      
      if (response.ok) {
        alert(`SUCCESS! Faculty Registered.\n\n` +
              `Faculty ID: ${formData.faculty_id}\n` +
              `Username: ${result.generated_username || result.username}\n` + 
              `Credentials have been sent to: ${formData.email}\n\n` +
              `The faculty member should check inbox and spam folder.`);
        
        setShowModal(false);
        setFormData({ faculty_id: '', First_name: '', Last_name: '', email: '', department: '', designation: '' });
        fetchFaculty();
      } else {
        alert(`Error: ${result.error || 'Failed to add faculty'}`);
      }
    } catch (error) {
      alert(`Network Error: Ensure your Flask server is running.`);
    }
  };

  const handleAddClick = () => {
    setFormData({ ...formData, faculty_id: generateFacultyId() });
    setShowModal(true);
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

  const buildFacultyPayloadRows = (rows) => rows.map((row) => ({
    faculty_id: row.facultyid || row.faculty_id,
    First_name: row.firstname || row.first_name,
    Last_name: row.lastname || row.last_name,
    email: row.email,
    department: row.department,
    designation: row.designation
  }));

  const downloadFacultyTemplate = () => {
    const csv = [
      'faculty_id,First_name,Last_name,email,department,designation',
      'FAC1001,Rahul,Verma,rahul.verma@example.com,Computer,Assistant Professor'
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'faculty_bulk_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFacultyBulkUpload = async () => {
    if (!facultyBulkFile) {
      alert('Please choose a CSV file first.');
      return;
    }

    setUploadingBulk(true);
    setBulkUploadResult(null);
    try {
      const text = await facultyBulkFile.text();
      const parsedRows = parseCsvText(text);
      const payloadRows = buildFacultyPayloadRows(parsedRows);
      const response = await fetch('http://127.0.0.1:5000/faculty/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ faculty: payloadRows })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Bulk upload failed');
      }

      setBulkUploadResult(data);
      setFacultyBulkFile(null);
      await fetchFaculty();
    } catch (error) {
      console.error('Faculty bulk upload error:', error);
      alert(error.message || 'Failed to process bulk upload.');
    } finally {
      setUploadingBulk(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto text-white p-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Faculty Management</h2>
        <button onClick={handleAddClick} className="bg-yellow-500 text-black px-6 py-2 rounded-lg font-bold hover:bg-yellow-400">
          Add New Faculty
        </button>
      </div>

      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl mb-8">
        <div className="p-6 border-b border-slate-700 bg-slate-800/20">
          <h3 className="font-bold text-white text-lg">Staff Bulk Upload</h3>
          <p className="text-slate-500 text-sm mt-1">Required columns: faculty_id, First_name, Last_name, email, department, designation</p>
        </div>
        <div className="p-6">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFacultyBulkFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-700 file:text-slate-200 hover:file:bg-slate-600 mb-3"
          />
          {facultyBulkFile && (
            <p className="text-xs text-slate-500 mb-3">Selected: {facultyBulkFile.name}</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleFacultyBulkUpload}
              disabled={uploadingBulk}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              <Upload size={16} />
              {uploadingBulk ? 'Uploading...' : 'Upload Staff'}
            </button>
            <button
              onClick={downloadFacultyTemplate}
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
                    <tr key={`${row.row}-${row.faculty_id || 'na'}`}>
                      <td className="px-4 py-2">{row.row}</td>
                      <td className={`px-4 py-2 font-semibold ${row.success ? 'text-green-400' : 'text-red-400'}`}>
                        {row.success ? 'Success' : 'Failed'}
                      </td>
                      <td className="px-4 py-2 text-xs">
                        {row.success ? `Username: ${row.generated_username}, Credentials emailed` : row.error}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="bg-slate-800/40 rounded-2xl border border-slate-700 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-900/50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Designation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {/* Added optional chaining and empty state check */}
            {faculty.length > 0 ? (
              faculty.map((f, i) => (
                <tr key={i} className="hover:bg-slate-700/30">
                  <td className="px-6 py-4 font-mono text-slate-500">{f.faculty_id}</td>
                  <td className="px-6 py-4 font-bold">{f.First_name} {f.Last_name}</td>
                  <td className="px-6 py-4 text-slate-400">{f.email}</td>
                  <td className="px-6 py-4">{f.department}</td>
                  <td className="px-6 py-4 text-yellow-500">{f.designation}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-6 py-10 text-center text-slate-500">
                  {loading ? 'Loading faculty data...' : 'No faculty members found.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 p-8 rounded-2xl border border-slate-700 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Add Faculty Member</h3>
            
            <div className="mb-4 p-3 bg-slate-800 rounded border border-slate-600">
              <label className="block text-sm text-slate-400 mb-1">Faculty ID (Login ID)</label>
              <p className="text-lg font-mono font-bold text-yellow-500">{formData.faculty_id}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-2">
                <input type="text" placeholder="First Name" className="w-1/2 bg-slate-800 p-3 rounded border border-slate-700 focus:border-yellow-500 outline-none" onChange={e => setFormData({...formData, First_name: e.target.value})} required />
                <input type="text" placeholder="Last Name" className="w-1/2 bg-slate-800 p-3 rounded border border-slate-700 focus:border-yellow-500 outline-none" onChange={e => setFormData({...formData, Last_name: e.target.value})} required />
              </div>
              <input type="email" placeholder="Email" className="w-full bg-slate-800 p-3 rounded border border-slate-700 focus:border-yellow-500 outline-none" onChange={e => setFormData({...formData, email: e.target.value})} required />
              <select
                className="w-full bg-slate-800 p-3 rounded border border-slate-700 focus:border-yellow-500 outline-none"
                value={formData.department}
                onChange={e => setFormData({ ...formData, department: e.target.value })}
                required
              >
                <option value="" disabled>Select Department</option>
                <option value="Computer">Computer</option>
                <option value="Management">Management</option>
                <option value="English">English</option>
                <option value="Commerce">Commerce</option>
                <option value="Animation">Animation</option>
              </select>
              <input type="text" placeholder="Designation" className="w-full bg-slate-800 p-3 rounded border border-slate-700 focus:border-yellow-500 outline-none" onChange={e => setFormData({...formData, designation: e.target.value})} required />
              
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-green-600 py-3 rounded-lg font-bold hover:bg-green-500 transition-colors">Save Record</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-700 py-3 rounded-lg font-bold hover:bg-slate-600 transition-colors">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyManagement;
