import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome,
  FiUser,
  FiFileText,
  FiCalendar,
  FiStar,
  FiMenu,
  FiX,
  FiLogOut,
  FiChevronLeft,
  FiCheckCircle,
  FiGrid,
  FiActivity
} from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';

const TutorLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/tutor/dashboard', icon: FiGrid },
    { name: 'My Profile', path: '/tutor/profile', icon: FiUser },
    { name: 'Bookings', path: '/tutor/requests', icon: FiFileText },
    { name: 'Availability', path: '/tutor/availability', icon: FiCalendar },
    { name: 'Reviews', path: '/tutor/reviews', icon: FiStar },
  ];

  const sidebarVariants = {
    expanded: { width: '280px' },
    collapsed: { width: '90px' },
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex">
      {/* Mobile sidebar backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar - Premium Floating Glass (Dark) */}
      <motion.aside
        initial={false}
        animate={isCollapsed ? 'collapsed' : 'expanded'}
        variants={sidebarVariants}
        className={`fixed lg:sticky top-4 left-4 h-[calc(100vh-2rem)] z-[101] bg-gray-900 rounded-[2.5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] flex flex-col transition-all duration-500 ease-in-out border border-white/10
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-[120%] lg:translate-x-0'}`}
      >
        {/* Logo Section */}
        <div className="flex items-center justify-between h-24 px-6">
          <Link to="/" className="flex items-center gap-3 group overflow-hidden">
            <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shrink-0 shadow-2xl group-hover:scale-110 transition-transform">
              <span className="text-white font-black text-xl">TF</span>
            </div>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col -space-y-1"
              >
                <span className="font-black text-lg text-white tracking-tight whitespace-nowrap">Tutor Panel</span>
                <span className="text-[8px] font-black text-indigo-400 uppercase tracking-[0.3em]">Educator Portal</span>
              </motion.div>
            )}
          </Link>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex w-8 h-8 items-center justify-center text-gray-500 hover:text-white transition-colors"
          >
            <FiChevronLeft className={`w-6 h-6 transition-transform duration-500 ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
          <button
            className="lg:hidden p-2 text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        {/* User Identity Fragment */}
        <div className={`px-6 mb-8 transition-all ${isCollapsed ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100'}`}>
          <div className="p-4 bg-white/5 rounded-[1.5rem] border border-white/5 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-12 h-12 bg-indigo-500/10 rounded-bl-full -z-0" />
            <div className="flex items-center gap-3 relative z-10">
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=fff&color=111827&bold=true`}
                alt={user?.name}
                className="w-10 h-10 rounded-xl object-cover shrink-0 ring-2 ring-indigo-500/20"
              />
              <div className="min-w-0">
                <p className="font-black text-xs text-white truncate">{user?.name}</p>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-0.5">Educator</p>
              </div>
            </div>
            <div className="flex items-center justify-between px-1 relative z-10">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[8px] font-black text-gray-500 uppercase tracking-[0.2em]">Presence Active</span>
              </div>
              {user?.isVerified && <FiCheckCircle className="text-emerald-500 w-3 h-3" />}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-4 px-4 py-4 rounded-2xl font-black text-sm transition-all duration-300 relative group
                  ${isActive
                    ? 'bg-primary-600 text-white shadow-xl shadow-primary-500/20'
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                  }`}
              >
                <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-primary-400'}`} />
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="whitespace-nowrap"
                  >
                    {item.name}
                  </motion.span>
                )}
                {isActive && !isCollapsed && (
                  <motion.div layoutId="nav-glow-tutor" className="absolute right-2 w-1.5 h-1.5 bg-white rounded-full shadow-lg" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Action Zone - Logout */}
        <div className="p-4 mt-auto">
          <button
            onClick={logout}
            className={`flex items-center gap-4 px-5 py-4 w-full rounded-2xl font-black text-sm text-rose-400 hover:bg-rose-500 hover:text-white transition-all duration-300 group ${isCollapsed ? 'justify-center px-0' : ''}`}
          >
            <FiLogOut className={`w-5 h-5 shrink-0 transition-transform group-hover:-translate-x-1`} />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Experience Arena */}
      <div className="flex-1 flex flex-col">
        {/* Superior Top Bar */}
        <header className="h-24 flex items-center px-8 lg:px-12 sticky top-0 z-[90] bg-white/80 backdrop-blur-xl border-b border-gray-100/50">
          <button
            className="lg:hidden w-12 h-12 flex items-center justify-center rounded-xl bg-gray-900 text-white shadow-xl mr-4"
            onClick={() => setSidebarOpen(true)}
          >
            <FiMenu className="w-6 h-6" />
          </button>

          <div className="hidden lg:block">
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              {navItems.find(n => n.path === location.pathname)?.name || 'Dashboard'}
            </h2>
          </div>

          <div className="ml-auto flex items-center gap-6">
            <Link
              to="/"
              className="text-xs font-black text-gray-400 uppercase tracking-widest hover:text-primary-600 transition-colors"
            >
              Public Site
            </Link>
            <div className="w-px h-6 bg-gray-200 hidden md:block" />

            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-black text-gray-900 leading-none">{user?.name?.split(' ')[0]}</p>
                <p className={`text-[9px] font-black uppercase tracking-widest mt-1 ${user?.isVerified ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {user?.isVerified ? 'Verified' : 'Pending Verification'}
                </p>
              </div>
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=111827&color=fff&bold=true`}
                alt={user?.name}
                className="w-10 h-10 rounded-[1rem] object-cover ring-4 ring-gray-50"
              />
            </div>
          </div>
        </header>

        {/* Dynamic Canvas */}
        <main className="flex-1 p-6 md:p-10 lg:p-12 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4, ease: "circOut" }}
              className="max-w-[1400px] mx-auto"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default TutorLayout;
