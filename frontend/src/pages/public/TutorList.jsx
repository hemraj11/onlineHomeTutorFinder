import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiFilter, FiX, FiMapPin, FiChevronDown, FiZap, FiTarget, FiGrid } from "react-icons/fi";
import TutorCard from "../../components/ui/TutorCard";
import Loader from "../../components/common/Loader";
import { tutorService } from "../../services/tutorService";
import { SUBJECTS, DISTRICTS } from "../../utils/constants";

const TutorList = () => {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    subject: "",
    district: "",
    minPrice: "",
    maxPrice: "",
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
          Object.entries(filters).filter(([_, v]) => v !== "")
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
      minPrice: "",
      maxPrice: "",
      teachingMode: "",
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== "");

  return (
    <div className="bg-white min-h-screen pt-24">
      {/* Discovery Header */}
      <section className="relative py-20 overflow-hidden bg-gray-900 rounded-b-[4rem] mx-4 shadow-2xl">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary-600 rounded-full blur-[150px] opacity-20 -mr-48 -mt-48" />
        <div className="container mx-auto px-6 relative z-10 text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-lg text-white text-[10px] font-black uppercase tracking-widest backdrop-blur-md"
          >
            <FiZap className="text-yellow-400" /> Talent Discovery
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none">Find Your <span className="text-primary-400">Perfect Match.</span></h1>
          <p className="text-xl text-gray-400 font-medium max-w-2xl mx-auto leading-relaxed">Browse the top 1% of verified educators in Nepal. Filter by subject, location, and teaching style to synchronize your learning.</p>

          {/* Massive Search Bar */}
          <div className="max-w-3xl mx-auto relative group">
            <div className="absolute inset-0 bg-primary-500 rounded-3xl blur-2xl opacity-10 group-focus-within:opacity-30 transition-all duration-500" />
            <div className="relative flex items-center bg-white/5 border border-white/10 rounded-3xl p-2 backdrop-blur-xl group-focus-within:border-white/30 transition-all">
              <FiSearch className="w-6 h-6 text-gray-400 ml-6" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search for tutors, subjects, or districts..."
                className="flex-1 h-16 bg-transparent border-none text-white font-bold text-lg px-6 focus:ring-0 outline-none placeholder:text-gray-500"
              />
              <button className="h-16 px-10 bg-white text-gray-900 font-black rounded-[1.25rem] hover:bg-primary-400 hover:text-white transition-all shadow-xl">Discovery Sync</button>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-6 py-20">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Filters - Premium Link-style Sidebar */}
          <aside className="hidden lg:block w-80 space-y-12 shrink-0">
            <div className="space-y-10 sticky top-32">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Refinement</h2>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-xs font-black text-primary-600 uppercase tracking-widest hover:underline underline-offset-4">Reset Logic</button>
                )}
              </div>

              <div className="space-y-10">
                {/* Subject */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Learning Domain</label>
                  <select
                    name="subject"
                    value={filters.subject}
                    onChange={handleFilterChange}
                    className="w-full h-14 px-6 bg-gray-50 border-2 border-transparent rounded-2xl font-bold text-gray-900 focus:border-primary-500 focus:bg-white transition-all outline-none"
                  >
                    <option value="">All Academic Spheres</option>
                    {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {/* District */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Geographical Node</label>
                  <select
                    name="district"
                    value={filters.district}
                    onChange={handleFilterChange}
                    className="w-full h-14 px-6 bg-gray-50 border-2 border-transparent rounded-2xl font-bold text-gray-900 focus:border-primary-500 focus:bg-white transition-all outline-none"
                  >
                    <option value="">Any Territory (Nepal)</option>
                    {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {/* price Range */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Investment Scale (NPR)</label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      name="minPrice"
                      value={filters.minPrice}
                      onChange={handleFilterChange}
                      placeholder="Min"
                      className="h-14 px-6 bg-gray-50 border-2 border-transparent rounded-2xl font-bold focus:border-primary-500 focus:bg-white transition-all outline-none"
                    />
                    <input
                      type="number"
                      name="maxPrice"
                      value={filters.maxPrice}
                      onChange={handleFilterChange}
                      placeholder="Max"
                      className="h-14 px-6 bg-gray-50 border-2 border-transparent rounded-2xl font-bold focus:border-primary-500 focus:bg-white transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Mode */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Transmission Mode</label>
                  <div className="flex flex-col gap-2">
                    {['online', 'physical', 'both'].map((mode) => (
                      <button
                        key={mode}
                        onClick={() => handleFilterChange({ target: { name: 'teachingMode', value: mode === filters.teachingMode ? '' : mode } })}
                        className={`h-14 px-6 rounded-2xl text-left font-bold transition-all border-2 ${filters.teachingMode === mode
                          ? 'border-gray-900 bg-gray-900 text-white'
                          : 'border-transparent bg-gray-50 text-gray-500 hover:bg-gray-100'
                          }`}
                      >
                        {mode === 'both' ? 'Hybrid Protocol' : mode === 'physical' ? 'Physical' : mode.charAt(0).toUpperCase() + mode.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main List */}
          <main className="flex-1 space-y-12">
            <div className="flex items-center justify-between pb-8 border-b border-gray-100">
              <div className="flex items-center gap-4">
                <FiGrid className="w-6 h-6 text-gray-300" />
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                  {loading ? 'Discovering...' : `${pagination.total} Matching Nodes`}
                </h2>
              </div>
              <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl text-xs font-black text-gray-400 uppercase tracking-widest border border-transparent hover:border-gray-200 transition-all cursor-pointer">
                Sort: Popularity <FiChevronDown />
              </div>
              <button
                onClick={() => setShowFilters(true)}
                className="lg:hidden h-12 px-6 bg-gray-900 text-white rounded-xl font-black flex items-center gap-2"
              >
                <FiFilter /> Filters
              </button>
            </div>

            {loading ? (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-10">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-[450px] bg-gray-50 animate-pulse rounded-[3rem]" />
                ))}
              </div>
            ) : tutors.length > 0 ? (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-10">
                <AnimatePresence mode="popLayout">
                  {tutors.map((tutor) => (
                    <TutorCard key={tutor._id} tutor={tutor} />
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="py-32 bg-gray-50 rounded-[3rem] text-center space-y-8">
                <FiTarget className="w-20 h-20 text-gray-200 mx-auto mb-4" />
                <div className="space-y-4">
                  <h3 className="text-4xl font-black text-gray-900 tracking-tighter">Zero Synchronization.</h3>
                  <p className="text-gray-500 font-medium max-w-sm mx-auto leading-relaxed">Your search parameters didn't trigger any matches. Try broading your geographical or learning domains.</p>
                </div>
                <button onClick={clearFilters} className="h-16 px-12 bg-gray-900 text-white font-black text-lg rounded-2xl hover:scale-105 transition-all shadow-2xl">Reset Discovery Logic</button>
              </div>
            )}

            {/* Pagination Premium */}
            {pagination.pages > 1 && (
              <div className="flex justify-center gap-3 pt-12">
                {[...Array(pagination.pages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))}
                    className={`w-14 h-14 rounded-2xl font-black text-xl transition-all ${pagination.page === i + 1
                      ? 'bg-gray-900 text-white shadow-xl scale-110'
                      : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                      }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Overlay */}
      <AnimatePresence>
        {showFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFilters(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] lg:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-4 right-4 bottom-4 w-full max-w-[320px] bg-white rounded-[2.5rem] shadow-2xl z-[201] lg:hidden overflow-y-auto"
            >
              <div className="p-10 space-y-10">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">Refinement</h2>
                  <button onClick={() => setShowFilters(false)} className="w-10 h-10 flex items-center justify-center bg-gray-50 border border-gray-100 rounded-xl active:scale-95 transition-all">
                    <FiX />
                  </button>
                </div>

                {/* Repeat Filter Logic for Mobile */}
                <div className="space-y-8">
                  {/* Simplified Mobile Logic - Reuse components if possible */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Domain</label>
                    <select name="subject" value={filters.subject} onChange={handleFilterChange} className="w-full h-14 px-6 bg-gray-50 rounded-2xl font-bold border-none outline-none">
                      <option value="">All Domains</option>
                      {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Node</label>
                    <select name="district" value={filters.district} onChange={handleFilterChange} className="w-full h-14 px-6 bg-gray-50 rounded-2xl font-bold border-none outline-none">
                      <option value="">Any Territory</option>
                      {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="space-y-4">
                    <button onClick={() => { setShowFilters(false); fetchTutors(); }} className="w-full h-16 bg-gray-900 text-white font-black text-lg rounded-2xl shadow-2xl">Apply Discovery</button>
                    <button onClick={() => { clearFilters(); setShowFilters(false); }} className="w-full h-16 bg-gray-50 text-gray-400 font-bold rounded-2xl mt-4">Reset Logic</button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TutorList;
