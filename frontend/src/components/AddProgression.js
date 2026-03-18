import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";

const AddProgression = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { itemId } = useParams();
  const [type, setType] = useState("");
  const [details, setDetails] = useState({});
  const user = JSON.parse(localStorage.getItem("user"));
  const isEditMode = Boolean(itemId);

  useEffect(() => {
    if (!isEditMode) return;
    const progression = location.state?.progression;
    if (!progression) {
      navigate("/student/progression");
      return;
    }

    const typeMap = {
      placement: "Placement",
      higher_studies: "Higher Studies",
      competitive_exam: "Competitive Exam",
      entrepreneurship: "Entrepreneurship",
    };
    setType(typeMap[progression.category] || "");
    setDetails(progression.details || {});
  }, [isEditMode, location.state, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("user_id", user.id);
    formData.append("category", type.toLowerCase().replace(" ", "_"));

    Object.keys(details).forEach((key) => {
      formData.append(key, details[key]);
    });

    try {
      if (isEditMode) formData.append("item_id", itemId);

      const response = await fetch(isEditMode ? "http://127.0.0.1:5000/api/student/progression/update" : "http://127.0.0.1:5000/api/student/progression/submit", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        alert(`${type} details ${isEditMode ? "updated" : "added"} successfully!`);
        navigate("/student/progression");
      } else {
        const err = await response.json();
        alert("Error: " + err.error);
      }
    } catch (error) {
      console.error("Submission failed:", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <button 
        onClick={() => navigate("/student/progression")} 
        className="flex items-center text-slate-400 mb-4 hover:text-white transition-colors"
      >
        <ArrowLeft className="mr-2" size={18} /> Back
      </button>

      <form onSubmit={handleSubmit} className="bg-[#1C2B40] p-8 rounded-2xl shadow-2xl space-y-6">
        <h2 className="text-2xl font-bold text-yellow-500">{isEditMode ? "Edit Progression" : "Add New Progression"}</h2>
        
        <div>
          <label className="text-slate-400 block mb-2">Select Pathway</label>
          <select 
            className="w-full bg-[#273A50] border border-slate-600 rounded-lg p-3 text-white outline-none focus:border-yellow-500"
            onChange={(e) => { setType(e.target.value); setDetails({}); }}
            value={type}
            required
          >
            <option value="">-- Choose Type --</option>
            <option value="Placement">Placement</option>
            <option value="Higher Studies">Higher Studies</option>
            <option value="Competitive Exam">Competitive Exam</option>
            <option value="Entrepreneurship">Entrepreneurship (Startup)</option>
          </select>
        </div>

        {/* 1. PLACEMENT FIELDS */}
        {type === "Placement" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
            <input placeholder="Company Name" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.company_name || ""}
                   onChange={(e) => setDetails({...details, company_name: e.target.value})} required />
            <input placeholder="Designation" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.designation || ""}
                   onChange={(e) => setDetails({...details, designation: e.target.value})} required />
            <input type="number" step="0.01" placeholder="Package (LPA)" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.package || ""}
                   onChange={(e) => setDetails({...details, package: e.target.value})} required />
            <input placeholder="Location" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.location || ""}
                   onChange={(e) => setDetails({...details, location: e.target.value})} required />
            <div className="flex flex-col">
              <label className="text-xs text-slate-400 mb-1">Joining Date</label>
              <input type="date" className="bg-[#273A50] p-3 rounded-lg text-white" 
                     value={details.joining_date || ""}
                     onChange={(e) => setDetails({...details, joining_date: e.target.value})} required />
            </div>
            <select className="bg-[#273A50] p-3 rounded-lg text-white" value={details.status || ""}
                    onChange={(e) => setDetails({...details, status: e.target.value})} required>
              <option value="">-- Status --</option>
              <option value="Accepted">Accepted</option>
              <option value="Joined">Joined</option>
            </select>
            <div className="md:col-span-2">
              <label className="text-sm text-slate-400 block mb-1">Offer Letter</label>
              <input type="file" className="text-white text-sm" onChange={(e) => setDetails({...details, offer_letter: e.target.files[0]})} />
            </div>
          </div>
        )}

        {/* 2. HIGHER STUDIES FIELDS */}
        {type === "Higher Studies" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
            <input placeholder="University Name" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.university_name || ""}
                   onChange={(e) => setDetails({...details, university_name: e.target.value})} required />
            <input placeholder="Program Name" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.program_name || ""}
                   onChange={(e) => setDetails({...details, program_name: e.target.value})} required />
            <select className="bg-[#273A50] p-3 rounded-lg text-white" value={details.program_type || ""}
                    onChange={(e) => setDetails({...details, program_type: e.target.value})} required>
              <option value="">-- Program Type --</option>
              <option value="Masters">Masters</option>
              <option value="PhD">PhD</option>
              <option value="MBA">MBA</option>
            </select>
            <input placeholder="Field of Study" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.field || ""}
                   onChange={(e) => setDetails({...details, field: e.target.value})} required />
            <select className="bg-[#273A50] p-3 rounded-lg text-white" value={details.admission_status || ""}
                    onChange={(e) => setDetails({...details, admission_status: e.target.value})} required>
              <option value="">-- Admission Status --</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Provisional">Provisional</option>
            </select>
            <div className="flex flex-col">
              <label className="text-xs text-slate-400 mb-1">Admission Date</label>
              <input type="date" className="bg-[#273A50] p-3 rounded-lg text-white" 
                     value={details.admission_date || ""}
                     onChange={(e) => setDetails({...details, admission_date: e.target.value})} required />
            </div>
            <div className="flex flex-col">
              <label className="text-xs text-slate-400 mb-1">Joining Date</label>
              <input type="date" className="bg-[#273A50] p-3 rounded-lg text-white" 
                     value={details.joining_date || ""}
                     onChange={(e) => setDetails({...details, joining_date: e.target.value})} required />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-slate-400 block mb-1">Admission Letter</label>
              <input type="file" className="text-white text-sm" onChange={(e) => setDetails({...details, admission_letter: e.target.files[0]})} required={!isEditMode} />
            </div>
          </div>
        )}

        {/* 3. COMPETITIVE EXAM FIELDS */}
        {type === "Competitive Exam" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
            <input placeholder="Exam Name (e.g., GATE, GRE)" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.exam_name || ""}
                   onChange={(e) => setDetails({...details, exam_name: e.target.value})} required />
            <select className="bg-[#273A50] p-3 rounded-lg text-white" value={details.exam_type || ""}
                    onChange={(e) => setDetails({...details, exam_type: e.target.value})} required>
              <option value="">-- Exam Type --</option>
              <option value="National">National</option>
              <option value="International">International</option>
              <option value="State">State</option>
            </select>
            <input type="number" placeholder="Score Obtained" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.score || ""}
                   onChange={(e) => setDetails({...details, score: e.target.value})} required />
            <select className="bg-[#273A50] p-3 rounded-lg text-white" value={details.status || ""}
                    onChange={(e) => setDetails({...details, status: e.target.value})} required>
              <option value="">-- Status --</option>
              <option value="Qualified">Qualified</option>
              <option value="Awaiting Result">Awaiting Result</option>
              <option value="Not Qualified">Not Qualified</option>
            </select>
            <div className="md:col-span-2">
              <label className="text-sm text-slate-400 block mb-1">Result (Scorecard/Document)</label>
              <input type="file" className="text-white text-sm" onChange={(e) => setDetails({...details, result_file: e.target.files[0]})} required={!isEditMode} />
            </div>
          </div>
        )}

        {/* 4. ENTREPRENEURSHIP (STARTUP) FIELDS */}
        {type === "Entrepreneurship" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
            <input placeholder="Startup Name" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.startup_name || ""}
                   onChange={(e) => setDetails({...details, startup_name: e.target.value})} required />
            <input placeholder="Industry Sector" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.industry || ""}
                   onChange={(e) => setDetails({...details, industry: e.target.value})} required />
            <input placeholder="Official Website" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.website || ""}
                   onChange={(e) => setDetails({...details, website: e.target.value})} required />
            <input type="number" placeholder="Founding Year" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.founding_year || ""}
                   onChange={(e) => setDetails({...details, founding_year: e.target.value})} required />
            <input type="email" placeholder="Official Email" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.email || ""}
                   onChange={(e) => setDetails({...details, email: e.target.value})} required />
            <input placeholder="Official Contact Phone" className="bg-[#273A50] p-3 rounded-lg text-white" 
                   value={details.phone || ""}
                   onChange={(e) => setDetails({...details, phone: e.target.value})} required />
            <select className="bg-[#273A50] p-3 rounded-lg text-white" value={details.status || ""}
                    onChange={(e) => setDetails({...details, status: e.target.value})} required>
              <option value="">-- Operational Status --</option>
              <option value="Active">Active</option>
              <option value="Incubated">Incubated</option>
              <option value="Registered">Registered</option>
            </select>
            <textarea placeholder="Brief Description" className="bg-[#273A50] p-3 rounded-lg text-white md:col-span-1" value={details.description || ""}
                      onChange={(e) => setDetails({...details, description: e.target.value})} required />
            <div className="md:col-span-2">
              <label className="text-sm text-slate-400 block mb-1">Registration Certificate / Document</label>
              <input type="file" className="text-white text-sm" onChange={(e) => setDetails({...details, certificate_file: e.target.files[0]})} required={!isEditMode} />
            </div>
          </div>
        )}

        <button 
          type="submit" 
          disabled={!type} 
          className="w-full bg-yellow-500 py-3 rounded-lg font-bold text-slate-900 hover:bg-yellow-600 disabled:opacity-50 flex justify-center items-center gap-2 transition-transform active:scale-95"
        >
          <Save size={20} /> {isEditMode ? "Update Progression" : "Submit Progression"}
        </button>
      </form>
    </div>
  );
};

export default AddProgression;
