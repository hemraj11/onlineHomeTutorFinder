import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX, FiUser, FiLogOut, FiHome, FiUsers, FiInfo, FiMail, FiChevronRight } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const publicLinks = [
    { name: 'Home', path: '/', icon: FiHome },
    { name: 'Find Tutors', path: '/tutors', icon: FiUsers },
    { name: 'About', path: '/about', icon: FiInfo },
    { name: 'Contact', path: '/contact', icon: FiMail },
  ];

  const getDashboardLink = () => {
    switch (user?.role) {
      case 'student': return '/student/dashboard';
      case 'tutor': return '/tutor/dashboard';
      case 'admin': return '/admin/dashboard';
      default: return '/';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowDropdown(false);
    setIsOpen(false);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${scrolled ? 'pt-2' : 'pt-0'
      }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`relative flex items-center justify-between h-20 transition-all duration-500 rounded-3xl ${scrolled
          ? 'glass-card px-8 shadow-2xl'
          : 'bg-transparent px-2'
          }`}>
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-3"
            >
              <div className="w-12 h-12 bg-gray-900 rounded-[1rem] flex items-center justify-center shadow-lg group-hover:bg-primary-600 transition-colors duration-300">
                <span className="text-white font-black text-2xl tracking-tighter">TF</span>
              </div>
              <div className="flex flex-col -space-y-1">
                <span className="font-black text-xl text-gray-900 tracking-tight">TutorFinder</span>
                <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest">Connect & Learn</span>
              </div>
            </motion.div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2 bg-gray-100/50 p-1.5 rounded-2xl">
            {publicLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all duration-300
                    ${isActive
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Auth Buttons / User Menu */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-3 pl-2 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-2xl hover:bg-white hover:shadow-md transition-all duration-300"
                >
                  <img
                    src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=111827&color=fff&bold=true`}
                    alt={user?.name}
                    className="w-9 h-9 rounded-xl object-cover shadow-sm"
                  />
                  <div className="flex flex-col items-start -space-y-0.5">
                    <span className="font-black text-xs text-gray-900">{user?.name?.split(' ')[0]}</span>
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">{user?.role}</span>
                  </div>
                </button>

                <AnimatePresence>
                  {showDropdown && (
                    <>
                      <div className="fixed inset-0 z-0" onClick={() => setShowDropdown(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className="absolute right-0 mt-3 w-56 glass-card rounded-2xl shadow-2xl p-2 z-10 border border-gray-100 overflow-hidden"
                      >
                        <Link
                          to={getDashboardLink()}
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center justify-between px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition-all font-bold group"
                        >
                          <div className="flex items-center gap-3">
                            <FiUser className="w-4 h-4 text-gray-400 group-hover:text-primary-600" />
                            Dashboard
                          </div>
                          <FiChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all" />
                        </Link>
                        <hr className="my-1 border-gray-50" />
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-all font-bold group"
                        >
                          <FiLogOut className="w-4 h-4 text-red-400 group-hover:text-red-600" />
                          Logout
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="px-6 py-2.5 text-sm font-black text-gray-600 hover:text-gray-900 transition-colors">
                  Login
                </Link>
                <Link to="/register">
                  <button className="h-12 px-8 bg-gray-900 text-white font-black rounded-xl hover:bg-black hover:scale-[1.05] transition-all shadow-xl shadow-gray-200">
                    Sign Up
                  </button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="w-12 h-12 flex items-center justify-center rounded-xl bg-gray-50 text-gray-900 border border-gray-100 active:scale-95 transition-all"
            >
              {isOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-24 left-4 right-4 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden md:hidden z-50"
          >
            <div className="p-4 space-y-2">
              {publicLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center justify-between px-6 py-4 rounded-2xl text-base font-black transition-all
                      ${isActive
                        ? 'bg-gray-900 text-white shadow-lg'
                        : 'text-gray-500 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-4">
                      <link.icon className={`w-5 h-5 ${isActive ? 'text-primary-400' : 'text-gray-400'}`} />
                      {link.name}
                    </div>
                    <FiChevronRight className={`w-4 h-4 opacity-50 ${isActive ? 'text-white' : ''}`} />
                  </Link>
                );
              })}

              <div className="pt-4 mt-2 border-t border-gray-50 space-y-3">
                {isAuthenticated ? (
                  <>
                    <Link
                      to={getDashboardLink()}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-4 px-6 py-4 rounded-2xl text-base font-black text-gray-600 hover:bg-gray-50"
                    >
                      <FiUser className="w-5 h-5 text-gray-400" />
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-base font-black text-red-600 hover:bg-red-50"
                    >
                      <FiLogOut className="w-5 h-5 text-red-400" />
                      Logout
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3 p-2">
                    <Link to="/login" className="w-full" onClick={() => setIsOpen(false)}>
                      <button className="w-full h-14 bg-gray-50 text-gray-900 font-bold rounded-2xl">Login</button>
                    </Link>
                    <Link to="/register" className="w-full" onClick={() => setIsOpen(false)}>
                      <button className="w-full h-14 bg-gray-900 text-white font-bold rounded-2xl shadow-xl">Sign Up</button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
