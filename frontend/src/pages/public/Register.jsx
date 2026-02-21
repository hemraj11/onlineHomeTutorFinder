import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiPhone, FiBook, FiUsers, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import PageTransition from '../../components/common/PageTransition';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail, validatePassword, validateName } from '../../utils/validators';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'student',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!validateName(formData.name)) {
      newErrors.name = 'Pseudonym / Name structure invalid';
    }
    if (!formData.email) {
      newErrors.email = 'Digital address required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid email protocol';
    }
    if (!validatePassword(formData.password)) {
      newErrors.password = 'Auth key min-length: 6';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Keys synchronization failed';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: formData.role,
      });
      if (result.success) {
        const dashboardRoutes = {
          student: '/student/dashboard',
          tutor: '/tutor/dashboard',
        };
        navigate(dashboardRoutes[formData.role] || '/', { replace: true });
      }
    } catch (err) {
      setErrors({ general: "Initialization failed. Digital address may be in use." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center bg-white relative overflow-hidden px-4">
        {/* Abstract Backgrounds */}
        <div className="absolute top-0 left-0 -m-32 w-96 h-96 bg-primary-50 rounded-full blur-[100px] opacity-40 animate-pulse" />
        <div className="absolute bottom-0 right-0 -m-32 w-96 h-96 bg-indigo-50 rounded-full blur-[100px] opacity-40" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "circOut" }}
          className="w-full max-w-2xl relative z-10"
        >
          <div className="bg-white rounded-[3rem] p-10 md:p-14 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-gray-100 relative overflow-hidden">
            {/* Header */}
            <div className="relative z-10 space-y-4 mb-12 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-900 rounded-lg text-white text-[10px] font-black uppercase tracking-widest mx-auto">
                Create Account
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter">Create an Account</h1>
              <p className="text-gray-500 font-medium">Choose your role to get started.</p>
            </div>

            {/* Role Selection - Premium Cards */}
            <div className="grid grid-cols-2 gap-6 mb-12 relative z-10">
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, role: 'student' }))}
                className={`relative group p-8 rounded-[2.5rem] border-2 transition-all duration-500 text-left overflow-hidden ${formData.role === 'student'
                  ? 'border-primary-600 bg-primary-600 shadow-2xl shadow-primary-200'
                  : 'border-gray-50 bg-gray-50 hover:border-gray-200'
                  }`}
              >
                {formData.role === 'student' && (
                  <motion.div layoutId="role-bg" className="absolute inset-0 bg-primary-600 -z-0" />
                )}
                <div className="relative z-10 space-y-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors duration-500 ${formData.role === 'student' ? 'bg-white text-primary-600' : 'bg-white text-gray-400'}`}>
                    <FiUsers className="w-8 h-8" />
                  </div>
                  <div>
                    <p className={`text-xl font-black leading-tight ${formData.role === 'student' ? 'text-white' : 'text-gray-900'}`}>I am a <br /> Student</p>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mt-2 ${formData.role === 'student' ? 'text-primary-100' : 'text-gray-400'}`}>Learning Journey</p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, role: 'tutor' }))}
                className={`relative group p-8 rounded-[2.5rem] border-2 transition-all duration-500 text-left overflow-hidden ${formData.role === 'tutor'
                  ? 'border-indigo-600 bg-indigo-600 shadow-2xl shadow-indigo-200'
                  : 'border-gray-50 bg-gray-50 hover:border-gray-200'
                  }`}
              >
                {formData.role === 'tutor' && (
                  <motion.div layoutId="role-bg" className="absolute inset-0 bg-indigo-600 -z-0" />
                )}
                <div className="relative z-10 space-y-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors duration-500 ${formData.role === 'tutor' ? 'bg-white text-indigo-600' : 'bg-white text-gray-400'}`}>
                    <FiBook className="w-8 h-8" />
                  </div>
                  <div>
                    <p className={`text-xl font-black leading-tight ${formData.role === 'tutor' ? 'text-white' : 'text-gray-900'}`}>I am a <br /> Tutor</p>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mt-2 ${formData.role === 'tutor' ? 'text-indigo-100' : 'text-gray-400'}`}>Sharing Knowledge</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={`w-full h-14 pl-14 pr-6 bg-gray-50 border-2 rounded-2xl outline-none transition-all font-bold ${errors.name ? 'border-rose-200 bg-rose-50' : 'border-transparent focus:border-primary-500 focus:bg-white'
                      }`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="hello@example.com"
                    className={`w-full h-14 pl-14 pr-6 bg-gray-50 border-2 rounded-2xl outline-none transition-all font-bold ${errors.email ? 'border-rose-200 bg-rose-50' : 'border-transparent focus:border-primary-500 focus:bg-white'
                      }`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                <div className="relative">
                  <FiPhone className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+977-XXXXXXXXXX"
                    className="w-full h-14 pl-14 pr-6 bg-gray-50 border-2 border-transparent rounded-2xl outline-none transition-all font-bold focus:border-primary-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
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
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat Password"
                  className={`w-full h-14 px-6 bg-gray-50 border-2 rounded-2xl outline-none transition-all font-bold ${errors.confirmPassword ? 'border-rose-200 bg-rose-50' : 'border-transparent focus:border-primary-500 focus:bg-white'
                    }`}
                />
              </div>

              <div className="md:col-span-2 py-4">
                <label className="flex items-start gap-3 group cursor-pointer">
                  <input type="checkbox" required className="w-6 h-6 rounded-lg border-2 border-gray-100 text-primary-600 focus:ring-primary-500 transition-all cursor-pointer mt-0.5" />
                  <span className="text-sm font-bold text-gray-500 leading-snug">
                    I acknowledge and agree to the <Link to="/terms" className="text-primary-600 font-black hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-primary-600 font-black hover:underline">Privacy Policy</Link>.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="md:col-span-2 h-20 bg-gray-900 text-white font-black text-2xl rounded-[1.5rem] hover:bg-black hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl flex items-center justify-center gap-3 group"
              >
                {loading ? "Signing up..." : "Sign Up"} <FiArrowRight className="group-hover:translate-x-1 transition-all" />
              </button>
            </form>

            {/* General Errors */}
            {errors.general && (
              <div className="mt-8 p-4 bg-rose-50 rounded-2xl border border-rose-100 text-center">
                <p className="text-sm font-black text-rose-600">{errors.general}</p>
              </div>
            )}

            {/* Footer */}
            <div className="mt-12 text-center relative z-10">
              <p className="text-gray-500 font-bold">
                {"Already have an account? "}
                <Link to="/login" className="text-primary-600 font-black hover:text-primary-800 ml-1 underline underline-offset-4 tracking-tight">Login</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
};

export default Register;
