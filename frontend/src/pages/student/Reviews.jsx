'use client';

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiStar,
  FiEdit2,
  FiTrash2,
  FiMessageCircle,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiAlertCircle
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/common/Loader";
import { studentService } from "../../services/studentService";
import { formatDate } from "../../utils/formatDate";
import toast from "react-hot-toast";

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [editData, setEditData] = useState({ rating: 5, comment: "" });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const response = await studentService.getMyReviews();
      setReviews(response.data || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast.error("Failed to load your reviews");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (review) => {
    setSelectedReview(review);
    setEditData({ rating: review.rating, comment: review.comment });
    setShowEditModal(true);
  };

  const handleUpdateReview = async () => {
    if (!selectedReview) return;
    setActionLoading(true);
    try {
      await studentService.updateReview(selectedReview._id, editData);
      toast.success("Review updated successfully");
      setShowEditModal(false);
      fetchReviews();
    } catch (error) {
      console.error("Error updating review:", error);
      toast.error("Failed to update review");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!selectedReview) return;
    setActionLoading(true);
    try {
      await studentService.deleteReview(selectedReview._id);
      toast.success("Review deleted successfully");
      setShowDeleteModal(false);
      fetchReviews();
    } catch (error) {
      console.error("Error deleting review:", error);
      toast.error("Failed to delete review");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-12">
      {/* Premium Header */}
      <div className="relative overflow-hidden bg-white px-8 py-12 rounded-[2.5rem] shadow-xl border border-gray-100">
        <div className="absolute top-0 right-0 -m-12 w-80 h-80 bg-primary-50 rounded-full blur-3xl opacity-50" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-yellow-50 text-yellow-700 text-[10px] font-black uppercase tracking-wider">
              <FiStar className="w-3.5 h-3.5 fill-current" /> Feedback Ledger
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Your Contributions</h1>
            <p className="text-gray-500 max-w-md font-medium">Manage the reviews and ratings you've shared with the educating community.</p>
          </div>
          <div className="flex bg-gray-50 p-6 rounded-[2rem] border border-gray-100 gap-8">
            <div className="text-center">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Posts</p>
              <p className="text-2xl font-black text-primary-600">{reviews.length}</p>
            </div>
            <div className="w-px h-10 bg-gray-200 self-center" />
            <div className="text-center">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Avg Rating</p>
              <p className="text-2xl font-black text-yellow-500">
                {reviews.length > 0 ? (reviews.reduce((a, b) => a + b.rating, 0) / reviews.length).toFixed(1) : '0.0'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 gap-6">
        {reviews.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {reviews.map((review, index) => (
              <motion.div
                key={review._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-white rounded-[2rem] p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all"
              >
                <div className="flex flex-col lg:flex-row gap-8">
                  {/* Tutor Info */}
                  <div className="lg:w-1/4 flex flex-col items-center text-center lg:items-start lg:text-left gap-4">
                    <div className="relative">
                      <img
                        src={review.tutor?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.tutor?.name || 'T')}&size=100&background=random`}
                        alt={review.tutor?.name}
                        className="w-24 h-24 rounded-3xl object-cover shadow-lg group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute -bottom-2 -right-2 bg-white p-1 rounded-xl shadow-md">
                        <div className="bg-emerald-50 text-emerald-600 p-1.5 rounded-lg">
                          <FiCheckCircle className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <Link to={`/tutors/${review.tutor?._id}`} className="text-xl font-black text-gray-900 hover:text-primary-600 transition-colors block">
                        {review.tutor?.name}
                      </Link>
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest bg-opacity-70 mt-2 inline-block">
                        {review.booking?.subject || 'General Session'}
                      </span>
                    </div>
                  </div>

                  {/* Review Content */}
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <FiStar
                            key={i}
                            className={`w-6 h-6 ${i < review.rating ? "text-yellow-400 fill-current" : "text-gray-100"}`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                        <FiCalendar className="w-4 h-4" /> Posted {formatDate(review.createdAt)}
                      </div>
                    </div>

                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-50 relative">
                      <FiMessageCircle className="absolute -top-3 -left-3 w-8 h-8 text-primary-100 opacity-50" />
                      <p className="text-gray-700 italic font-medium leading-relaxed relative z-10">"{review.comment}"</p>
                    </div>

                    {/* Tutor Response */}
                    {review.tutorResponse && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mt-6 p-6 bg-indigo-50/30 rounded-2xl border border-indigo-50 flex gap-4"
                      >
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shrink-0">
                          <FiAward className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Tutor's Rebuttal / Response</p>
                          <p className="text-sm font-bold text-gray-600 leading-relaxed">{review.tutorResponse}</p>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex lg:flex-col gap-3">
                    <button
                      onClick={() => handleEditClick(review)}
                      className="flex-1 lg:flex-none p-4 bg-gray-50 text-gray-600 rounded-2xl hover:bg-primary-50 hover:text-primary-600 transition-all shadow-sm flex items-center justify-center"
                    >
                      <FiEdit2 className="w-6 h-6" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedReview(review);
                        setShowDeleteModal(true);
                      }}
                      className="flex-1 lg:flex-none p-4 bg-gray-50 text-rose-400 rounded-2xl hover:bg-rose-50 hover:text-rose-600 transition-all shadow-sm flex items-center justify-center"
                    >
                      <FiTrash2 className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <div className="bg-white rounded-[3rem] p-24 text-center border-2 border-dashed border-gray-100">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8">
              <FiMessageCircle className="w-12 h-12 text-gray-200" />
            </div>
            <h3 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Voices of Experience</h3>
            <p className="text-gray-500 max-w-sm mx-auto mb-12 text-lg font-medium">You haven't shared your voice yet. Complete a session and inspire others with your honest feedback.</p>
            <Link to="/student/requests">
              <button className="h-16 px-12 bg-gray-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-2xl">Browse Completed Sessions</button>
            </Link>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Refine Feedback">
        <div className="space-y-8 pt-4">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 text-center block">Update Your Rating</label>
            <div className="flex justify-center gap-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setEditData({ ...editData, rating: star })}
                  className="group outline-none"
                >
                  <FiStar
                    className={`w-10 h-10 transition-all duration-300 ${star <= editData.rating
                      ? "text-yellow-400 fill-current scale-110 drop-shadow-md"
                      : "text-gray-200 hover:text-yellow-200 group-hover:scale-110"
                      }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Testimonial Detail</label>
            <textarea
              value={editData.comment}
              onChange={(e) => setEditData({ ...editData, comment: e.target.value })}
              rows={5}
              className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all resize-none italic font-medium"
            />
          </div>

          <div className="flex gap-4 pt-2">
            <button
              onClick={() => setShowEditModal(false)}
              className="flex-1 h-14 bg-white border-2 border-gray-100 rounded-xl font-bold text-gray-500 hover:bg-gray-50"
            >
              Retract
            </button>
            <button
              onClick={handleUpdateReview}
              className="flex-1 h-14 bg-primary-600 text-white font-black rounded-xl shadow-xl shadow-primary-100 hover:bg-primary-700"
            >
              {actionLoading ? "Updating..." : "Publish Edits"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Irreversible Action">
        <div className="space-y-8 pt-4">
          <div className="flex items-center gap-4 p-6 bg-red-50 rounded-2xl border border-red-100">
            <FiAlertCircle className="w-10 h-10 text-rose-500 shrink-0" />
            <p className="text-gray-700 font-bold leading-relaxed">You are about to permanently remove this testimonial. This action cannot be reversed within the ecosystem.</p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="flex-1 h-14 bg-white border-2 border-gray-100 rounded-xl font-bold text-gray-500 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteReview}
              className="flex-1 h-14 bg-rose-600 text-white font-black rounded-xl shadow-xl shadow-rose-100 hover:bg-rose-700 transition-all"
            >
              {actionLoading ? "Processing..." : "Confirm Removal"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Reviews;
