import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import './index.css';

// Public
import Welcome from './components/Welcome';
import Login from './components/Login';
import ChangePassword from './components/ChangePassword';
import PassoutRegister from './components/PassoutRegister';

// Admin
import AdminDashboard from './components/AdminDashboard';
import AdminProgression from './components/AdminProgression';
import StudentManagement from './components/StudentManagement';
import FacultyManagement from './components/FacultyManagement';
import Sidebar from './components/Sidebar';
import AdminNotifications from './components/AdminNotifications';
import AdminReports from './components/AdminReports';
import AdminCampusDrive from './components/AdminCampusDrive';

// Faculty
import FacultyDashboard from './components/FacultyDashboard';
import FacultySidebar from './components/FacultySidebar';
import FacultyStudentManagement from './components/FacultyStudentManagement';
import FacultyVerification from './components/FacultyVerification';
import FacultyCampusDrive from './components/FacultyCampusDrive';
import FacultyInternshipManagement from './components/FacultyInternshipManagement';
import FacultyNotifications from './components/FacultyNotifications';

// Student
import StudentDashboard from './components/StudentDashboard';
import StudentSidebar from './components/StudentSidebar';
import StudentProfile from './components/StudentProfile';
import StudentNotifications from './components/StudentNotifications';
import StudentProgression from './components/StudentProgression';
import AddProgression from './components/AddProgression';
import StudentInternship from "./components/StudentInternship";
import AddInternship from "./components/AddInternship";
import StudentCampusDrive from "./components/StudentCampusDrive";

// ---- AUTH GUARD ---- //
const ProtectedRoute = ({ allowedRole }) => {
  const user = JSON.parse(localStorage.getItem('user'));

  if (!user) return <Navigate to="/login" replace />;

  // ⭐ UPDATED: Forces both Students AND Faculty to change password on first login
  if ((user.role === 'Student' || user.role === 'Faculty') && user.is_first_login) {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

const StudentCampusDriveRoute = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const studentType = (user?.student_type || '').toLowerCase();
  if (studentType !== 'final_year') {
    return <Navigate to="/student/dashboard" replace />;
  }
  return <StudentCampusDrive />;
};

// ---- STUDENT LAYOUT ---- //
const StudentLayout = () => (
  <div className="flex min-h-screen portal-theme-bg">
    <StudentSidebar />
    <main className="flex-1 ml-64 p-8 overflow-y-auto portal-main-pane">
      <Outlet />
    </main>
  </div>
);

// ---- FACULTY LAYOUT ---- //
const FacultyLayout = () => (
  <div className="flex min-h-screen portal-theme-bg">
    <FacultySidebar />
    <main className="flex-1 ml-64 p-8 overflow-y-auto portal-main-pane">
      <Outlet />
    </main>
  </div>
);

// ---- ADMIN LAYOUT ---- //
const AdminLayout = () => (
  <div className="flex min-h-screen portal-theme-bg">
    <Sidebar />
    <main className="flex-1 ml-64 p-8 overflow-y-auto portal-main-pane">
      <Outlet />
    </main>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<Welcome />} />
        <Route path="/login/:type?" element={<Login />} />
        <Route path="/register/passout" element={<PassoutRegister />} />
        <Route path="/change-password" element={<ChangePassword />} />

        {/* STUDENT ROUTES */}
        <Route element={<ProtectedRoute allowedRole="Student" />}>
          <Route element={<StudentLayout />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/profile" element={<StudentProfile />} />
            <Route path="/student/progression" element={<StudentProgression />} />
            <Route path="/student/progression/add" element={<AddProgression />} />
            <Route path="/student/progression/edit/:itemId" element={<AddProgression />} />
            <Route path="/student/internship" element={<StudentInternship />} />
            <Route path="/student/internship/add" element={<AddInternship />} />
            <Route path="/student/internship/edit/:id" element={<AddInternship />} />
            <Route path="/student/campus-drive" element={<StudentCampusDriveRoute />} />
            <Route path="/student/notifications" element={<StudentNotifications />} />
          </Route>
        </Route>

        {/* FACULTY ROUTES */}
        <Route element={<ProtectedRoute allowedRole="Faculty" />}>
          <Route element={<FacultyLayout />}>
            <Route path="/faculty-dashboard" element={<FacultyDashboard />} />
            <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
            <Route path="/faculty/students" element={<FacultyStudentManagement />} />
            <Route path="/faculty/verification" element={<FacultyVerification />} />
            <Route path="/faculty/progression" element={<AdminProgression />} />
            <Route path="/faculty/campus-drive" element={<FacultyCampusDrive />} />
            <Route path="/faculty/internships" element={<FacultyInternshipManagement />} />
            <Route path="/faculty/notifications" element={<FacultyNotifications />} />
          </Route>
        </Route>

        {/* ADMIN ROUTES */}
        <Route element={<ProtectedRoute allowedRole="Admin" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin/progression" element={<AdminProgression />} />
            <Route path="/admin/students" element={<StudentManagement />} />
            <Route path="/admin/faculty" element={<FacultyManagement />} />
            <Route path="/admin/campus-drive" element={<AdminCampusDrive />} />
            <Route path="/admin/internships" element={<FacultyInternshipManagement />} />
            <Route path="/admin/notifications" element={<AdminNotifications />} />
            <Route path="/admin/reports" element={<AdminReports />} />
          </Route>
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
