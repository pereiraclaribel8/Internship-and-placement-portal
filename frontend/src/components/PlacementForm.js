import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, ArrowLeft, Save } from "lucide-react";

const PlacementForm = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  
  const [formData, setFormData] = useState({
    company_name: "",
    designation: "",
    package: "",
    location: "",
    joining_date: "",
    status: "Offered"
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/student/progression/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          category: "placement",
          details: formData // This goes into the path_details JSON column in models.py
        }),
      });

      const data = await response.json();
      if (data.success) {
        alert("Placement details saved successfully!");
        navigate("/student/progression");
      }
    } catch (error) {
      console.error("Error saving placement:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white p-8">
      <div className="max-w-2xl mx-auto">
        <button 
          onClick={() => navigate("/student/progression")}
          className="flex items-center gap-2 text-slate-400 hover:text-yellow-500 mb-8 transition-colors"
        >
          <ArrowLeft size={20} /> Back to Selection
        </button>

        <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-8 shadow-xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
              <Briefcase size={32} />
            </div>
            <h1 className="text-3xl font-bold">Placement Details</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Company Name</label>
                <input
                  required
                  type="text"
                  className="w-full bg-[#020617] border border-slate-700 rounded-xl px-4 py-3 focus:border-yellow-500 outline-none transition-all"
                  placeholder="e.g. Google"
                  onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Designation</label>
                <input
                  required
                  type="text"
                  className="w-full bg-[#020617] border border-slate-700 rounded-xl px-4 py-3 focus:border-yellow-500 outline-none transition-all"
                  placeholder="e.g. Software Engineer"
                  onChange={(e) => setFormData({...formData, designation: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Package (LPA)</label>
                <input
                  required
                  type="number"
                  step="0.1"
                  className="w-full bg-[#020617] border border-slate-700 rounded-xl px-4 py-3 focus:border-yellow-500 outline-none transition-all"
                  placeholder="e.g. 12.5"
                  onChange={(e) => setFormData({...formData, package: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Location</label>
                <input
                  required
                  type="text"
                  className="w-full bg-[#020617] border border-slate-700 rounded-xl px-4 py-3 focus:border-yellow-500 outline-none transition-all"
                  placeholder="e.g. Bangalore"
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Joining Date</label>
              <input
                required
                type="date"
                className="w-full bg-[#020617] border border-slate-700 rounded-xl px-4 py-3 focus:border-yellow-500 outline-none transition-all text-white"
                onChange={(e) => setFormData({...formData, joining_date: e.target.value})}
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-yellow-500/20"
            >
              <Save size={20} /> Save Placement Details
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PlacementForm;