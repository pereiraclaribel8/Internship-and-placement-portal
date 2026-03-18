import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, Loader2, PlusCircle, Pencil } from "lucide-react";

const StudentInternship = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      setError("User not found. Please log in again.");
      return;
    }

    const fetchInternships = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`http://localhost:5000/api/student/internships/${user.id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch internships");
        }

        setInternships(Array.isArray(data) ? data : data.internships || []);
      } catch (err) {
        setError(err.message || "Failed to fetch internships");
      } finally {
        setLoading(false);
      }
    };

    fetchInternships();
  }, [location.pathname, user?.id]);

  return (
    <div className="space-y-6 text-white">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">My Internships</h1>

        <button
          onClick={() => navigate("/student/internship/add")}
          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg font-bold shadow"
        >
          <PlusCircle size={18} /> Add Internship
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-slate-300">
          <Loader2 className="animate-spin" size={18} /> Loading internships...
        </div>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : internships.length === 0 ? (
        <p className="text-slate-400">No internship records yet.</p>
      ) : (
        <div className="bg-[#1C2B40] rounded-xl overflow-hidden shadow-2xl border border-slate-700">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#273A50] text-yellow-500">
              <tr>
                <th className="p-4 uppercase text-xs font-bold tracking-wider">Company</th>
                <th className="p-4 uppercase text-xs font-bold tracking-wider">Role</th>
                <th className="p-4 uppercase text-xs font-bold tracking-wider">Duration</th>
                <th className="p-4 uppercase text-xs font-bold tracking-wider">Stipend</th>
                <th className="p-4 uppercase text-xs font-bold tracking-wider">Verification</th>
                <th className="p-4 uppercase text-xs font-bold tracking-wider">Certificate</th>
                <th className="p-4 uppercase text-xs font-bold tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700 text-slate-300">
              {internships.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="p-4 font-medium">{item.company_name || "N/A"}</td>
                  <td className="p-4">{item.role || "N/A"}</td>
                  <td className="p-4">{item.duration || "N/A"}</td>
                  <td className="p-4">{item.stipend ? `Rs. ${item.stipend}` : "N/A"}</td>
                  <td className="p-4">{item.verification_status || "Pending"}</td>
                  <td className="p-4">
                    {item.certificate ? (
                      <a
                        href={`http://localhost:5000${item.certificate}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 underline"
                      >
                        <Eye size={16} /> View
                      </a>
                    ) : (
                      <span className="text-slate-500">N/A</span>
                    )}
                    {item.verification_status === 'Not Verified' && item.rejection_reason && (
                      <p className="text-xs text-red-400 mt-2 max-w-xs">{item.rejection_reason}</p>
                    )}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => navigate(`/student/internship/edit/${item.id}`)}
                      className="inline-flex items-center gap-1 text-yellow-400 hover:text-yellow-300 underline"
                    >
                      <Pencil size={14} /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StudentInternship;
