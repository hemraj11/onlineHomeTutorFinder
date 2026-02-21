import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiMessageCircle,
  FiCheck,
  FiX,
  FiUser,
  FiInbox,
  FiChevronRight,
  FiDollarSign,
  FiCheckCircle,
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/common/Loader";
import { tutorService } from "../../services/tutorService";
import { formatDate } from "../../utils/formatDate";

const ManageRequests = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(
    searchParams.get("status") || "all"
  );
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionType, setActionType] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const tabs = [
    { id: "all", label: "All Sessions", icon: <FiInbox className="w-4 h-4" /> },
    { id: "pending", label: "New Requests", icon: <FiClock className="w-4 h-4" /> },
    { id: "accepted", label: "Active", icon: <FiCalendar className="w-4 h-4" /> },
    { id: "completed", label: "History", icon: <FiCheckCircle className="w-4 h-4" /> },
    { id: "cancelled", label: "Cancelled", icon: <FiX className="w-4 h-4" /> },
  ];

  useEffect(() => {
    fetchBookings();
  }, [activeTab]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = activeTab !== "all" ? { status: activeTab } : {};
      const response = await tutorService.getMyBookings(params);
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

  const openActionModal = (booking, action) => {
    setSelectedBooking(booking);
    setActionType(action);
    setShowActionModal(true);
  };

  const handleAction = async () => {
    if (!selectedBooking) return;
    setActionLoading(true);
    try {
      const data = { status: actionType };
      if (actionType === "cancelled" && rejectReason) {
        data.cancelReason = rejectReason;
      }
      await tutorService.updateBookingStatus(selectedBooking._id, data);
      setShowActionModal(false);
      setRejectReason("");
      fetchBookings();
    } catch (error) {
      console.error("Error updating booking:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteSession = async (bookingId) => {
    try {
      await tutorService.updateBookingStatus(bookingId, { status: "completed" });
      fetchBookings();
    } catch (error) {
      console.error("Error completing session:", error);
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
              <FiInbox className="w-3.5 h-3.5" /> Bookings Manager
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Manage Your Academy</h1>
            <p className="text-gray-500 max-w-md font-medium">Review pending student requests, coordinate accepted sessions, and track your teaching history.</p>
          </div>
          <div className="flex gap-4">
            <Link to="/tutor/availability">
              <button className="h-16 px-8 bg-white text-gray-700 border border-gray-200 font-bold rounded-2xl hover:bg-gray-50 transition-all shadow-lg flex items-center gap-2">
                Update Schedule <FiCalendar />
              </button>
            </Link>
          </div>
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
                  {/* Student Component */}
                  <div className="flex items-center gap-5 lg:w-1/3">
                    <div className="relative">
                      <img
                        src={booking.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.student?.name || "S")}&size=80&background=random`}
                        alt={booking.student?.name}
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
                      <h3 className="text-xl font-black text-gray-900">
                        {booking.student?.name}
                      </h3>
                      <p className="text-primary-600 font-bold mb-1">{booking.subject}</p>
                      <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>

                  {/* Metadata Component */}
                  <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-6">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Requested Date</p>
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
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Agreed Rate</p>
                      <div className="text-emerald-600 font-black text-lg flex items-center gap-1">
                        <FiDollarSign className="w-4 h-4" />
                        {booking.agreedRate?.toLocaleString() || 0}
                      </div>
                    </div>
                  </div>

                  {/* Action Component */}
                  <div className="flex lg:flex-col gap-3 min-w-[160px]">
                    {booking.status === "pending" && (
                      <>
                        <button
                          onClick={() => openActionModal(booking, "accepted")}
                          className="flex-1 h-12 flex items-center justify-center gap-2 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-100"
                        >
                          <FiCheck /> Accept
                        </button>
                        <button
                          onClick={() => openActionModal(booking, "cancelled")}
                          className="flex-1 h-12 flex items-center justify-center gap-2 bg-rose-50 text-rose-600 font-bold rounded-xl hover:bg-rose-100 transition-all"
                        >
                          <FiX /> Decline
                        </button>
                      </>
                    )}
                    {booking.status === "accepted" && (
                      <button
                        onClick={() => handleCompleteSession(booking._id)}
                        className="flex-1 h-12 flex items-center justify-center gap-2 bg-emerald-50 text-emerald-600 font-bold rounded-xl hover:bg-emerald-100 transition-all border border-emerald-100"
                      >
                        Mark Complete
                      </button>
                    )}
                    <button className="w-12 h-12 lg:w-full lg:h-12 flex items-center justify-center bg-gray-50 text-gray-400 rounded-xl hover:bg-primary-50 hover:text-primary-600 transition-all">
                      <FiChevronRight className="w-6 h-6 hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>

                {booking.message && (
                  <div className="mt-8 pt-6 border-t border-gray-50 flex items-start gap-4">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FiMessageCircle />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Student's Request Message</p>
                      <p className="text-gray-600 italic leading-relaxed text-sm">"{booking.message}"</p>
                    </div>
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
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-4">No Bookings found</h2>
          <p className="text-gray-500 max-w-sm mx-auto mb-10 font-medium">Your request list is currently empty. Keeping your profile active and updated helps attract new students.</p>
          <Link to="/tutor/profile">
            <button className="h-16 px-12 bg-gray-900 text-white font-bold rounded-[1.5rem] hover:bg-black transition-all shadow-xl">Optimize Your Profile</button>
          </Link>
        </motion.div>
      )}

      {/* Action Modal */}
      <Modal
        isOpen={showActionModal}
        onClose={() => { setShowActionModal(false); setRejectReason(""); }}
        title={actionType === "accepted" ? "Approve Session" : "Decline Request"}
      >
        <div className="space-y-6 pt-2">
          <div className="text-center space-y-4">
            <img src={selectedBooking?.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedBooking?.student?.name || 'S')}&size=80`} className="w-20 h-20 rounded-3xl mx-auto shadow-lg" alt="" />
            <p className="text-gray-600 font-medium">
              {actionType === "accepted"
                ? `Are you sure you want to approve the session for ${selectedBooking?.student?.name}?`
                : `Please provide a brief reason for declining ${selectedBooking?.student?.name}'s request.`
              }
            </p>
          </div>

          {actionType === "accepted" ? (
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Subject</p>
                <p className="font-bold text-gray-900">{selectedBooking?.subject}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Earnings</p>
                <p className="font-bold text-emerald-600">NPR {selectedBooking?.agreedRate}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Scheduled</p>
                <p className="font-bold text-gray-900">{selectedBooking?.startDate ? formatDate(selectedBooking?.startDate) : formatDate(selectedBooking?.createdAt)} at {selectedBooking?.preferredSchedule?.timeSlot?.start || "TBD"}</p>
              </div>
            </div>
          ) : (
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              placeholder="e.g., Scheduling conflict, subject out of scope..."
              className="w-full px-5 py-4 bg-gray-50 border border-transparent rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all resize-none"
            />
          )}

          <div className="flex gap-4 pt-2">
            <button
              onClick={() => { setShowActionModal(false); setRejectReason(""); }}
              className="flex-1 h-16 bg-white border-2 border-gray-100 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all"
            >
              Discard
            </button>
            <button
              onClick={handleAction}
              disabled={actionLoading}
              className={`flex-1 h-16 text-white rounded-2xl font-black shadow-xl transition-all disabled:opacity-50 ${actionType === 'cancelled' ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-100' : 'bg-primary-600 hover:bg-primary-700 shadow-primary-100'
                }`}
            >
              {actionLoading ? "Processing..." : (actionType === "accepted" ? "Confirm Approval" : "Confirm Decline")}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManageRequests;
