import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiShield } from 'react-icons/fi';
import PageTransition from '../../components/common/PageTransition';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail } from '../../utils/validators';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email structure required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid digital protocol (email)';
    }
    if (!formData.password) {
      newErrors.password = 'Authentication key missing';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        const dashboardRoutes = {
          student: '/student/dashboard',
          tutor: '/tutor/dashboard',
          admin: '/admin/dashboard',
        };
        navigate(dashboardRoutes[result.user.role] || from, { replace: true });
      }
    } catch (err) {
      setErrors({ general: "Authentication failed. Verify credentials." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center bg-white relative overflow-hidden px-4">
        {/* Abstract Backgrounds */}
        <div className="absolute top-0 right-0 -m-32 w-96 h-96 bg-primary-100 rounded-full blur-[100px] opacity-40 animate-pulse" />
        <div className="absolute bottom-0 left-0 -m-32 w-96 h-96 bg-indigo-100 rounded-full blur-[100px] opacity-40" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "circOut" }}
          className="w-full max-w-lg relative z-10"
        >
          <div className="bg-white rounded-[3rem] p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-gray-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gray-50 rounded-bl-[3rem] -z-0" />

            {/* Header */}
            <div className="relative z-10 space-y-4 mb-12">
              <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center shadow-2xl">
                <FiShield className="text-white w-8 h-8" />
              </div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Welcome Back</h1>
              <p className="text-gray-500 font-medium">Log in to your account.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email Address"
                    className={`w-full h-14 pl-14 pr-6 bg-gray-50 border-2 rounded-2xl outline-none transition-all font-bold ${errors.email ? 'border-rose-200 bg-rose-50' : 'border-transparent focus:border-primary-500 focus:bg-white'
                      }`}
                  />
                </div>
                {errors.email && <p className="text-[10px] font-bold text-rose-500 ml-1">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Password"
                    className={`w-full h-14 pl-14 pr-14 bg-gray-50 border-2 rounded-2xl outline-none transition-all font-bold ${errors.password ? 'border-rose-200 bg-rose-50' : 'border-transparent focus:border-primary-500 focus:bg-white'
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
                {errors.password && <p className="text-[10px] font-bold text-rose-500 ml-1">{errors.password}</p>}
              </div>

              <div className="flex items-center justify-between py-2">
                <label className="flex items-center gap-2 group cursor-pointer">
                  <input type="checkbox" required className="w-5 h-5 rounded-lg border-2 border-gray-100 text-primary-600 focus:ring-primary-500 transition-all cursor-pointer" />
                  <span className="text-sm font-black text-gray-500 group-hover:text-gray-900">Remember me</span>
                </label>
                <Link to="/forgot-password" title="Forgot Password" className="text-sm font-black text-primary-600 hover:text-primary-800 tracking-tight">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-16 bg-gray-900 text-white font-black text-xl rounded-2xl hover:bg-black hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl flex items-center justify-center gap-3 group"
              >
                {loading ? "Logging in..." : "Login"} <FiArrowRight className="group-hover:translate-x-1 transition-all" />
              </button>
            </form>

            {/* General Errors */}
            {errors.general && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-rose-50 rounded-2xl border border-rose-100 text-center"
              >
                <p className="text-sm font-black text-rose-600">{errors.general}</p>
              </motion.div>
            )}

            {/* Link to Signup */}
            <div className="mt-12 text-center relative z-10">
              <p className="text-gray-500 font-bold">
                {"Don't have an account? "}
                <Link to="/register" className="text-primary-600 font-black hover:text-primary-800 ml-1 underline underline-offset-4">Sign Up</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
};

export default Login;
