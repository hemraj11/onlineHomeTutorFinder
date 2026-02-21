'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiFilter, FiX, FiMapPin, FiStar, FiAward, FiClock, FiDollarSign } from "react-icons/fi";
import TutorCard from "../../components/ui/TutorCard";
import Button from "../../components/ui/Button";
import Loader from "../../components/common/Loader";
import { tutorService } from "../../services/tutorService";
import { SUBJECTS, DISTRICTS } from "../../utils/constants";

const SearchTutor = () => {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    subject: "",
    district: "",
    maxPrice: 5000,
    teachingMode: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

  useEffect(() => {
    fetchTutors();
  }, [filters, pagination.page]);

  const fetchTutors = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: 12,
        ...Object.fromEntries(
          Object.entries(filters).filter(([k, v]) => {
            if (v === "" || v === null) return false;
            if (k === 'maxPrice' && v >= 5000) return false; // Don't filter if no limit
            return true;
          })
        ),
      };

      const response = await tutorService.getTutors(params);
      setTutors(response.data || []);
      if (response.pagination) {
        setPagination({
          page: response.pagination.page || 1,
          pages: response.pagination.pages || 1,
          total: response.pagination.total || 0,
        });
      }
    } catch (error) {
      console.error("Error fetching tutors:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      subject: "",
      district: "",
      maxPrice: 5000,
      teachingMode: "",
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const hasActiveFilters = filters.search !== "" || filters.subject !== "" || filters.district !== "" || filters.teachingMode !== "" || filters.maxPrice !== 5000;

  return (
    <div className="space-y-8 pb-12 px-4 md:px-0">
      {/* Search Header */}
      <div className="bg-white p-8 md:p-10 rounded-[2rem] shadow-xl border border-gray-100 flex flex-col gap-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Search Tutors</h1>
          <p className="text-gray-500 font-medium">Find the best educators matching your needs.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by name or subject..."
              className="w-full pl-14 pr-6 py-4 h-14 bg-gray-50 border border-transparent rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white focus:outline-none transition-all font-medium"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center justify-center gap-2 px-8 h-14 rounded-2xl font-bold transition-all ${showFilters || hasActiveFilters
              ? 'bg-gray-900 text-white shadow-xl'
              : 'bg-white border-2 border-gray-100 text-gray-700 hover:bg-gray-50'
              }`}
          >
            <FiFilter className="w-5 h-5" />
            {showFilters ? 'Apply' : 'Filters'}
          </button>
        </div>

        {/* Simplified Filters Grid */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-8 border-t border-gray-50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Subject</label>
                  <select
                    name="subject"
                    value={filters.subject}
                    onChange={handleFilterChange}
                    className="w-full h-12 px-4 bg-gray-50 border border-transparent rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-700"
                  >
                    <option value="">Any Subject</option>
                    {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">District</label>
                  <select
                    name="district"
                    value={filters.district}
                    onChange={handleFilterChange}
                    className="w-full h-12 px-4 bg-gray-50 border border-transparent rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-700"
                  >
                    <option value="">Any District</option>
                    {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Mode</label>
                  <select
                    name="teachingMode"
                    value={filters.teachingMode}
                    onChange={handleFilterChange}
                    className="w-full h-12 px-4 bg-gray-50 border border-transparent rounded-xl focus:ring-2 focus:ring-primary-500 outline-none font-bold text-gray-700"
                  >
                    <option value="">Any Mode</option>
                    <option value="online">Online</option>
                    <option value="physical">Physical</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Price Range</label>
                    <span className="text-[10px] font-black text-primary-600">
                      {filters.maxPrice >= 5000 ? 'No Limit' : `Up to ${filters.maxPrice}`}
                    </span>
                  </div>
                  <input
                    type="range"
                    name="maxPrice"
                    min="200"
                    max="5000"
                    step="100"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-primary-600"
                  />
                  <div className="flex justify-between text-[8px] font-bold text-gray-400 px-0.5">
                    <span>200</span>
                    <span>5000+</span>
                  </div>
                </div>

                <div className="col-span-full flex justify-end">
                  {hasActiveFilters && (
                    <button onClick={clearFilters} className="text-[10px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest">
                      Clear All
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tutors Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-xl font-black text-gray-900">{loading ? 'Searching...' : `${pagination.total} Tutors Available`}</h2>
        </div>

        {loading ? (
          <div className="min-h-[40vh] flex items-center justify-center">
            <Loader />
          </div>
        ) : tutors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tutors.map((tutor, index) => (
              <motion.div
                key={tutor._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <TutorCard tutor={tutor} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[2rem] p-20 text-center border-2 border-dashed border-gray-100">
            <p className="text-gray-500 font-bold mb-6">No matching tutors found.</p>
            <Button onClick={clearFilters}>Reset Filters</Button>
          </div>
        )}

        {/* Simple Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-8">
            {[...Array(pagination.pages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPagination(p => ({ ...p, page: i + 1 }))}
                className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${pagination.page === i + 1
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'bg-white border border-gray-100 text-gray-500 hover:bg-gray-50'
                  }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchTutor;
