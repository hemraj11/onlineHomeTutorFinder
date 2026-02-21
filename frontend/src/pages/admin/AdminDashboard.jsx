import React from 'react';
import Chart from 'react-apexcharts';
import { motion } from 'framer-motion';
import { FiUsers, FiUserCheck, FiTarget, FiActivity, FiZap, FiShield, FiTrendingUp } from 'react-icons/fi';

const AdminDashboard = () => {
  // Stats Data
  const stats = [
    {
      title: 'Global Users',
      value: '1.2K',
      icon: FiUsers,
      color: 'from-blue-600 to-indigo-600 shadow-blue-500/20',
      change: '+12% month-over-month'
    },
    {
      title: 'Verified Tutors',
      value: '420',
      icon: FiUserCheck,
      color: 'from-emerald-600 to-teal-500 shadow-emerald-500/20',
      change: '+5% last week'
    },
    {
      title: 'Active Students',
      value: '820',
      icon: FiTarget,
      color: 'from-indigo-600 to-primary-600 shadow-indigo-500/20',
      change: '+8% higher vs avg'
    },
    {
      title: 'Service Uptime',
      value: '99.9%',
      icon: FiActivity,
      color: 'from-rose-500 to-pink-500 shadow-rose-500/20',
      change: 'Systems stable'
    },
  ];

  // Chart Data
  const userRoleData = [
    { name: 'Students', value: 820 },
    { name: 'Tutors', value: 420 },
  ];

  const pieSeries = userRoleData.map(item => item.value);

  const pieOptions = {
    chart: {
      type: 'donut',
      fontFamily: 'Outfit, sans-serif',
    },
    labels: userRoleData.map(item => item.name),
    colors: ['#2563eb', '#10b981'],
    legend: {
      position: 'bottom',
      fontSize: '12px',
      fontWeight: 700,
      fontFamily: 'Outfit',
      labels: {
        colors: '#6b7280'
      }
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      width: 0,
    },
    plotOptions: {
      pie: {
        donut: {
          size: '75%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total Nodes',
              color: '#111827',
              formatter: () => '1,240'
            }
          }
        }
      }
    },
    tooltip: {
      y: {
        formatter: val => `${val} users`,
      },
    },
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative p-10 bg-gray-900 rounded-[3rem] overflow-hidden shadow-2xl border border-white/5"
      >
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary-600 rounded-full blur-[150px] opacity-20 -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-lg text-white text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-md border border-white/10">
              <FiShield className="text-primary-400" /> Administrative Dashboard
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">System Status: <span className="text-emerald-400">Optimal</span></h1>
            <p className="text-lg text-gray-400 font-medium max-w-xl">Manage the platform, monitor users, and oversee tutor verifications. All systems are currently operational.</p>
          </div>
          <div className="hidden lg:flex items-center gap-4">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center border border-white/5 group hover:bg-white/10 transition-all">
              <FiZap className="w-10 h-10 text-yellow-400 animate-pulse" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="group p-8 bg-white rounded-[2.5rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-gray-100 hover:shadow-2xl transition-all relative overflow-hidden"
          >
            <div className="flex flex-col gap-6 relative z-10">
              <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center shadow-xl`}>
                <stat.icon className="w-7 h-7 text-white" />
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">{stat.title}</p>
                <h3 className="text-4xl font-black text-gray-900 tracking-tighter">{stat.value}</h3>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg w-fit">
                <FiTrendingUp className="w-3 h-3" /> {stat.change}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Analytics Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* User Distribution */}
        <div className="lg:col-span-5 bg-white p-10 rounded-[3rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">User Distribution</h2>
            <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
              <FiActivity className="text-gray-400" />
            </div>
          </div>
          <div className="relative">
            <Chart
              options={pieOptions}
              series={pieSeries}
              type="donut"
              height={320}
            />
          </div>
        </div>

        {/* System Activity Hub */}
        <div className="lg:col-span-7 bg-white p-10 rounded-[3rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)] border border-gray-100 relative overflow-hidden">
          <div className="flex items-center justify-between mb-10">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Active Systems</h2>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Real-time status monitoring</p>
            </div>
          </div>

          <div className="space-y-6">
            {[
              { label: 'Cloud Synchronizer', progress: 94, status: 'Active', color: 'bg-primary-500' },
              { label: 'Security Firewall', progress: 100, status: 'Active', color: 'bg-emerald-500' },
              { label: 'Payment Gateway', progress: 82, status: 'Stable', color: 'bg-indigo-500' },
            ].map((protocol) => (
              <div key={protocol.label} className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-sm font-black text-gray-900">{protocol.label}</span>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{protocol.status}</span>
                </div>
                <div className="h-4 bg-gray-50 rounded-full overflow-hidden border border-gray-100 p-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${protocol.progress}%` }}
                    transition={{ duration: 1.5, ease: "circOut" }}
                    className={`h-full ${protocol.color} rounded-full`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-gray-50 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white shadow-sm rounded-xl flex items-center justify-center">
                <FiActivity className="text-emerald-500" />
              </div>
              <span className="text-sm font-bold text-gray-600">All security patches have been synchronized successfully.</span>
            </div>
            <button className="text-[10px] font-black text-primary-600 uppercase tracking-widest hover:underline">Details</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
