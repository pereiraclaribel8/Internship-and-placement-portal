import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const AddInternship = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [form, setForm] = useState({
    company_name: "",
    role: "",
    start_date: "",
    end_date: "",
    stipend: "",
    description: "",
  });

  const [certificate, setCertificate] = useState(null);
  const [existingCertificate, setExistingCertificate] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isEditMode) return;

    const loadInternship = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const res = await axios.get(`http://127.0.0.1:5000/api/student/internship/${id}`, {
          params: { user_id: user?.id }
        });
        const data = res.data || {};
        setForm({
          company_name: data.company_name || "",
          role: data.role || "",
          start_date: data.start_date || "",
          end_date: data.start_date || "",
          stipend: data.stipend || "",
          description: "",
        });
        setExistingCertificate(data.certificate || "");
      } catch (err) {
        alert(err.response?.data?.error || "Failed to load internship details");
        navigate("/student/internship");
      }
    };

    loadInternship();
  }, [id, isEditMode, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isEditMode && !certificate) {
      alert("Please upload your internship certificate!");
      return;
    }

    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const formData = new FormData();

      formData.append("student_id", user.id);
      formData.append("company_name", form.company_name);
      formData.append("role", form.role);
      formData.append("start_date", form.start_date);
      formData.append("end_date", form.end_date);
      formData.append("stipend", form.stipend);
      formData.append("description", form.description);
      formData.append("certificate", certificate);

      await axios({
        method: isEditMode ? "put" : "post",
        url: isEditMode ? `http://127.0.0.1:5000/api/internship/${id}` : "http://127.0.0.1:5000/api/internship/add",
        data: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert(`Internship ${isEditMode ? "updated" : "added"} successfully!`);
      navigate("/student/internship");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Error submitting internship. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-white max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">{isEditMode ? "Edit Internship" : "Add Internship"}</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 p-6 rounded-xl shadow-lg"
      >
        {/* Company Name */}
        <label className="block mb-3">
          <p className="font-semibold">Company Name</p>
          <input
            type="text"
            name="company_name"
            value={form.company_name}
            onChange={handleChange}
            required
            className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-600"
          />
        </label>

        {/* Role */}
        <label className="block mb-3">
          <p className="font-semibold">Role / Position</p>
          <input
            type="text"
            name="role"
            value={form.role}
            onChange={handleChange}
            required
            className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-600"
          />
        </label>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <label className="block mb-3">
            <p className="font-semibold">Start Date</p>
            <input
              type="date"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
              required
              className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-600"
            />
          </label>

          <label className="block mb-3">
            <p className="font-semibold">End Date</p>
            <input
              type="date"
              name="end_date"
              value={form.end_date}
              onChange={handleChange}
              required
              className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-600"
            />
          </label>
        </div>

        {/* Stipend */}
        <label className="block mb-3">
          <p className="font-semibold">Stipend (₹)</p>
          <input
            type="number"
            name="stipend"
            value={form.stipend}
            onChange={handleChange}
            className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-600"
          />
        </label>

        {/* Description */}
        <label className="block mb-3">
          <p className="font-semibold">Description</p>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="4"
            className="w-full mt-1 p-2 rounded bg-slate-800 border border-slate-600"
          ></textarea>
        </label>

        {/* Certificate Upload */}
        <label className="block mb-4">
          <p className="font-semibold">Certificate (PDF/JPG/PNG){isEditMode ? " - upload only if changing file" : ""}</p>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setCertificate(e.target.files[0])}
            required={!isEditMode}
            className="mt-1"
          />
          {isEditMode && existingCertificate && (
            <a
              href={`http://localhost:5000${existingCertificate}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-2 text-blue-400 underline"
            >
              View current certificate
            </a>
          )}
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg font-bold"
        >
          {loading ? "Submitting..." : isEditMode ? "Update Internship" : "Submit Internship"}
        </button>
      </form>
    </div>
  );
};

export default AddInternship;
