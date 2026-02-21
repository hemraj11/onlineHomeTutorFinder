import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiStar,
  FiMessageCircle,
  FiSend,
  FiCheckCircle,
  FiArrowRight,
  FiUser,
  FiAward
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/common/Loader";
import { tutorService } from "../../services/tutorService";
import { formatDate } from "../../utils/formatDate";

const TutorReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [showRespondModal, setShowRespondModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [response, setResponse] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const [reviewsRes, statsRes] = await Promise.all([
        tutorService.getMyReviews(),
        tutorService.getReviewStats(),
      ]);
      setReviews(reviewsRes.data || []);
      setStats(statsRes);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespondClick = (review) => {
    setSelectedReview(review);
    setResponse(review.tutorResponse || "");
    setShowRespondModal(true);
  };

  const handleSubmitResponse = async () => {
    if (!selectedReview || !response.trim()) return;
    setActionLoading(true);
    try {
      await tutorService.respondToReview(selectedReview._id, {
        response: response.trim(),
      });
      setShowRespondModal(false);
      setResponse("");
      fetchReviews();
    } catch (error) {
      console.error("Error responding to review:", error);
    } finally {
      setActionLoading(false);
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
              <FiAward className="w-3.5 h-3.5" /> Reputation Management
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Student Feedback</h1>
            <p className="text-gray-500 max-w-md font-medium">Your teaching impact as seen through your students' eyes. Respond to feedback and build your brand.</p>
          </div>
          <div className="flex items-center gap-6 bg-gray-50 p-6 rounded-3xl border border-gray-100">
            <div className="text-center">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Global Rating</p>
              <p className="text-4xl font-black text-primary-600 tracking-tighter">{stats.averageRating?.toFixed(1) || "0.0"}</p>
            </div>
            <div className="h-10 w-px bg-gray-200" />
            <div className="text-center">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Total Voices</p>
              <p className="text-4xl font-black text-gray-900 tracking-tighter">{stats.totalReviews}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Dashboard Grid */}
      <div className="grid lg:grid-cols-3 gap-10">
        {/* Rating Insights Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-1 bg-white rounded-[2.5rem] shadow-xl p-10 border border-gray-100 h-fit"
        >
          <h2 className="text-xl font-black text-gray-900 mb-8 border-b border-gray-50 pb-4">Distribution</h2>
          <div className="space-y-5">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.ratingDistribution?.[rating] || 0;
              const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
              return (
                <div key={rating} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1 text-gray-600">{rating} <FiStar className="w-3 h-3 fill-yellow-400 text-yellow-400" /></span>
                    <span className="text-gray-400">{count} Reviews</span>
                  </div>
                  <div className="h-3 bg-gray-50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className={`h-full rounded-full ${rating >= 4 ? 'bg-gradient-to-r from-emerald-400 to-primary-500' :
                        rating === 3 ? 'bg-amber-400' : 'bg-rose-400'
                        }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 p-6 bg-indigo-50 rounded-3xl border border-indigo-100 flex items-start gap-4">
            <FiCheckCircle className="w-6 h-6 text-indigo-500 mt-1 flex-shrink-0" />
            <p className="text-sm font-medium text-indigo-700 leading-relaxed">
              High ratings improve your search visibility. Aim for a <span className="font-black">4.5+ average</span> to be featured.
            </p>
          </div>
        </motion.div>

        {/* Reviews List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight pl-2 flex items-center gap-3">
            <FiMessageCircle className="text-primary-500" /> Latest Testimonials
          </h2>

          {reviews.length > 0 ? (
            <div className="grid gap-6">
              {reviews.map((review, index) => (
                <motion.div
                  key={review._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all"
                >
                  <div className="flex flex-col sm:flex-row gap-6">
                    <img
                      src={review.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.student?.name || 'S')}&size=64&background=random`}
                      alt={review.student?.name}
                      className="w-16 h-16 rounded-2xl object-cover shadow-lg flex-shrink-0"
                    />

                    <div className="flex-1 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-black text-gray-900 mb-0.5">{review.student?.name}</h3>
                          <div className="flex items-center gap-2">
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <FiStar
                                  key={i}
                                  className={`w-3.5 h-3.5 ${i < review.rating ? "text-yellow-400 fill-current" : "text-gray-200"}`}
                                />
                              ))}
                            </div>
                            <span className="text-xs font-black text-gray-400 uppercase tracking-widest leading-none">• {formatDate(review.createdAt)}</span>
                          </div>
                        </div>
                        <div className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-black uppercase tracking-widest h-fit">
                          {review.booking?.subject || "General"}
                        </div>
                      </div>

                      <p className="text-gray-600 font-medium italic leading-relaxed pl-1">"{review.comment}"</p>

                      {/* Response Flow */}
                      {review.tutorResponse ? (
                        <div className="bg-gray-50 rounded-[1.5rem] p-6 border border-gray-100 border-l-4 border-l-primary-500 relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-4 opacity-5">
                            <FiSend className="w-12 h-12" />
                          </div>
                          <div className="flex items-center gap-2 mb-2">
                            <FiUser className="text-primary-600 w-3.5 h-3.5" />
                            <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest">You Responded</p>
                          </div>
                          <p className="text-sm text-gray-600 font-bold leading-relaxed">{review.tutorResponse}</p>
                          <button
                            onClick={() => handleRespondClick(review)}
                            className="text-xs font-black text-primary-600 hover:text-primary-800 transition-colors mt-3 flex items-center gap-1 group"
                          >
                            Edit Your Words <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleRespondClick(review)}
                          className="inline-flex items-center gap-2 px-6 h-12 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-all shadow-xl shadow-gray-200"
                        >
                          <FiMessageCircle /> Write Response
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[3rem] p-24 shadow-xl border border-dashed border-gray-200 text-center">
              <FiStar className="w-20 h-20 text-gray-100 mx-auto mb-6" />
              <h3 className="text-2xl font-black text-gray-900 tracking-tight mb-2">Silence is Golden?</h3>
              <p className="text-gray-500 font-medium max-w-sm mx-auto">Complete more sessions to build your library of student success stories.</p>
            </div>
          )}
        </div>
      </div>

      {/* Respond Modal - Glassmorphism */}
      <Modal
        isOpen={showRespondModal}
        onClose={() => { setShowRespondModal(false); setResponse(""); }}
        title="Engage with Student"
      >
        <div className="space-y-8 pt-4">
          <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={selectedReview?.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedReview?.student?.name || 'S')}&size=40`}
                alt={selectedReview?.student?.name}
                className="w-12 h-12 rounded-xl object-cover shadow-md"
              />
              <div>
                <h4 className="font-black text-gray-900">{selectedReview?.student?.name}</h4>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      className={`w-3.5 h-3.5 ${i < (selectedReview?.rating || 0) ? "text-yellow-400 fill-current" : "text-gray-200"}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-600 italic font-medium leading-relaxed">"{selectedReview?.comment}"</p>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Your Professional Response</label>
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              rows={5}
              placeholder="Thank the student for their feedback and mention your shared learning goals..."
              className="w-full p-6 bg-gray-50/50 border border-transparent rounded-[2rem] focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all resize-none shadow-inner"
            />
          </div>

          <div className="flex gap-4 pt-2">
            <button
              onClick={() => { setShowRespondModal(false); setResponse(""); }}
              className="flex-1 h-16 bg-white border-2 border-gray-100 rounded-2xl font-bold text-gray-600 hover:bg-gray-50 transition-all"
            >
              Discard
            </button>
            <button
              onClick={handleSubmitResponse}
              disabled={actionLoading || !response.trim()}
              className="flex-1 h-16 bg-gray-900 text-white rounded-2xl font-black shadow-xl shadow-gray-200 hover:bg-black transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {actionLoading ? "Transmitting..." : <><FiSend /> Finalize Response</>}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TutorReviews;
