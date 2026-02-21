import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLock, FiEye, FiEyeOff, FiArrowRight, FiShield } from 'react-icons/fi';
import PageTransition from '../../components/common/PageTransition';
import { authService } from '../../services/authService';

const ResetPassword = () => {
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const { token } = useParams();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const result = await authService.resetPassword(token, formData.password);
            if (result.success) {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password');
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
                                <FiShield className="text-white w-8 h-8" />
                            </div>
                            <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Reset Password</h1>
                            <p className="text-gray-500 font-medium">Enter your new authentication credentials.</p>
                        </div>

                        {!success ? (
                            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">New Password</label>
                                    <div className="relative">
                                        <FiLock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="New Password"
                                            className={`w-full h-14 pl-14 pr-14 bg-gray-50 border-2 rounded-2xl outline-none transition-all font-bold ${error ? 'border-rose-200 bg-rose-50' : 'border-transparent focus:border-primary-500 focus:bg-white'
                                                }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900"
                                        >
                                            {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Confirm New Password</label>
                                    <div className="relative">
                                        <FiLock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            placeholder="Confirm New Password"
                                            className={`w-full h-14 pl-14 pr-14 bg-gray-50 border-2 rounded-2xl outline-none transition-all font-bold ${error ? 'border-rose-200 bg-rose-50' : 'border-transparent focus:border-primary-500 focus:bg-white'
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
                                    {loading ? "Resetting..." : "Reset Password"} <FiArrowRight className="group-hover:translate-x-1 transition-all" />
                                </button>
                            </form>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-8 text-center"
                            >
                                <div className="p-8 bg-green-50 rounded-[2rem] border border-green-100 italic font-medium text-green-700">
                                    Password reset successful! Redirecting you to the login page...
                                </div>
                                <Link
                                    to="/login"
                                    className="w-full h-16 bg-gray-900 text-white font-black text-xl rounded-2xl hover:bg-black hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl flex items-center justify-center gap-3 group"
                                >
                                    Login Now
                                </Link>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </div>
        </PageTransition>
    );
};

export default ResetPassword;
