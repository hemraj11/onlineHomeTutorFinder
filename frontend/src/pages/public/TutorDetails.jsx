import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMapPin,
  FiStar,
  FiClock,
  FiBook,
  FiAward,
  FiCalendar,
  FiMessageCircle,
  FiCheck,
  FiUser,
  FiChevronRight,
  FiBriefcase,
  FiShield,
  FiZap,
  FiCheckCircle,
  FiActivity
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/common/Loader";
import { tutorService } from "../../services/tutorService";
import { studentService } from "../../services/studentService";
import { useAuth } from "../../hooks/useAuth";
import { formatDate, formatCurrency } from "../../utils/formatDate";

const TutorDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingData, setBookingData] = useState({
    subject: "",
    sessionDate: "",
    sessionTime: "",
    duration: 1,
    message: "",
    mode: "",
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    fetchTutorDetails();
  }, [id]);

  const fetchTutorDetails = async () => {
    setLoading(true);
    try {
      const response = await tutorService.getTutorById(id);
      const tutorData = response.data?.tutor;
      const reviewsData = response.data?.reviews || [];

      setTutor(tutorData);
      setReviews(reviewsData);
    } catch (error) {
      console.error("Error fetching tutor details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/tutors/${id}` } });
      return;
    }

    setBookingLoading(true);
    try {
      const dayName = new Date(bookingData.sessionDate).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

      const payload = {
        tutorId: tutor.user?._id,
        subject: bookingData.subject,
        message: bookingData.message,
        mode: (() => {
          let selectedMode = bookingData.mode || (Array.isArray(tutor.teachingMode) ? tutor.teachingMode[0] : (tutor.teachingMode || 'online'));
          if (selectedMode === 'both') selectedMode = 'online';
          return selectedMode === 'in-person' ? 'physical' : selectedMode;
        })(),
        preferredSchedule: {
          days: [dayName],
          timeSlot: {
            start: bookingData.sessionTime,
            end: ''
          }
        },
        startDate: bookingData.sessionDate
      };

      await studentService.createBooking(payload);
      setBookingSuccess(true);
      setTimeout(() => {
        setShowBookingModal(false);
        setBookingSuccess(false);
        navigate("/student/requests");
      }, 2000);
    } catch (error) {
      console.error("Booking error:", error);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!tutor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFDFF]">
        <div className="text-center p-12 bg-white rounded-[3rem] shadow-2xl border border-gray-100 max-w-lg">
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiShield className="w-10 h-10 text-rose-500" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Tutor Not Found</h2>
          <p className="text-gray-500 font-medium mb-8">The tutor profile you are looking for is no longer available in our system.</p>
          <Button onClick={() => navigate("/tutors")} className="w-full h-14 rounded-2xl bg-primary-600 text-white font-black hover:bg-primary-700 transition-all">Browse Tutors</Button>
        </div>
      </div>
    );
  }

  const userDetails = tutor.user || {};
  const locationDetails = tutor.location || {};
  const ratingData = tutor.rating || { average: 0, count: 0 };

  return (
    <div className="min-h-screen bg-[#FDFDFF] pb-24">
      {/* Dynamic Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gray-900 -z-10 rounded-b-[5rem] overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary-600 rounded-full blur-[180px] opacity-20 -mr-40 -mt-40" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-500 rounded-full blur-[120px] opacity-10" />
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row items-end gap-12">
            {/* Profile Image & Essential Stats */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative group shrink-0"
            >
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gray-900 rounded-[3rem] -mb-10 lg:hidden" />
              <div className="relative">
                <img
                  src={userDetails.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userDetails.name || "T")}&size=400&background=111827&color=fff&bold=true`}
                  alt={userDetails.name}
                  className="w-48 h-48 lg:w-64 lg:h-64 rounded-[3rem] object-cover border-[6px] border-white shadow-2xl relative z-10"
                />
                {tutor.isVerified && (
                  <div className="absolute -bottom-4 -right-4 bg-emerald-500 p-4 rounded-3xl shadow-xl z-20 border-4 border-white">
                    <FiCheckCircle className="w-8 h-8 text-white" />
                  </div>
                )}
              </div>
            </motion.div>

            {/* Main Branding Info */}
            <div className="flex-1 space-y-6 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                  <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-white text-[10px] font-black uppercase tracking-[0.2em] border border-white/10">
                    Verified Tutor
                  </span>
                  <span className="px-3 py-1 bg-primary-500/20 rounded-lg text-primary-400 text-[10px] font-black uppercase tracking-[0.2em] border border-primary-500/10">
                    Available
                  </span>
                </div>
                <h1 className="text-5xl lg:text-7xl font-black text-white tracking-tighter leading-none">
                  {userDetails.name}
                </h1>
                <p className="text-xl lg:text-2xl text-gray-400 font-medium tracking-tight italic">
                  "{tutor.headline || "Academic Expert Ready to Transform Your Learning Experience"}"
                </p>
              </motion.div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-8 py-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <FiMapPin className="text-gray-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">Location</p>
                    <p className="text-sm font-bold text-white">{locationDetails.city || "Nepal"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <FiStar className="text-yellow-400 fill-yellow-400/20" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">Rating</p>
                    <p className="text-sm font-bold text-white">{ratingData.average?.toFixed(1) || "NEW"} ({ratingData.count || 0} reviews)</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <FiActivity className="text-indigo-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">Experience</p>
                    <p className="text-sm font-bold text-white">{tutor.experience || 0} Years</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Sidebar - Desktop Positioning */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:mb-8 w-full lg:w-auto"
            >
              <div className="bg-white p-8 rounded-[3rem] shadow-2xl shadow-primary-900/10 border border-gray-100 flex flex-col items-center gap-6 min-w-[280px]">
                <div className="text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-1">Hourly Rate</p>
                  <h2 className="text-4xl font-black text-gray-900 tracking-tighter">{formatCurrency(tutor.hourlyRate || 0)} <span className="text-lg text-gray-300">/hr</span></h2>
                </div>
                {(!isAuthenticated || user?.role === 'student') && (
                  <Button
                    onClick={() => setShowBookingModal(true)}
                    className="w-full h-16 rounded-[1.5rem] bg-primary-600 text-white font-black hover:bg-primary-700 transition-all shadow-xl shadow-primary-500/10"
                    size="lg"
                  >
                    <FiCalendar className="w-5 h-5 mr-3 text-primary-400" />
                    Book a Session
                  </Button>
                )}
                <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Available Now
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Tutor Profile Details */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 mt-12 lg:mt-24">
        <div className="grid lg:grid-cols-12 gap-12">

          {/* Main Content (Left) */}
          <div className="lg:col-span-8 space-y-12">

            {/* Biography Protocol */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-[3rem] p-10 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.03)] border border-gray-100"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                  <FiUser className="text-primary-600 w-6 h-6" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Biography</h2>
              </div>
              <p className="text-lg text-gray-500 font-medium leading-[1.8] whitespace-pre-line italic">
                "{tutor.bio || "No biography provided."}"
              </p>
            </motion.div>

            {/* Subject Matrix */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-[3rem] p-10 shadow-[0_20px_60px_-20_rgba(0,0,0,0.03)] border border-gray-100"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center">
                  <FiBook className="text-primary-600 w-6 h-6" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Subjects</h2>
              </div>
              <div className="flex flex-wrap gap-4">
                {tutor.subjects?.map((subject) => (
                  <div
                    key={subject._id || subject.name}
                    className="group px-6 py-4 bg-gray-50 rounded-2xl border border-gray-100 text-gray-900 font-black text-sm uppercase tracking-widest hover:bg-primary-600 hover:text-white transition-all cursor-default shadow-sm"
                  >
                    {subject.name}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Educational History */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-[3rem] p-10 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.03)] border border-gray-100"
            >
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                  <FiAward className="text-indigo-600 w-6 h-6" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Education</h2>
              </div>
              <div className="space-y-10 relative">
                <div className="absolute left-6 top-0 bottom-0 w-1 bg-gray-50" />
                {tutor.qualifications?.map((edu, index) => (
                  <div key={index} className="flex gap-10 relative z-10">
                    <div className="w-12 h-12 bg-white border-4 border-gray-50 rounded-2xl shrink-0 flex items-center justify-center shadow-sm">
                      <FiCheck className="text-emerald-500 font-black" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-gray-900 tracking-tight">{edu.degree}</h3>
                      <p className="text-primary-600 font-black text-xs uppercase tracking-widest mt-1">{edu.institution}</p>
                      <div className="inline-block mt-3 px-3 py-1 bg-gray-900 text-white rounded-lg text-[10px] font-black">{edu.year}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Validation Reviews */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-[3rem] p-10 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.03)] border border-gray-100"
            >
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center">
                    <FiMessageCircle className="text-yellow-600 w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">Student Reviews</h2>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-black text-gray-900 leading-none">{reviews.length}</p>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Total Reviews</p>
                </div>
              </div>

              {reviews.length > 0 ? (
                <div className="space-y-8">
                  {reviews.map((review) => (
                    <div
                      key={review._id}
                      className="bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100 group hover:bg-white hover:shadow-2xl transition-all duration-500"
                    >
                      <div className="flex flex-col sm:flex-row items-start gap-6">
                        <img
                          src={review.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.student?.name || "S")}&size=100&background=111827&color=fff&bold=true`}
                          alt={review.student?.name}
                          className="w-16 h-16 rounded-2xl object-cover shadow-lg border-2 border-white ring-4 ring-gray-100"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-lg font-black text-gray-900 tracking-tight">
                              {review.student?.name}
                            </h4>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-white px-3 py-1 rounded-lg border border-gray-100 shadow-sm">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 mb-4">
                            {[...Array(5)].map((_, i) => (
                              <FiStar
                                key={i}
                                className={`w-4 h-4 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`}
                              />
                            ))}
                          </div>
                          <p className="text-gray-500 font-medium leading-relaxed italic">"{review.comment}"</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center bg-gray-50 rounded-[2.5rem] border border-dashed border-gray-200">
                  <FiZap className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                  <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No reviews yet.</p>
                </div>
              )}
            </motion.div>
          </div>

          {/* Sticky Sidebar (Right) */}
          <div className="lg:col-span-4 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gray-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600 rounded-full blur-[80px] opacity-30 group-hover:scale-150 transition-transform" />
              <h3 className="text-xl font-black mb-8 tracking-tight relative z-10 flex items-center gap-3">
                <FiBriefcase className="text-primary-400" /> Information
              </h3>
              <div className="space-y-6 relative z-10">
                {[
                  { label: 'Session Intensity', value: tutor.hourlyRate || 0, type: 'currency' },
                  { label: 'Experience Cycle', value: `${tutor.experience || 0} Years` },
                  { label: 'Delivery Vector', value: tutor.teachingMode || 'Remote' },
                  { label: 'Total Node Impact', value: tutor.totalStudents || 0 },
                  { label: 'Sync Latency', value: '24 Hours Max' },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em]">{item.label}</span>
                    <span className="text-lg font-black capitalize">{item.type === 'currency' ? formatCurrency(item.value) : item.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-12 pt-10 border-t border-white/10">
                <h4 className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em] mb-4">Availability</h4>
                <div className="flex flex-wrap gap-2">
                  {tutor.availability?.days?.length > 0 ? (
                    tutor.availability.days.map((day) => (
                      <span key={day} className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors">
                        {day}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs font-bold text-gray-500 italic">No specific days provided.</span>
                  )}
                </div>
              </div>

              {(!isAuthenticated || user?.role === 'student') && (
                <Button
                  onClick={() => setShowBookingModal(true)}
                  className="w-full h-16 mt-12 mb-2 bg-primary-600 text-white text-sm font-black rounded-2xl shadow-xl hover:bg-primary-500 transition-all flex items-center justify-center gap-3"
                  size="lg"
                >
                  <FiZap className="text-white animate-pulse" />
                  Book a Session
                </Button>
              )}
            </motion.div>

            {/* Support/Info Card */}
            <div className="bg-primary-600 p-10 rounded-[3rem] text-white shadow-xl relative overflow-hidden">
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
              <h3 className="text-xl font-black mb-4 tracking-tight">Need Assistance?</h3>
              <p className="text-sm font-medium text-primary-100 leading-relaxed mb-8">Our support team is active 24/7 if you encounter any difficulties during the booking process.</p>
              <button
                onClick={() => navigate('/contact')}
                className="px-6 py-3 bg-white/10 border border-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all"
              >
                Contact Support
              </button>
            </div>
          </div>
        </div >
      </section >

      {/* Booking Modal Redesign */}
      < Modal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        title="Book a Session"
      >
        {
          bookingSuccess ? (
            <div className="text-center py-12" >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-20 h-20 bg-emerald-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/10"
              >
                <FiCheckCircle className="w-10 h-10 text-emerald-500" />
              </motion.div>
              <h3 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">Booking Request Sent!</h3>
              <p className="text-gray-500 font-medium">The tutor has been notified and will respond to your request shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="space-y-6 pt-4">
              <div className="space-y-4">
                <div className="p-1 bg-gray-50 rounded-2xl border border-gray-100">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-4 pt-3">Subject</label>
                  <select
                    value={bookingData.subject}
                    onChange={(e) => setBookingData({ ...bookingData, subject: e.target.value })}
                    required
                    className="w-full px-4 pb-3 bg-transparent text-gray-900 font-black focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Select subject</option>
                    {tutor.subjects?.map((subject) => (
                      <option key={subject._id || subject.name} value={subject.name}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-1 bg-gray-50 rounded-2xl border border-gray-100">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-4 pt-3">Date</label>
                    <input
                      type="date"
                      value={bookingData.sessionDate}
                      onChange={(e) => setBookingData({ ...bookingData, sessionDate: e.target.value })}
                      required
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full px-4 pb-3 bg-transparent font-black focus:outline-none"
                    />
                  </div>
                  <div className="p-1 bg-gray-50 rounded-2xl border border-gray-100">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-4 pt-3">Time</label>
                    <input
                      type="time"
                      value={bookingData.sessionTime}
                      onChange={(e) => setBookingData({ ...bookingData, sessionTime: e.target.value })}
                      required
                      className="w-full px-4 pb-3 bg-transparent font-black focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-1 bg-gray-50 rounded-2xl border border-gray-100">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-4 pt-3">Duration</label>
                    <select
                      value={bookingData.duration}
                      onChange={(e) => setBookingData({ ...bookingData, duration: Number(e.target.value) })}
                      className="w-full px-4 pb-3 bg-transparent font-black focus:outline-none"
                    >
                      <option value={1}>1.0 Hour</option>
                      <option value={1.5}>1.5 Hours</option>
                      <option value={2}>2.0 Hours</option>
                      <option value={3}>3.0 Hours</option>
                    </select>
                  </div>
                  <div className="p-1 bg-gray-50 rounded-2xl border border-gray-100">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-4 pt-3">Mode</label>
                    <select
                      value={bookingData.mode}
                      onChange={(e) => setBookingData({ ...bookingData, mode: e.target.value })}
                      required
                      className="w-full px-4 pb-3 bg-transparent font-black focus:outline-none"
                    >
                      <option value="">Select Mode</option>
                      {Array.isArray(tutor.teachingMode) ? (
                        tutor.teachingMode.map(m => (
                          <option key={m} value={m === 'in-person' ? 'physical' : m}>{m === 'in-person' ? 'PHYSICAL' : m.toUpperCase()}</option>
                        ))
                      ) : (
                        tutor.teachingMode === 'both' ? (
                          <>
                            <option value="online">ONLINE</option>
                            <option value="physical">PHYSICAL</option>
                          </>
                        ) : (
                          <option value={tutor.teachingMode === 'in-person' ? 'physical' : (tutor.teachingMode || 'online')}>
                            {tutor.teachingMode === 'in-person' ? 'PHYSICAL' : (tutor.teachingMode || 'online').toUpperCase()}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div className="p-1 bg-gray-50 rounded-2xl border border-gray-100">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-4 pt-3">Message (Optional)</label>
                  <textarea
                    value={bookingData.message}
                    onChange={(e) => setBookingData({ ...bookingData, message: e.target.value })}
                    rows={3}
                    placeholder="Provide any additional details..."
                    className="w-full px-4 pb-3 bg-transparent font-black focus:outline-none resize-none placeholder:font-medium placeholder:text-gray-300"
                  />
                </div>
              </div>

              <div className="bg-primary-600 p-6 rounded-3xl text-white shadow-xl shadow-primary-500/20">
                <div className="flex justify-between items-center px-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em]">Estimated Total Cost</span>
                  <span className="text-3xl font-black">{formatCurrency((tutor.hourlyRate || 0) * bookingData.duration)}</span>
                </div>
              </div>

              <Button
                type="submit"
                loading={bookingLoading}
                className="w-full h-16 rounded-2xl bg-primary-600 border-none text-sm font-black text-white hover:bg-primary-700 transition-all shadow-xl shadow-primary-500/20"
                size="lg"
              >
                Confirm Booking
              </Button>
            </form>
          )}
      </Modal >
    </div >
  );
};

export default TutorDetails;
