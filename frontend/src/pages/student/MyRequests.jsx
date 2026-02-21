'use client';

import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiMessageCircle,
  FiX,
  FiCheck,
  FiStar,
  FiFilter,
  FiChevronRight,
  FiInbox,
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/common/Loader";
import toast from "react-hot-toast";
import { studentService } from "../../services/studentService";
import { formatDate } from "../../utils/formatDate";

const MyRequests = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(
    searchParams.get("status") || "all"
  );
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [reviewData, setReviewData] = useState({ rating: 5, comment: "" });
  const [actionLoading, setActionLoading] = useState(false);

  const tabs = [
    { id: "all", label: "All Sessions", icon: <FiInbox className="w-4 h-4" /> },
    { id: "pending", label: "Requested", icon: <FiClock className="w-4 h-4" /> },
    { id: "accepted", label: "Active", icon: <FiCalendar className="w-4 h-4" /> },
    { id: "completed", label: "History", icon: <FiCheck className="w-4 h-4" /> },
    { id: "cancelled", label: "Cancelled", icon: <FiX className="w-4 h-4" /> },
  ];

  useEffect(() => {
    fetchBookings();
  }, [activeTab]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = activeTab !== "all" ? { status: activeTab } : {};
      const response = await studentService.getMyBookings(params);
      setBookings(response.data || []);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams(tabId !== "all" ? { status: tabId } : {});
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;
    setActionLoading(true);
    try {
      await studentService.cancelBooking(selectedBooking._id, {
        reason: cancelReason,
      });
      setShowCancelModal(false);
      setCancelReason("");
      fetchBookings();
    } catch (error) {
      console.error("Error cancelling booking:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedBooking) return;
    setActionLoading(true);
    try {
      const res = await studentService.createReview({
        tutorId: selectedBooking.tutor._id,
        bookingId: selectedBooking._id,
        ...reviewData,
      });
      if (res.success) {
        toast.success("Review posted successfully!");
        setShowReviewModal(false);
        setReviewData({ rating: 5, comment: "" });
        fetchBookings();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post review");
      console.error("Error submitting review:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-amber-50 text-amber-600 border-amber-100",
      accepted: "bg-blue-50 text-blue-600 border-blue-100",
      completed: "bg-emerald-50 text-emerald-600 border-emerald-100",
      cancelled: "bg-rose-50 text-rose-600 border-rose-100",
    };
    return styles[status] || "bg-gray-50 text-gray-600 border-gray-100";
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-12">
      {/* Premium Header */}
      <div className="relative overflow-hidden bg-white px-8 py-10 rounded-[2.5rem] shadow-xl border border-gray-100">
        <div className="absolute top-0 right-0 -m-12 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-40" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-primary-50 text-primary-600 text-xs font-bold uppercase tracking-wider">
              <FiCalendar className="w-3.5 h-3.5" /> Bookings Manager
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">My Learning Journey</h1>
            <p className="text-gray-500 max-w-md font-medium">Keep track of your academic growth. Manage your bookings, reviews, and upcoming study sessions.</p>
          </div>
          <Link to="/student/search">
            <button className="h-16 px-10 bg-primary-600 text-white font-black rounded-2xl hover:bg-primary-700 transition-all shadow-xl shadow-primary-200 flex items-center gap-3">
              <FiCalendar className="w-6 h-6" /> Explore More Tutors
            </button>
          </Link>
        </div>
      </div>

      {/* Modern Tabs */}
      <div className="bg-white p-2 rounded-[2rem] shadow-lg border border-gray-100 flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold transition-all ${isActive
                ? 'bg-gray-900 text-white shadow-xl scale-105'
                : 'text-gray-500 hover:bg-gray-50'
                }`}
            >
              {tab.icon} {tab.label}
            </button>
          );
        })}
      </div>

      {/* Bookings List Area */}
      {loading ? (
        <div className="h-[40vh] flex items-center justify-center"><Loader /></div>
      ) : bookings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence mode="popLayout">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking._id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group relative bg-white rounded-[2rem] p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all hover:border-primary-100"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                  {/* Tutor Component */}
                  <div className="flex items-center gap-5 lg:w-1/3">
                    <div className="relative">
                      <img
                        src={booking.tutor?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.tutor?.name || 'T')}&size=80&background=random`}
                        alt={booking.tutor?.name}
                        className="w-20 h-20 rounded-3xl object-cover shadow-lg group-hover:scale-105 transition-transform"
                      />
                      <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white flex items-center justify-center ${booking.status === 'accepted' ? 'bg-blue-500' :
                        booking.status === 'completed' ? 'bg-emerald-500' :
                          booking.status === 'pending' ? 'bg-amber-500' : 'bg-gray-500'
                        }`}>
                        {booking.status === 'completed' && <FiCheck className="w-3 h-3 text-white font-bold" />}
                      </div>
                    </div>
                    <div>
                      <Link to={`/tutors/${booking.tutor?._id}`} className="text-xl font-black text-gray-900 hover:text-primary-600 transition-colors">
                        {booking.tutor?.name}
                      </Link>
                      <p className="text-primary-600 font-bold mb-1">{booking.subject}</p>
                      <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>

                  {/* Metadata Component */}
                  <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-6">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Scheduled Date</p>
                      <div className="flex items-center gap-2 text-gray-700 font-bold">
                        <FiCalendar className="text-primary-500" />
                        {booking.startDate ? formatDate(booking.startDate) : formatDate(booking.createdAt)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Session Time</p>
                      <div className="flex items-center gap-2 text-gray-700 font-bold">
                        <FiClock className="text-indigo-500" />
                        {booking.preferredSchedule?.timeSlot?.start || "To be set"}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pricing</p>
                      <div className="text-gray-900 font-black text-lg">
                        NPR {booking.agreedRate?.toLocaleString() || 0}
                      </div>
                    </div>
                  </div>

                  {/* Action Component */}
                  <div className="flex lg:flex-col gap-3 min-w-[140px]">
                    {booking.status === "pending" && (
                      <button
                        onClick={() => { setSelectedBooking(booking); setShowCancelModal(true); }}
                        className="flex-1 h-12 flex items-center justify-center gap-2 bg-rose-50 text-rose-600 font-bold rounded-xl hover:bg-rose-100 transition-all"
                      >
                        <FiX /> Cancel
                      </button>
                    )}
                    {booking.status === "accepted" && (
                      <button
                        onClick={() => { setSelectedBooking(booking); setShowCancelModal(true); }}
                        className="flex-1 h-12 flex items-center justify-center gap-2 bg-gray-50 text-gray-600 font-bold rounded-xl hover:bg-gray-100 transition-all border border-gray-100"
                      >
                        Reschedule
                      </button>
                    )}
                    {booking.status === "completed" && (
                      <button
                        onClick={() => { setSelectedBooking(booking); setShowReviewModal(true); }}
                        className="flex-1 h-12 flex items-center justify-center gap-2 bg-amber-50 text-amber-600 font-bold rounded-xl hover:bg-amber-100 transition-all border border-amber-100"
                      >
                        <FiStar className="fill-current" /> Share Feedback
                      </button>
                    )}
                    <button className="w-12 h-12 lg:w-full lg:h-12 flex items-center justify-center bg-gray-50 text-gray-400 rounded-xl hover:bg-primary-50 hover:text-primary-600 transition-all">
                      <FiChevronRight className="w-6 h-6 hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>

                {booking.message && (
                  <div className="mt-8 pt-6 border-t border-gray-50">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-lg text-xs font-bold text-gray-500 mb-2">
                      <FiMessageCircle /> Your Message
                    </div>
                    <p className="text-gray-600 italic leading-relaxed pl-1 text-sm">"{booking.message}"</p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-[3rem] p-20 shadow-xl border border-dashed border-gray-200 text-center"
        >
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8">
            <FiInbox className="w-12 h-12 text-gray-200" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-4">No Sessions found</h2>
          <p className="text-gray-500 max-w-sm mx-auto mb-10 font-medium">Your schedule is currently empty. This is the perfect time to explore new subjects and find a tutor.</p>
          <Link to="/student/search">
            <button className="h-16 px-12 bg-gray-900 text-white font-bold rounded-[1.5rem] hover:bg-black transition-all shadow-xl">Explore Tutors Now</button>
          </Link>
        </motion.div>
      )}

      {/* Modals - Simplified for premium feel */}
      <Modal isOpen={showCancelModal} onClose={() => { setShowCancelModal(false); setCancelReason(""); }} title="Modify Session">
        <div className="space-y-6 pt-2">
          <p className="text-gray-600 font-medium text-center">Are you sure you want to cancel your session with <span className="text-gray-900 font-bold underline decoration-primary-300 decoration-wavy underline-offset-4">{selectedBooking?.tutor?.name}</span>?</p>
          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            rows={4}
            placeholder="Help us understand why... (Session issue, scheduling conflict, etc.)"
            className="w-full px-5 py-4 bg-gray-50 border border-transparent rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all resize-none"
          />
          <div className="flex gap-4 pt-2">
            <button
              onClick={() => setShowCancelModal(false)}
              className="flex-1 h-16 bg-white border-2 border-gray-100 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all"
            >
              Wait, Go Back
            </button>
            <button
              onClick={handleCancelBooking}
              disabled={actionLoading}
              className="flex-1 h-16 bg-rose-600 text-white rounded-2xl font-black shadow-xl shadow-rose-100 hover:bg-rose-700 transition-all disabled:opacity-50"
            >
              {actionLoading ? "Processing..." : "Confirm Cancellation"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showReviewModal} onClose={() => { setShowReviewModal(false); setReviewData({ rating: 5, comment: "" }); }} title="Share Experience">
        <div className="space-y-8 pt-4">
          <div className="flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setReviewData({ ...reviewData, rating: star })}
                className="group focus:outline-none"
              >
                <FiStar
                  className={`w-10 h-10 transition-all duration-300 ${star <= reviewData.rating
                    ? "text-yellow-400 fill-current scale-110 drop-shadow-md"
                    : "text-gray-200 hover:text-yellow-200 group-hover:scale-110"
                    }`}
                />
              </button>
            ))}
          </div>
          <textarea
            value={reviewData.comment}
            onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
            rows={5}
            placeholder="Describe your learning experience. How did the tutor help you grow?"
            className="w-full px-5 py-4 bg-gray-50 border border-transparent rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all resize-none"
          />
          <button
            onClick={handleSubmitReview}
            disabled={actionLoading || !reviewData.comment.trim()}
            className="w-full h-16 bg-primary-600 text-white rounded-full font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all disabled:opacity-50"
          >
            {actionLoading ? "Posting..." : "Publicly Post Review"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default MyRequests;
