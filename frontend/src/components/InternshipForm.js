import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:5000"; // Change if needed

export default function InternshipForm() {
    const studentId = localStorage.getItem("std_id"); // Replace with your login storage key
    const [loading, setLoading] = useState(true);
    const [existing, setExisting] = useState(null);

    const [form, setForm] = useState({
        Company_name: "",
        Role: "",
        Duration: "",
        Stipend: "",
        Start_date: "",
        Certificate: null
    });

    const [preview, setPreview] = useState(null);

    // Fetch internship details if exist
    useEffect(() => {
        axios.get(`${API_BASE}/api/internship/${studentId}`)
            .then(res => {
                setExisting(res.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [studentId]);

    // Update form
    const handleChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Handle File Upload
    const handleFileChange = e => {
        const file = e.target.files[0];
        setForm({ ...form, Certificate: file });

        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    // Submit Form
    const handleSubmit = async (e) => {
        e.preventDefault();

        const fd = new FormData();
        fd.append("Std_id", studentId);
        fd.append("Company_name", form.Company_name);
        fd.append("Role", form.Role);
        fd.append("Duration", form.Duration);
        fd.append("Stipend", form.Stipend);
        fd.append("Start_date", form.Start_date);
        if (form.Certificate) fd.append("Certificate", form.Certificate);

        try {
            await axios.post(`${API_BASE}/api/internship`, fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            alert("Internship details submitted successfully!");
            window.location.reload();
        } catch (err) {
            alert("Error submitting internship details.");
        }
    };

    if (loading) return <p>Loading...</p>;

    // If internship already exists → show details
    if (existing) {
        return (
            <div className="max-w-xl mx-auto mt-10 p-6 shadow rounded bg-white">
                <h2 className="text-2xl font-bold mb-4">Your Internship Details</h2>

                <p><strong>Company:</strong> {existing.Company_name}</p>
                <p><strong>Role:</strong> {existing.Role}</p>
                <p><strong>Duration:</strong> {existing.Duration}</p>
                <p><strong>Stipend:</strong> {existing.Stipend}</p>
                <p><strong>Start Date:</strong> {existing.Start_date}</p>

                {existing.Certificate ? (
                    <a
                        href={`${API_BASE}/uploads/internship_certificates/${existing.Certificate}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline mt-3 inline-block"
                    >
                        View Certificate
                    </a>
                ) : (
                    <p>No Certificate Uploaded</p>
                )}
            </div>
        );
    }

    // No internship → show form
    return (
        <div className="max-w-xl mx-auto mt-10 p-6 shadow rounded bg-white">
            <h2 className="text-2xl font-bold mb-4">Enter Your Internship Details</h2>
            
            <form onSubmit={handleSubmit}>

                <label className="font-semibold">Company Name</label>
                <input
                    type="text"
                    name="Company_name"
                    className="w-full border p-2 mb-3 rounded"
                    onChange={handleChange}
                    required
                />

                <label className="font-semibold">Role</label>
                <input
                    type="text"
                    name="Role"
                    className="w-full border p-2 mb-3 rounded"
                    onChange={handleChange}
                    required
                />

                <label className="font-semibold">Duration</label>
                <input
                    type="text"
                    name="Duration"
                    className="w-full border p-2 mb-3 rounded"
                    onChange={handleChange}
                    required
                />

                <label className="font-semibold">Stipend</label>
                <input
                    type="number"
                    name="Stipend"
                    className="w-full border p-2 mb-3 rounded"
                    onChange={handleChange}
                    required
                />

                <label className="font-semibold">Start Date</label>
                <input
                    type="date"
                    name="Start_date"
                    className="w-full border p-2 mb-3 rounded"
                    onChange={handleChange}
                    required
                />

                <label className="font-semibold">Certificate (PDF/JPG/PNG)</label>
                <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="w-full mb-3"
                    onChange={handleFileChange}
                />

                {preview && (
                    <div className="mb-4">
                        <p className="font-semibold">Preview:</p>
                        <img src={preview} alt="Certificate Preview" className="h-40 border rounded" />
                    </div>
                )}

                <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                    Submit
                </button>
            </form>
        </div>
    );
}
