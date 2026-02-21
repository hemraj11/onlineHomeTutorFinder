import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiCalendar,
  FiDollarSign,
  FiStar,
  FiUsers,
  FiTrendingUp,
  FiChevronRight,
  FiClock,
  FiCheckCircle,
  FiBookOpen,
  FiBriefcase,
  FiAward,
  FiActivity,
  FiX
} from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";
import { tutorService } from "../../services/tutorService";
import Loader from "../../components/common/Loader";
import { formatDate } from "../../utils/formatDate";

const TutorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    completedSessions: 0,
    totalEarnings: 0,
    averageRating: 0,
    totalStudents: 0,
  });
  const [pendingBookings, setPendingBookings] = useState([]);
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [dashboardRes, pendingRes, upcomingRes, reviewsRes] =
        await Promise.all([
          tutorService.getDashboardStats(),
          tutorService.getMyBookings({ status: "pending", limit: 5 }),
          tutorService.getMyBookings({ status: "accepted", limit: 5 }),
          tutorService.getMyReviews({ limit: 3 }),
        ]);

      setStats(dashboardRes);
      setPendingBookings(pendingRes.data || []);
      setUpcomingBookings(upcomingRes.data || []);
      setRecentReviews(reviewsRes.data || []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingAction = async (bookingId, action) => {
    try {
      await tutorService.updateBookingStatus(bookingId, { status: action });
      fetchDashboardData();
    } catch (error) {
      console.error("Error updating booking:", error);
    }
  };

  const statCards = [
    {
      title: "Total Earnings",
      value: `NPR ${stats.totalEarnings?.toLocaleString() || 0}`,
      icon: FiDollarSign,
      color: "from-emerald-600 to-teal-500 shadow-emerald-500/10",
      link: "/tutor/requests?status=completed",
    },
    {
      title: "Pending Requests",
      value: stats.pendingBookings || 0,
      icon: FiClock,
      color: "from-amber-400 to-orange-500 shadow-amber-500/10",
      link: "/tutor/requests?status=pending",
    },
    {
      title: "Completed Sessions",
      value: stats.completedSessions || 0,
      icon: FiCheckCircle,
      color: "from-primary-500 to-blue-600 shadow-primary-500/10",
      link: "/tutor/requests?status=completed",
    },
    {
      title: "Your Rating",
      value: stats.averageRating?.toFixed(1) || "0.0",
      icon: FiStar,
      color: "from-indigo-600 to-primary-600 shadow-indigo-500/10",
      suffix: "/5",
      link: "/tutor/reviews",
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
        className="relative overflow-hidden rounded-[3.5rem] bg-gray-900 p-12 shadow-2xl border border-white/5"
      >
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary-600 rounded-full blur-[150px] opacity-20 -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="text-center md:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl text-white font-black text-[10px] tracking-widest uppercase backdrop-blur-md border border-white/10">
              <FiAward className="text-primary-400" /> Tutor Dashboard
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-none">
              Welcome back, <span className="text-primary-400">{user?.name?.split(' ')[0]}</span>.
            </h1>
            <p className="text-xl text-gray-400 font-medium max-w-xl leading-relaxed">
              Knowledge increases by sharing but not by saving. Ready to inspire your students today?
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-4">
              <Link to="/tutor/requests">
                <button className="h-16 px-10 bg-white text-gray-900 font-black rounded-2xl hover:bg-primary-500 hover:text-white transition-all shadow-2xl flex items-center gap-3">
                  <FiBriefcase className="w-5 h-5" /> Manage Requests
                </button>
              </Link>
              <Link to="/tutor/availability">
                <button className="h-16 px-10 bg-white/5 text-white border-2 border-white/10 font-black rounded-2xl hover:bg-white/10 transition-all flex items-center gap-2">
                  Update Schedule <FiCalendar />
                </button>
              </Link>
            </div>
          </div>
          <div className="hidden lg:flex flex-col gap-4">
            <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 backdrop-blur-md">
              <FiActivity className="w-12 h-12 text-emerald-500 mb-4 animate-pulse" />
              <h3 className="text-sm font-black text-white uppercase tracking-widest mb-1">Your Impact</h3>
              <p className="text-[10px] text-gray-500 font-bold leading-relaxed">You are helping {stats.totalStudents || 0} active students achieve their goals.</p>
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
                <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center shadow-xl`}>
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{stat.title}</p>
                  <p className="text-4xl font-black text-gray-900 tracking-tighter">
                    {stat.value}
                    {stat.suffix && <span className="text-xl text-gray-400 ml-1">{stat.suffix}</span>}
                  </p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Pending Requests */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="flex items-center justify-between px-2">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Pending Bookings</h2>
            <Link to="/tutor/requests?status=pending" className="text-xs font-black text-primary-600 uppercase tracking-widest hover:underline flex items-center gap-2">
              View All <FiChevronRight />
            </Link>
          </div>

          <div className="bg-white rounded-[3rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden divide-y divide-gray-50">
            {pendingBookings.length > 0 ? (
              pendingBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="p-8 transition-colors hover:bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-6"
                >
                  <div className="flex items-center gap-6 flex-1">
                    <img
                      src={booking.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.student?.name || "S")}&background=111827&color=fff&bold=true`}
                      alt={booking.student?.name}
                      className="w-16 h-16 rounded-2xl object-cover shadow-lg border-2 border-white"
                    />
                    <div>
                      <h3 className="text-lg font-black text-gray-900 tracking-tight">{booking.student?.name}</h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-[10px] font-black text-primary-600 bg-primary-50 px-3 py-1 rounded-lg uppercase tracking-wider">
                          {booking.subject}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          <FiCalendar className="w-3 h-3" />
                          {booking.startDate ? formatDate(booking.startDate) : formatDate(booking.createdAt)}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleBookingAction(booking._id, "accepted")}
                      className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm flex items-center justify-center group"
                    >
                      <FiCheckCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                    <button
                      onClick={() => handleBookingAction(booking._id, "cancelled")}
                      className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-600 hover:text-white transition-all shadow-sm flex items-center justify-center group"
                    >
                      <FiX className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-20 text-center">
                <FiActivity className="w-16 h-16 text-gray-100 mx-auto mb-6" />
                <p className="text-gray-400 font-bold">No active requests found in the synchronization buffer.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Upcoming Sessions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="flex items-center justify-between px-2">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Upcoming Sessions</h2>
            <Link to="/tutor/requests?status=accepted" className="text-xs font-black text-primary-600 uppercase tracking-widest hover:underline flex items-center gap-2">
              View Schedule <FiChevronRight />
            </Link>
          </div>

          <div className="bg-white rounded-[3rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden divide-y divide-gray-50">
            {upcomingBookings.length > 0 ? (
              upcomingBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="p-8 transition-colors hover:bg-gray-50/50 flex items-center justify-between gap-6"
                >
                  <div className="flex items-center gap-6">
                    <img
                      src={booking.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.student?.name || "S")}&background=111827&color=fff&bold=true`}
                      alt={booking.student?.name}
                      className="w-16 h-16 rounded-2xl object-cover shadow-lg border-2 border-white"
                    />
                    <div>
                      <h3 className="text-lg font-black text-gray-900 tracking-tight">{booking.student?.name}</h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary-600 mt-1">{booking.subject}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-black text-gray-900 tracking-tight">
                      {booking.startDate ? formatDate(booking.startDate) : formatDate(booking.createdAt)}
                    </p>
                    <p className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg inline-block uppercase tracking-wider">
                      {booking.preferredSchedule?.timeSlot?.start || "Locked"}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-20 text-center">
                <FiCalendar className="w-16 h-16 text-gray-100 mx-auto mb-6" />
                <p className="text-gray-400 font-bold">No sessions currently locked in the upcoming stack.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Latest Feedback Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between px-2">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Latest Reviews</h2>
          <Link to="/tutor/reviews" className="text-xs font-black text-primary-600 uppercase tracking-widest hover:underline">View All</Link>
        </div>

        {recentReviews.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-8">
            {recentReviews.map((review, index) => (
              <motion.div
                key={review._id}
                className="group p-10 bg-white rounded-[3rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-gray-100 hover:shadow-2xl transition-all hover:-translate-y-1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center gap-6 mb-8">
                  <img
                    src={review.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.student?.name || "S")}&background=111827&color=fff&bold=true`}
                    alt={review.student?.name}
                    className="w-16 h-16 rounded-2xl object-cover shadow-md"
                  />
                  <div>
                    <h4 className="text-lg font-black text-gray-900 tracking-tight">{review.student?.name}</h4>
                    <div className="flex gap-1 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <FiStar
                          key={i}
                          className={`w-3.5 h-3.5 ${i < review.rating ? "text-yellow-400 fill-current" : "text-gray-100"}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="relative">
                  <p className="text-gray-500 font-medium italic leading-relaxed relative z-10">"{review.comment}"</p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-20 bg-gray-50 rounded-[3rem] border border-gray-100 text-center">
            <FiStar className="w-16 h-16 text-gray-200 mx-auto mb-6" />
            <p className="text-gray-400 font-bold">You haven't received any reviews yet.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default TutorDashboard;
