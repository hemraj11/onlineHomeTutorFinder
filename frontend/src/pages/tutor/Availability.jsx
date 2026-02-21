import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiCalendar,
  FiClock,
  FiSave,
  FiPlus,
  FiX,
  FiCheck,
  FiCheckCircle,
  FiInfo,
  FiVideo,
  FiMapPin,
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Loader from "../../components/common/Loader";
import { tutorService } from "../../services/tutorService";
import { formatDate, formatTime } from "../../utils/formatDate";

const Availability = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [availability, setAvailability] = useState({
    days: [],
    timeSlots: [],
  });
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [newTimeSlot, setNewTimeSlot] = useState({ start: "", end: "" });

  const weekDays = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profileRes, bookingsRes] = await Promise.all([
        tutorService.getProfile(),
        tutorService.getMyBookings({ status: "accepted", limit: 10 }),
      ]);

      const tutorData = profileRes.success ? profileRes.data : profileRes;

      setAvailability(
        tutorData.availability || { days: [], timeSlots: [] }
      );
      setUpcomingSessions(bookingsRes.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDayToggle = (day) => {
    const dayLower = day.toLowerCase();
    setAvailability((prev) => ({
      ...prev,
      days: prev.days.includes(dayLower)
        ? prev.days.filter((d) => d !== dayLower)
        : [...prev.days, dayLower],
    }));
  };

  const addTimeSlot = () => {
    if (newTimeSlot.start && newTimeSlot.end) {
      setAvailability((prev) => ({
        ...prev,
        timeSlots: [...prev.timeSlots, { ...newTimeSlot }],
      }));
      setNewTimeSlot({ start: "", end: "" });
    }
  };

  const removeTimeSlot = (index) => {
    setAvailability((prev) => ({
      ...prev,
      timeSlots: prev.timeSlots.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      await tutorService.updateAvailability(availability);
      setMessage({ type: "success", text: "Schedule updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update schedule",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader /></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-12">
      {/* Premium Header */}
      <div className="relative overflow-hidden bg-white px-8 py-10 rounded-[2.5rem] shadow-xl border border-gray-100">
        <div className="absolute top-0 right-0 -m-12 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-40" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-primary-50 text-primary-600 text-xs font-bold uppercase tracking-wider">
              <FiClock className="w-3.5 h-3.5" /> Time Management
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Academic Schedule</h1>
            <p className="text-gray-500 max-w-md font-medium">Define your teaching availability and manage upcoming sessions with your students.</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="h-16 px-10 bg-primary-600 text-white font-black rounded-2xl hover:bg-primary-700 transition-all shadow-xl shadow-primary-200 flex items-center gap-3 disabled:opacity-50"
          >
            {saving ? "Updating..." : <><FiSave className="w-6 h-6" /> Save Weekly Schedule</>}
          </button>
        </div>
      </div>

      {/* Message Feedback */}
      <AnimatePresence>
        {message.text && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`p-6 rounded-3xl font-bold flex items-center gap-3 shadow-lg ${message.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"
              }`}
          >
            {message.type === "success" ? <FiCheckCircle className="w-6 h-6" /> : <FiInfo className="w-6 h-6" />}
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Availability Settings */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-gray-100"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-600">
              <FiCalendar className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest text-sm">Working Days</h2>
          </div>

          <p className="text-gray-500 mb-8 font-medium">Select the days you are available to accept new booking requests.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {weekDays.map((day) => {
              const isSelected = availability.days.includes(day.toLowerCase());
              return (
                <button
                  key={day}
                  onClick={() => handleDayToggle(day)}
                  className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all group ${isSelected
                    ? "border-primary-600 bg-primary-50/50 shadow-md scale-105"
                    : "border-gray-50 bg-gray-50/30 hover:border-gray-200 hover:bg-gray-50"
                    }`}
                >
                  <span className={`font-bold ${isSelected ? 'text-primary-700' : 'text-gray-500'}`}>{day}</span>
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${isSelected ? "bg-primary-600 text-white shadow-lg" : "bg-white border border-gray-200"
                      }`}
                  >
                    {isSelected && <FiCheck className="w-4 h-4" />}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Time Slots */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-gray-100"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
              <FiClock className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest text-sm">Time Slots</h2>
          </div>

          {/* Add Time Slot Control */}
          <div className="bg-gray-50 rounded-[2rem] p-6 border border-gray-100 mb-8">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Add Custom Slot</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 space-y-2">
                <input
                  type="time"
                  value={newTimeSlot.start}
                  onChange={(e) => setNewTimeSlot({ ...newTimeSlot, start: e.target.value })}
                  className="w-full h-14 px-5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-900"
                />
              </div>
              <div className="flex-1 space-y-2">
                <input
                  type="time"
                  value={newTimeSlot.end}
                  onChange={(e) => setNewTimeSlot({ ...newTimeSlot, end: e.target.value })}
                  className="w-full h-14 px-5 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-900"
                />
              </div>
              <button
                onClick={addTimeSlot}
                className="w-14 h-14 bg-gray-900 text-white rounded-2xl flex items-center justify-center hover:bg-black transition-all shadow-xl shadow-gray-200 flex-shrink-0"
              >
                <FiPlus className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Time Slots Scrollable List */}
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
            {availability.timeSlots.length > 0 ? (
              availability.timeSlots.map((slot, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center justify-between p-6 bg-white rounded-3xl border border-gray-100 shadow-sm group hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                      <FiClock />
                    </div>
                    <span className="font-black text-gray-900 text-lg">
                      {slot.start} — {slot.end}
                    </span>
                  </div>
                  <button
                    onClick={() => removeTimeSlot(index)}
                    className="p-3 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                  >
                    <FiX className="w-6 h-6" />
                  </button>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-20 bg-gray-50/50 rounded-[2rem] border-2 border-dashed border-gray-100">
                <FiClock className="w-12 h-12 mx-auto mb-4 text-gray-200" />
                <p className="text-gray-400 font-bold">No active time slots</p>
                <p className="text-xs text-gray-400 mt-1">Configure your working hours above</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Upcoming Sessions Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[3rem] shadow-xl p-10 border border-gray-100 overflow-hidden"
      >
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
              <FiCheckCircle className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Confirmed Sessions</h2>
          </div>
          {upcomingSessions.length > 0 && <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-black uppercase tracking-wider">{upcomingSessions.length} active</span>}
        </div>

        {upcomingSessions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingSessions.map((session, index) => (
              <motion.div
                key={session._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="bg-gray-50/50 border border-gray-100 rounded-[2rem] p-6 hover:shadow-xl hover:bg-white transition-all group"
              >
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={session.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.student?.name || 'S')}&size=80&background=random`}
                    alt={session.student?.name}
                    className="w-16 h-16 rounded-[1.25rem] object-cover shadow-lg group-hover:scale-105 transition-transform"
                  />
                  <div>
                    <h3 className="font-black text-gray-900 leading-tight truncate max-w-[150px]">{session.student?.name}</h3>
                    <p className="text-primary-600 font-bold text-xs uppercase tracking-wider">{session.subject}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Date</span>
                    <span className="text-gray-900 font-black">{formatDate(session.startDate || session.sessionDate)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Time Slot</span>
                    <span className="text-indigo-600 font-black bg-indigo-50 px-2.5 py-1 rounded-lg">
                      {session.preferredSchedule?.timeSlot?.start || formatTime(session.sessionTime)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Method</span>
                    <span className="flex items-center gap-1.5 text-gray-700 font-bold capitalize">
                      {session.mode === 'online' ? <FiVideo className="text-blue-500" /> : <FiMapPin className="text-amber-500" />}
                      {session.mode || session.sessionType}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-gray-50/30 rounded-[2.5rem] border-2 border-dashed border-gray-100">
            <FiCalendar className="w-16 h-16 mx-auto mb-4 text-gray-200" />
            <h3 className="text-2xl font-black text-gray-900 tracking-tight mb-2">Academic Silence</h3>
            <p className="text-gray-500 font-medium">Your schedule is currently clear. This will fill up as you accept requests.</p>
          </div>
        )}
      </motion.div>

      {/* Pro Tip Section */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600 rounded-full blur-[100px] opacity-20 -m-32" />
        <div className="relative flex flex-col md:flex-row items-center gap-10">
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center flex-shrink-0 animate-bounce">
            <FiInfo className="w-10 h-10 text-primary-400" />
          </div>
          <div className="space-y-3 text-center md:text-left">
            <h3 className="text-2xl font-black tracking-tight">Consistency breeds success.</h3>
            <p className="text-gray-400 max-w-2xl font-medium">Keeping your availability updated prevents scheduling conflicts and significantly improves your tutor rating, making you more visible to high-quality student leads.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Availability;
