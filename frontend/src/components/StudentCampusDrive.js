import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Building2, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ApplyDriveModal from './ApplyDriveModal';

const StudentCampusDrive = () => {
    const navigate = useNavigate();
    const [drives, setDrives] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [applyModalDrive, setApplyModalDrive] = useState(null);
    
    const user = JSON.parse(localStorage.getItem("user"));
    // Main Login returns profile_id for students; some flows use std_id
    const stdId = user?.std_id ?? user?.profile_id;

    const fetchDrives = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/student/drives/all');
            setDrives(res.data);
        } catch (err) {
            console.error("Error fetching drives:", err);
        }
    };

    const fetchApplications = async () => {
        if (!stdId) return;
        try {
            const res = await axios.get(`http://localhost:5000/api/student/applications/${stdId}`);
            setApplications(res.data);
        } catch (err) {
            console.error("Error fetching applications:", err);
        }
    };

    useEffect(() => {
        const guardAccess = async () => {
            try {
                if (!user?.id) return;
                const res = await axios.get(`http://localhost:5000/api/student/profile/${user.id}`);
                const type = String(res.data?.student_type || '').toLowerCase();
                if (type !== 'final_year') {
                    navigate('/student/dashboard', { replace: true });
                }
            } catch (_) {}
        };
        guardAccess();
    }, [navigate, user?.id]);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            await fetchDrives();
            if (stdId) await fetchApplications();
            setLoading(false);
        };
        loadData();
    }, [stdId]);

    const refreshApplications = () => {
        fetchApplications();
    };

    if (loading) return <div className="text-white p-8">Loading Campus Drives...</div>;

    return (
        <div className="space-y-10 animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white">Campus Drives</h1>
                    <p className="text-slate-400 mt-1 text-sm">Opportunities tailored for your career path.</p>
                </div>
            </div>

            {/* Active Drives Grid */}
            <section>
                <h2 className="text-lg font-semibold text-yellow-500 mb-4 flex items-center gap-2">
                    <Building2 size={20} /> Open Opportunities
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {drives.length > 0 ? drives.map((drive) => {
                        const isApplied = applications.some(app => app.drive_id === drive.drive_id);
                        
                        return (
                            <div key={drive.drive_id} className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl hover:bg-slate-800/40 transition-all border-l-4 border-l-yellow-500">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-white font-bold text-xl leading-tight">{drive.company_name}</h3>
                                        <p className="text-yellow-500/80 text-sm font-medium mt-1 uppercase tracking-wider">{drive.role}</p>
                                    </div>
                                </div>
                                
                                <div className="space-y-2 mb-6">
                                    <p className="text-slate-400 text-sm line-clamp-2 italic">
                                        Eligibility: {drive.eligibility || "Open to all batches"}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Deadline: <span className="text-slate-300">{drive.last_date}</span>
                                    </p>
                                </div>

                                <button 
                                    type="button"
                                    disabled={isApplied}
                                    onClick={() => !isApplied && setApplyModalDrive(drive)}
                                    className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
                                        isApplied 
                                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                                        : 'bg-yellow-500 text-slate-900 hover:bg-yellow-400 active:scale-95'
                                    }`}
                                >
                                    {isApplied ? 'Application Submitted' : 'Apply Now'}
                                </button>
                            </div>
                        );
                    }) : (
                        <p className="text-slate-500 italic">No active drives posted yet.</p>
                    )}
                </div>
            </section>

            {/* Application History Table */}
            <section>
                <h2 className="text-lg font-semibold text-slate-300 mb-4">Track Your Status</h2>
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-sm">
                    <table className="w-full text-left">
                        <thead className="bg-slate-800/50 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                            <tr>
                                <th className="p-5">Company</th>
                                <th className="p-5">Applied Date</th>
                                <th className="p-5">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {applications.length > 0 ? applications.map((app) => (
                                <tr key={app.app_id} className="border-t border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                                    <td className="p-5">
                                        <p className="font-bold text-white">{app.company_name}</p>
                                        <p className="text-xs text-slate-500">{app.role}</p>
                                    </td>
                                    <td className="p-5 text-slate-400">
                                        {new Date(app.applied_on).toLocaleDateString()}
                                    </td>
                                    <td className="p-5">
                                        <div className={`flex items-center gap-2 font-black uppercase text-[10px] px-3 py-1 rounded-full w-fit ${
                                            app.status === 'Approved' ? 'bg-green-500/10 text-green-500' : 
                                            app.status === 'Rejected' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'
                                        }`}>
                                            {app.status === 'Approved' ? <CheckCircle size={12} /> : 
                                             app.status === 'Rejected' ? <XCircle size={12} /> : <Clock size={12} />}
                                            {app.status}
                                        </div>
                                        {app.status === 'Rejected' && app.rejection_reason && (
                                            <p className="text-xs text-red-400 mt-2 max-w-xs">{app.rejection_reason}</p>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="3" className="p-8 text-center text-slate-600 italic">You haven't applied to any drives yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <ApplyDriveModal
                open={!!applyModalDrive}
                onClose={() => setApplyModalDrive(null)}
                drive={applyModalDrive}
                onSuccess={refreshApplications}
            />
        </div>
    );
};

export default StudentCampusDrive;
