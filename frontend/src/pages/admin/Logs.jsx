import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiActivity,
  FiSearch,
  FiFilter,
  FiChevronLeft,
  FiChevronRight,
  FiCalendar,
  FiUser,
} from 'react-icons/fi';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 1,
  });

  useEffect(() => {
    fetchLogs();
  }, [pagination.page, actionFilter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await adminService.getLogs({
        page: pagination.page,
        limit: pagination.limit,
        action: actionFilter,
      });
      if (data.success) {
        setLogs(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const getActionColor = (action) => {
    if (action.includes('delete')) return 'text-red-600 bg-red-100';
    if (action.includes('verify') || action.includes('approve') || action.includes('unban')) return 'text-green-600 bg-green-100';
    if (action.includes('reject') || action.includes('ban')) return 'text-orange-600 bg-orange-100';
    return 'text-blue-600 bg-blue-100';
  };

  const formatAction = (action) => {
    return action.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Activity Logs</h1>
          <p className="text-gray-500">Track all administrative actions</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4">
        <div className="flex items-center gap-2 text-gray-500">
          <FiFilter />
          <span className="text-sm font-medium">Filter by Action:</span>
        </div>
        <select
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPagination(prev => ({ ...prev, page: 1 }));
          }}
          className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white text-sm"
        >
          <option value="">All Actions</option>
          <option value="user_banned">User Banned</option>
          <option value="user_unbanned">User Unbanned</option>
          <option value="user_deleted">User Deleted</option>
          <option value="tutor_verified">Tutor Verified</option>
          <option value="tutor_rejected">Tutor Rejected</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr className="text-left">
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500">Action</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500">Admin</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500">Description</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500">Date</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.length > 0 ? (
                  logs.map((log) => (
                    <motion.tr
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      key={log._id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                          {formatAction(log.action)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                            {log.admin?.name?.charAt(0) || 'A'}
                          </div>
                          <span className="text-sm font-medium text-gray-700">{log.admin?.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {log.description}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <FiCalendar className="w-3 h-3" />
                          {new Date(log.createdAt).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <span className="uppercase text-xs font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                          {log.targetType}
                        </span>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                      No logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && logs.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.pages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiChevronLeft />
              </button>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Logs;
