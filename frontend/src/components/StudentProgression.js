import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { PlusCircle, Loader2, X, Eye, Pencil } from "lucide-react";

const StudentProgression = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProgression, setSelectedProgression] = useState(null);
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchProgression = () => {
    setLoading(true);
    fetch(`http://localhost:5000/api/student/progression/${user.id}`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          setData(resData.progression || []);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchProgression();
  }, [location.pathname, user.id]);

  const getCategoryDisplayName = (category) => {
    const names = {
      'placement': 'Placement',
      'higher_studies': 'Higher Studies',
      'competitive_exam': 'Competitive Exam',
      'entrepreneurship': 'Entrepreneurship'
    };
    return names[category] || category;
  };

  const getStatusColor = (status) => {
    const colors = {
      'Accepted': 'bg-green-500/20 text-green-400',
      'Joined': 'bg-blue-500/20 text-blue-400',
      'Offered': 'bg-yellow-500/20 text-yellow-400',
      'Confirmed': 'bg-green-500/20 text-green-400',
      'Provisional': 'bg-yellow-500/20 text-yellow-400',
      'Qualified': 'bg-green-500/20 text-green-400',
      'Not Qualified': 'bg-red-500/20 text-red-400',
      'Awaiting Result': 'bg-yellow-500/20 text-yellow-400',
      'Active': 'bg-green-500/20 text-green-400',
      'Incubated': 'bg-blue-500/20 text-blue-400',
      'Registered': 'bg-yellow-500/20 text-yellow-400'
    };
    return colors[status] || 'bg-gray-500/20 text-gray-400';
  };

  const renderDetails = () => {
    if (!selectedProgression) return null;
    
    const { details, category } = selectedProgression;
    
    if (category === 'placement') {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400">Company Name</label>
              <p className="text-white font-medium">{details.company_name}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Designation</label>
              <p className="text-white font-medium">{details.designation}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Package (LPA)</label>
              <p className="text-white font-medium">{details.package}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Location</label>
              <p className="text-white font-medium">{details.location}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Joining Date</label>
              <p className="text-white font-medium">{details.joining_date}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Status</label>
              <p className="text-white font-medium">{details.status}</p>
            </div>
          </div>
          {details.offer_letter && (
            <div className="mt-4">
              <label className="text-sm text-slate-400 block mb-2">Offer Letter</label>
              <a 
                href={`http://localhost:5000${details.offer_letter}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-yellow-500 hover:text-yellow-400"
              >
                <Eye size={18} /> View Offer Letter
              </a>
            </div>
          )}
        </div>
      );
    } else if (category === 'higher_studies') {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400">University Name</label>
              <p className="text-white font-medium">{details.university_name}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Program Name</label>
              <p className="text-white font-medium">{details.program_name}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Program Type</label>
              <p className="text-white font-medium">{details.program_type}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Field of Study</label>
              <p className="text-white font-medium">{details.field}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Admission Status</label>
              <p className="text-white font-medium">{details.admission_status}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Admission Date</label>
              <p className="text-white font-medium">{details.admission_date}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Joining Date</label>
              <p className="text-white font-medium">{details.joining_date}</p>
            </div>
          </div>
          {details.admission_letter && (
            <div className="mt-4">
              <label className="text-sm text-slate-400 block mb-2">Admission Letter</label>
              <a 
                href={`http://localhost:5000${details.admission_letter}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-yellow-500 hover:text-yellow-400"
              >
                <Eye size={18} /> View Admission Letter
              </a>
            </div>
          )}
        </div>
      );
    } else if (category === 'competitive_exam') {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400">Exam Name</label>
              <p className="text-white font-medium">{details.exam_name}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Exam Type</label>
              <p className="text-white font-medium">{details.exam_type}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Score</label>
              <p className="text-white font-medium">{details.score}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Status</label>
              <p className="text-white font-medium">{details.status}</p>
            </div>
          </div>
          {details.result && (
            <div className="mt-4">
              <label className="text-sm text-slate-400 block mb-2">Result/Scorecard</label>
              <a 
                href={`http://localhost:5000${details.result}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-yellow-500 hover:text-yellow-400"
              >
                <Eye size={18} /> View Result
              </a>
            </div>
          )}
        </div>
      );
    } else if (category === 'entrepreneurship') {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400">Startup Name</label>
              <p className="text-white font-medium">{details.startup_name}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Industry</label>
              <p className="text-white font-medium">{details.industry}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Website</label>
              <p className="text-white font-medium">{details.website}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Founding Year</label>
              <p className="text-white font-medium">{details.founding_year}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Status</label>
              <p className="text-white font-medium">{details.status}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Email</label>
              <p className="text-white font-medium">{details.email}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400">Phone</label>
              <p className="text-white font-medium">{details.phone}</p>
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-400">Description</label>
            <p className="text-white font-medium">{details.description}</p>
          </div>
          {details.certificate && (
            <div className="mt-4">
              <label className="text-sm text-slate-400 block mb-2">Registration Certificate</label>
              <a 
                href={`http://localhost:5000${details.certificate}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-yellow-500 hover:text-yellow-400"
              >
                <Eye size={18} /> View Certificate
              </a>
            </div>
          )}
        </div>
      );
    }
    
    return <p className="text-white">No details available</p>;
  };

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin text-yellow-500" size={48} /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-yellow-500">Your Progression List</h1>
        <button 
          onClick={() => navigate("/student/progression/add")}
          className="flex items-center gap-2 bg-yellow-500 text-slate-900 px-4 py-2 rounded-lg font-bold hover:bg-yellow-600 transition-colors"
        >
          <PlusCircle size={20} /> Add New
        </button>
      </div>

      <div className="bg-[#1C2B40] rounded-xl overflow-hidden shadow-2xl border border-slate-700">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#273A50] text-yellow-500">
            <tr>
              <th className="p-4 uppercase text-xs font-bold tracking-wider">Type</th>
              <th className="p-4 uppercase text-xs font-bold tracking-wider">Status</th>
              <th className="p-4 uppercase text-xs font-bold tracking-wider">Verification</th>
              <th className="p-4 uppercase text-xs font-bold tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700 text-slate-300">
            {data.length > 0 ? (
              data.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="p-4 font-medium">{getCategoryDisplayName(item.category)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-md text-sm ${getStatusColor(item.status)}`}>
                      {item.status || "Pending"}
                    </span>
                  </td>
                  <td className="p-4">
                    <p>{item.verification_status || "Pending"}</p>
                    {item.verification_status === "Not Verified" && item.rejection_reason && (
                      <p className="text-xs text-red-400 mt-1 max-w-xs">{item.rejection_reason}</p>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setSelectedProgression(item)}
                        className="text-blue-400 hover:text-blue-300 underline flex items-center gap-1"
                      >
                        <Eye size={16} /> View Details
                      </button>
                      <button
                        onClick={() => navigate(`/student/progression/edit/${item.id}`, { state: { progression: item } })}
                        className="text-yellow-400 hover:text-yellow-300 underline flex items-center gap-1"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-6 text-center text-slate-400">
                  No progression records found. Click <span className="text-yellow-500 font-semibold">Add New</span> to create your first entry.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View Details Modal */}
      {selectedProgression && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1C2B40] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-700">
              <h2 className="text-xl font-bold text-yellow-500">
                {getCategoryDisplayName(selectedProgression.category)} Details
              </h2>
              <button 
                onClick={() => setSelectedProgression(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              {renderDetails()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProgression;
