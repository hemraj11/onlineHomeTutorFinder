'use client';

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiCalendar,
  FiClock,
  FiBook,
  FiStar,
  FiTrendingUp,
  FiChevronRight,
  FiUser,
  FiSearch,
  FiSmile,
  FiTarget,
  FiActivity
} from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";
import { studentService } from "../../services/studentService";
import Loader from "../../components/common/Loader";
import { formatDate } from "../../utils/formatDate";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    acceptedBookings: 0,
    completedBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await studentService.getDashboard();
      if (response.success) {
        setStats(response.data.stats);
        setRecentBookings(response.data.recentBookings || []);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Active Bookings",
      value: stats.pendingBookings,
      icon: FiClock,
      color: "from-amber-400 to-orange-500 shadow-amber-500/10",
      link: "/student/requests?status=pending",
    },
    {
      title: "Confirmed Sessions",
      value: stats.acceptedBookings,
      icon: FiCalendar,
      color: "from-primary-500 to-blue-600 shadow-primary-500/10",
      link: "/student/requests?status=accepted",
    },
    {
      title: "Completed",
      value: stats.completedBookings,
      icon: FiBook,
      color: "from-emerald-400 to-teal-500 shadow-emerald-500/10",
      link: "/student/requests?status=completed",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      icon: FiTrendingUp,
      color: "from-indigo-600 to-primary-600 shadow-indigo-500/10",
      link: "/student/requests",
    },
  ];

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20">
      {/* Premium Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[3rem] bg-white p-10 shadow-2xl border border-gray-100"
      >
        <div className="absolute top-0 right-0 -m-12 w-80 h-80 bg-primary-100 rounded-full blur-3xl opacity-30 animate-pulse" />
        <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-indigo-100 rounded-full blur-3xl opacity-30" />

        <div className="relative flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="text-center md:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 text-white font-black text-[10px] tracking-widest uppercase">
              <FiTarget className="text-primary-400" /> Student Profile
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 tracking-tighter leading-none">
              Hello, <span className="text-primary-600">{user?.name?.split(' ')[0]}</span>.
            </h1>
            <p className="text-xl text-gray-500 font-medium max-w-xl leading-relaxed">
              Your educational journey is just beginning. Ready to find your next favorite tutor?
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-4">
              <Link to="/student/search">
                <button className="h-16 px-10 bg-gray-900 text-white font-black rounded-2xl hover:bg-primary-600 transition-all shadow-2xl shadow-gray-200 flex items-center gap-3">
                  <FiSearch className="w-5 h-5 text-primary-400" /> Discover Tutors
                </button>
              </Link>
              <Link to="/student/requests">
                <button className="h-16 px-10 bg-white text-gray-900 border-2 border-gray-100 font-black rounded-2xl hover:border-primary-500/20 transition-all shadow-lg flex items-center gap-2">
                  My History <FiChevronRight />
                </button>
              </Link>
            </div>
          </div>
          <div className="hidden lg:block w-80 shrink-0">
            <div className="p-8 bg-gray-50 rounded-[3rem] border border-gray-100 relative group overflow-hidden">
              <div className="absolute inset-0 bg-primary-500 opacity-0 group-hover:opacity-5 transition-opacity" />
              <FiActivity className="w-16 h-16 text-primary-600 mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-2">Platform Status</h3>
              <p className="text-xs text-gray-400 font-medium leading-relaxed">Everything is running smoothly. Happy learning!</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link
              to={stat.link}
              className="group block relative overflow-hidden bg-white rounded-[2.5rem] p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-gray-100 hover:shadow-2xl transition-all hover:-translate-y-2"
            >
              <div className="flex flex-col gap-6 relative z-10">
                <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{stat.title}</p>
                  <p className="text-4xl font-black text-gray-900 tracking-tighter">
                    {stat.value}
                  </p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Activity Nodes */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 space-y-8"
        >
          <div className="flex items-center justify-between px-2">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Recent Activity</h2>
            <Link to="/student/requests" className="text-xs font-black text-primary-600 uppercase tracking-widest hover:underline">View All</Link>
          </div>

          <div className="bg-white rounded-[3rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-gray-100 divide-y divide-gray-50 overflow-hidden">
            {recentBookings.length > 0 ? (
              recentBookings.map((booking, index) => (
                <motion.div
                  key={booking._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-8 hover:bg-gray-50/50 transition-colors flex items-center justify-between gap-6"
                >
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <img
                        src={booking.tutor?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.tutor?.name || 'T')}&background=111827&color=fff&bold=true`}
                        alt={booking.tutor?.name}
                        className="w-16 h-16 rounded-2xl object-cover shadow-lg border-2 border-white"
                      />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-gray-900 tracking-tight">{booking.tutor?.name}</h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-[10px] font-black text-primary-600 bg-primary-50 px-3 py-1 rounded-lg uppercase tracking-wider">
                          {booking.subject}
                        </span>
                        <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                          {formatDate(booking.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] ${booking.status === 'accepted' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                      booking.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        booking.status === 'pending' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                          'bg-gray-50 text-gray-600 border border-gray-100'
                      }`}>
                      {booking.status}
                    </span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="p-20 text-center">
                <FiTarget className="w-16 h-16 text-gray-100 mx-auto mb-6" />
                <p className="text-gray-400 font-bold">No active synchronization nodes detected.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Control Zone */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <h2 className="text-3xl font-black text-gray-900 tracking-tight px-2">Quick Access</h2>
          <div className="bg-gray-900 rounded-[3rem] p-10 text-white relative shadow-2xl overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600 rounded-full blur-[80px] opacity-40 group-hover:scale-125 transition-transform" />
            <div className="relative space-y-8">
              <div>
                <h3 className="text-2xl font-black tracking-tight mb-2">Build Your Future</h3>
                <p className="text-gray-400 text-sm font-medium leading-relaxed">Update your profile to get more relevant tutor recommendations.</p>
              </div>
              <Link to="/student/profile" className="block w-full">
                <button className="w-full h-14 bg-white text-gray-900 font-black rounded-2xl shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-3">
                  <FiUser className="text-primary-600" /> Identity Profile
                </button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <Link to="/student/reviews" className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex items-center gap-6 group hover:bg-gray-50 transition-all">
              <div className="w-14 h-14 bg-yellow-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <FiStar className="text-yellow-500 w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-black text-gray-900 uppercase tracking-widest">My Reviews</p>
                <p className="text-[10px] font-bold text-gray-400 mt-1">See your feedback</p>
              </div>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentDashboard;
