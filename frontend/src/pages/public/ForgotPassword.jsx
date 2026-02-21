import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiArrowRight, FiArrowLeft, FiSend } from 'react-icons/fi';
import PageTransition from '../../components/common/PageTransition';
import { authService } from '../../services/authService';
import { validateEmail } from '../../utils/validators';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            setError('Email is required');
            return;
        }
        if (!validateEmail(email)) {
            setError('Invalid email address');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const result = await authService.forgotPassword(email);
            if (result.success) {
                setSuccess(true);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset link');
        } finally {
            setLoading(false);
        }
    };

    return (
        <PageTransition>
            <div className="min-h-screen pt-24 pb-12 flex items-center justify-center bg-white relative overflow-hidden px-4">
                <div className="absolute top-0 right-0 -m-32 w-96 h-96 bg-primary-100 rounded-full blur-[100px] opacity-40 animate-pulse" />
                <div className="absolute bottom-0 left-0 -m-32 w-96 h-96 bg-indigo-100 rounded-full blur-[100px] opacity-40" />

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: "circOut" }}
                    className="w-full max-w-lg relative z-10"
                >
                    <div className="bg-white rounded-[3rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-gray-100 relative overflow-hidden">
                        <div className="relative z-10 space-y-4 mb-12">
                            <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center shadow-2xl">
                                <FiSend className="text-white w-8 h-8" />
                            </div>
                            <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Forgot Password</h1>
                            <p className="text-gray-500 font-medium">Enter your email and we'll send you a link to reset your password.</p>
                        </div>

                        {!success ? (
                            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                    <div className="relative">
                                        <FiMail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="Email Address"
                                            className={`w-full h-14 pl-14 pr-6 bg-gray-50 border-2 rounded-2xl outline-none transition-all font-bold ${error ? 'border-rose-200 bg-rose-50' : 'border-transparent focus:border-primary-500 focus:bg-white'
                                                }`}
                                        />
                                    </div>
                                    {error && <p className="text-[10px] font-bold text-rose-500 ml-1">{error}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-16 bg-gray-900 text-white font-black text-xl rounded-2xl hover:bg-black hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl flex items-center justify-center gap-3 group"
                                >
                                    {loading ? "Sending..." : "Send Reset Link"} <FiArrowRight className="group-hover:translate-x-1 transition-all" />
                                </button>

                                <div className="mt-6 text-center">
                                    <Link to="/login" className="text-sm font-black text-gray-500 hover:text-gray-900 flex items-center justify-center gap-2">
                                        <FiArrowLeft className="w-4 h-4" /> Back to Login
                                    </Link>
                                </div>
                            </form>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-8 text-center"
                            >
                                <div className="p-8 bg-green-50 rounded-[2rem] border border-green-100 italic font-medium text-green-700">
                                    We've sent a reset link to your email address. Please check your inbox and follow the instructions.
                                </div>
                                <Link
                                    to="/login"
                                    className="w-full h-16 bg-gray-900 text-white font-black text-xl rounded-2xl hover:bg-black hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl flex items-center justify-center gap-3 group"
                                >
                                    Return to Login
                                </Link>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </div>
        </PageTransition>
    );
};

export default ForgotPassword;
