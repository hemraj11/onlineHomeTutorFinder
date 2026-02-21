import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiDollarSign,
  FiTrendingUp,
  FiCalendar,
  FiDownload,
  FiFilter,
  FiCheckCircle,
  FiClock,
  FiArrowUpRight,
  FiPieChart,
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Loader from "../../components/common/Loader";
import { tutorService } from "../../services/tutorService";
import { formatDate } from "../../utils/formatDate";

const Earnings = () => {
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState({
    totalEarnings: 0,
    thisMonthEarnings: 0,
    pendingEarnings: 0,
    completedSessions: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchEarnings();
  }, [filter]);

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      const [statsRes, transactionsRes] = await Promise.all([
        tutorService.getEarningsStats(),
        tutorService.getEarningsHistory({ filter }),
      ]);
      setEarnings(statsRes);
      setTransactions(transactionsRes.transactions || []);
    } catch (error) {
      console.error("Error fetching earnings:", error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: "Lifetime Revenue",
      value: `NPR ${earnings.totalEarnings?.toLocaleString() || 0}`,
      icon: FiDollarSign,
      color: "from-emerald-400 to-teal-500",
      trend: "+12.5%",
    },
    {
      title: "Monthly Yield",
      value: `NPR ${earnings.thisMonthEarnings?.toLocaleString() || 0}`,
      icon: FiTrendingUp,
      color: "from-blue-400 to-indigo-500",
      trend: "Active",
    },
    {
      title: "In Pipeline",
      value: `NPR ${earnings.pendingEarnings?.toLocaleString() || 0}`,
      icon: FiClock,
      color: "from-amber-400 to-orange-500",
      trend: "Booked",
    },
    {
      title: "Completed",
      value: `${earnings.completedSessions || 0} Sessions`,
      icon: FiCheckCircle,
      color: "from-purple-400 to-pink-500",
      trend: "Total",
    },
  ];

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader /></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-12">
      {/* Premium Header */}
      <div className="relative overflow-hidden bg-white px-8 py-10 rounded-[2.5rem] shadow-xl border border-gray-100">
        <div className="absolute top-0 right-0 -m-12 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-40" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-black uppercase tracking-wider">
              <FiPieChart className="w-3.5 h-3.5" /> Financial Overview
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Earnings & Yield</h1>
            <p className="text-gray-500 max-w-md font-medium">Analyze your teaching revenue, track session payouts, and optimize your hourly productivity.</p>
          </div>
          <button className="h-16 px-10 bg-gray-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-xl shadow-gray-200 flex items-center gap-3">
            <FiDownload className="w-6 h-6" /> Export Ledger
          </button>
        </div>
      </div>

      {/* Modern Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative overflow-hidden bg-white rounded-3xl p-8 shadow-xl border border-gray-100 hover:shadow-2xl transition-all hover:-translate-y-2"
          >
            <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.color} rounded-bl-full opacity-5 group-hover:opacity-10 transition-opacity`} />

            <div className="flex flex-col gap-5">
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} p-3 flex items-center justify-center text-white shadow-lg`}>
                <stat.icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.title}</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                  <span className="text-[10px] font-black text-emerald-500 flex items-center gap-0.5">
                    <FiArrowUpRight /> {stat.trend}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Transaction History Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[3rem] shadow-xl border border-gray-100 overflow-hidden"
      >
        <div className="p-10 border-b border-gray-50 bg-gray-50/30">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                <FiCalendar className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Financial Records</h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 pr-2">
                <FiFilter /> Scope:
              </span>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="h-14 px-6 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-900 shadow-sm min-w-[180px]"
              >
                <option value="all">Lifetime Ledger</option>
                <option value="this_week">Current Week</option>
                <option value="this_month">This Month</option>
                <option value="last_month">Previous Month</option>
                <option value="this_year">Annual View</option>
              </select>
            </div>
          </div>
        </div>

        {transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-50 bg-white">
                  <th className="py-6 px-10 text-[10px] font-black text-gray-400 uppercase tracking-widest">Payout Date</th>
                  <th className="py-6 px-10 text-[10px] font-black text-gray-400 uppercase tracking-widest">Client Details</th>
                  <th className="py-6 px-10 text-[10px] font-black text-gray-400 uppercase tracking-widest">Subject Scope</th>
                  <th className="py-6 px-10 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="py-6 px-10 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Yield</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                <AnimatePresence mode="popLayout">
                  {transactions.map((transaction, index) => (
                    <motion.tr
                      key={transaction._id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="group hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="py-6 px-10">
                        <span className="font-black text-gray-900 text-sm">
                          {formatDate(transaction.sessionDate)}
                        </span>
                      </td>
                      <td className="py-6 px-10">
                        <div className="flex items-center gap-4">
                          <img
                            src={transaction.student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(transaction.student?.name || 'S')}&size=40&background=random`}
                            alt={transaction.student?.name}
                            className="w-10 h-10 rounded-xl object-cover shadow-sm group-hover:scale-110 transition-transform"
                          />
                          <span className="font-bold text-gray-700">
                            {transaction.student?.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-6 px-10">
                        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-black uppercase tracking-widest">
                          {transaction.subject}
                        </span>
                      </td>
                      <td className="py-6 px-10">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${transaction.paymentStatus === "completed"
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                          : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${transaction.paymentStatus === 'completed' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          {transaction.paymentStatus}
                        </span>
                      </td>
                      <td className="py-6 px-10 text-right">
                        <span className="font-black text-emerald-600 text-lg">
                          + NPR {transaction.totalAmount?.toLocaleString()}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiDollarSign className="w-12 h-12 text-gray-100" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 tracking-tight mb-2">Revenue is Pending</h3>
            <p className="text-gray-500 max-w-sm mx-auto font-medium mb-10">Complete sessions to generate entries in your financial ledger.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Earnings;
