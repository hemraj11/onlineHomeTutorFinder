import { Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Layouts
import MainLayout from '../layouts/MainLayout';
import StudentLayout from '../layouts/StudentLayout';
import TutorLayout from '../layouts/TutorLayout';
import AdminLayout from '../layouts/AdminLayout';

// Protected Route
import ProtectedRoute from '../components/common/ProtectedRoute';

// Public Pages
import Home from '../pages/public/Home';
import About from '../pages/public/About';
import Contact from '../pages/public/Contact';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';
import TutorList from '../pages/public/TutorList';
import TutorDetails from '../pages/public/TutorDetails';
import ForgotPassword from '../pages/public/ForgotPassword';
import ResetPassword from '../pages/public/ResetPassword';

// Student Pages
import StudentDashboard from '../pages/student/StudentDashboard';
import SearchTutor from '../pages/student/SearchTutor';
import MyRequests from '../pages/student/MyRequests';
import Reviews from '../pages/student/Reviews';
import StudentProfile from '../pages/student/StudentProfile';

// Tutor Pages
import TutorDashboard from '../pages/tutor/TutorDashboard';
import TutorProfile from '../pages/tutor/TutorProfile';
import ManageRequests from '../pages/tutor/ManageRequests';
import Availability from '../pages/tutor/Availability';
import TutorReviews from '../pages/tutor/TutorReviews';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import VerifyTutors from '../pages/admin/VerifyTutors';
import ManageUsers from '../pages/admin/ManageUsers';
import Reports from '../pages/admin/Reports';
import Logs from '../pages/admin/Logs';

const AppRoutes = () => {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
          <Route path="tutors" element={<TutorList />} />
          <Route path="tutors/:id" element={<TutorDetails />} />
        </Route>

        {/* Student Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="search" element={<SearchTutor />} />
          <Route path="requests" element={<MyRequests />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="profile" element={<StudentProfile />} />
        </Route>

        {/* Tutor Routes */}
        <Route
          path="/tutor"
          element={
            <ProtectedRoute allowedRoles={['tutor']}>
              <TutorLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<TutorDashboard />} />
          <Route path="profile" element={<TutorProfile />} />
          <Route path="requests" element={<ManageRequests />} />
          <Route path="availability" element={<Availability />} />
          <Route path="reviews" element={<TutorReviews />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="verify-tutors" element={<VerifyTutors />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="reports" element={<Reports />} />
          <Route path="logs" element={<Logs />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
};

export default AppRoutes;
