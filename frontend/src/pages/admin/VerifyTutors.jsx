import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCheck,
  FiX,
  FiFileText,
  FiUser,
  FiBookOpen,
  FiDollarSign,
  FiMapPin,
  FiCalendar,
} from 'react-icons/fi';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';

const VerifyTutors = () => {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [verificationNote, setVerificationNote] = useState('');
  const [processing, setProcessing] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  });

  useEffect(() => {
    fetchPendingTutors();
  }, [pagination.page]);

  const fetchPendingTutors = async () => {
    try {
      setLoading(true);
      const data = await adminService.getPendingTutors({
        page: pagination.page,
        limit: pagination.limit,
      });
      if (data.success) {
        setTutors(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      toast.error('Failed to load pending tutors');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (status) => {
    if (!selectedTutor) return;

    // Validation: Require note for rejection
    if (status === 'rejected' && !verificationNote.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      setProcessing(true);
      await adminService.verifyTutor(selectedTutor._id, status, verificationNote);
      toast.success(`Tutor ${status} successfully`);
      setSelectedTutor(null);
      setVerificationNote('');
      fetchPendingTutors();
    } catch (error) {
      toast.error('Failed to update tutor status');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Verify Tutors</h1>
          <p className="text-gray-500">Review and approve tutor applications</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader />
        </div>
      ) : tutors.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-gray-100 text-center">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCheck className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">All Caught Up!</h3>
          <p className="text-gray-500">There are no pending tutor verifications at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutors.map((tutor) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              key={tutor._id}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={tutor.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(tutor.user?.name)}&background=random`}
                    alt={tutor.user?.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-bold text-gray-800">{tutor.user?.name}</h3>
                    <p className="text-sm text-gray-500">{tutor.user?.email}</p>
                  </div>
                </div>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                  Pending
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <FiBookOpen className="w-4 h-4 mt-0.5 text-primary-500" />
                  <span className="line-clamp-2">
                    {tutor.subjects.map(s => s.name).join(', ')}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiDollarSign className="w-4 h-4 text-green-500" />
                  <span>Rs. {tutor.hourlyRate}/hr</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiMapPin className="w-4 h-4 text-red-500" />
                  <span>{tutor.location?.city}, {tutor.location?.district}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedTutor(tutor)}
                className="w-full py-2 bg-primary-50 text-primary-600 font-medium rounded-lg hover:bg-primary-100 transition-colors"
              >
                Review Application
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Verification Modal */}
      <AnimatePresence>
        {selectedTutor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-gray-800">Review Application</h2>
                <button
                  onClick={() => setSelectedTutor(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Personal Info */}
                <section>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Personal Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Full Name</p>
                      <p className="font-medium">{selectedTutor.user?.name}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Email</p>
                      <p className="font-medium">{selectedTutor.user?.email}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Phone</p>
                      <p className="font-medium">{selectedTutor.user?.phone || 'N/A'}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Join Date</p>
                      <p className="font-medium">{new Date(selectedTutor.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </section>

                {/* Bio */}
                <section>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Bio</h3>
                  <p className="p-4 bg-gray-50 rounded-xl text-gray-700 leading-relaxed">
                    {selectedTutor.bio || 'No bio provided.'}
                  </p>
                </section>

                {/* Qualifications */}
                <section>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Qualifications</h3>
                  {selectedTutor.qualifications?.length > 0 ? (
                    <div className="space-y-3">
                      {selectedTutor.qualifications.map((qual, idx) => (
                        <div key={idx} className="p-4 bg-gray-50 rounded-xl flex items-start justify-between">
                          <div>
                            <p className="font-bold text-gray-800">{qual.degree}</p>
                            <p className="text-gray-600">{qual.institution}</p>
                            <p className="text-sm text-gray-500">Graduated: {qual.year}</p>
                          </div>
                          {qual.document && (
                            <a
                              href={qual.document}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-primary-600 hover:bg-primary-50 transition-colors"
                            >
                              <FiFileText />
                              View Doc
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No qualifications listed.</p>
                  )}
                </section>

                {/* Action Area */}
                <section className="border-t border-gray-100 pt-6">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Action</h3>
                  <div className="space-y-4">
                    <textarea
                      placeholder="Add a note (required for rejection)..."
                      className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[100px]"
                      value={verificationNote}
                      onChange={(e) => setVerificationNote(e.target.value)}
                    />
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleVerify('rejected')}
                        disabled={processing}
                        className="flex-1 py-3 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors disabled:opacity-50"
                      >
                        {processing ? 'Processing...' : 'Reject Application'}
                      </button>
                      <button
                        onClick={() => handleVerify('approved')}
                        disabled={processing}
                        className="flex-1 py-3 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20 disabled:opacity-50"
                      >
                        {processing ? 'Processing...' : 'Approve Application'}
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VerifyTutors;
