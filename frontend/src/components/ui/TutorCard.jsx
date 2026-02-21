import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiMapPin, FiBook, FiClock, FiCheckCircle, FiChevronRight, FiBriefcase } from 'react-icons/fi';
import { formatCurrency } from '../../utils/formatDate';

const TutorCard = ({ tutor }) => {
  const {
    _id,
    user,
    subjects,
    hourlyRate,
    rating,
    location,
    experience,
    isVerified,
    teachingMode,
    bio
  } = tutor;

  const profileImage = user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'T')}&background=111827&color=fff&bold=true`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.5, ease: "circOut" }}
      className="group bg-white rounded-[2rem] p-6 shadow-[0_15px_40px_-15px_rgba(0,0,0,0.08)] border border-gray-100 hover:border-primary-500/20 hover:shadow-2xl transition-all h-full flex flex-col relative overflow-hidden"
    >
      <Link to={`/tutors/${_id}`} className="flex-1 flex flex-col">
        {/* Verification Badge - Overlay */}
        {isVerified && (
          <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-emerald-100/50">
            <FiCheckCircle className="w-3 h-3" /> Elite
          </div>
        )}

        <div className="flex-1 flex flex-col">
          {/* Profile Header & Identity */}
          <div className="flex items-center gap-4 mb-5">
            <div className="relative shrink-0">
              <div className="absolute inset-0 bg-primary-100 rounded-2xl rotate-6 group-hover:rotate-12 transition-transform duration-500 scale-105 opacity-40" />
              <img
                src={profileImage}
                alt={user?.name}
                className="relative w-16 h-16 rounded-2xl object-cover shadow-lg border-2 border-white group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-black text-gray-900 tracking-tight group-hover:text-primary-600 transition-colors truncate">
                {user?.name || 'Academic Expert'}
              </h3>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                <FiMapPin className="text-gray-300 w-3 h-3" /> {location?.city || 'Nepal'}
              </div>
            </div>
          </div>

          {/* Bio Quote - Compact */}
          {bio && (
            <div className="bg-gray-50/50 p-4 rounded-xl mb-5 relative border border-gray-100/50">
              <p className="text-[11px] text-gray-500 font-medium italic leading-relaxed line-clamp-2">
                "{bio}"
              </p>
            </div>
          )}

          {/* Quick Stats Grid - Compact */}
          <div className="grid grid-cols-2 gap-3 w-full mb-5">
            <div className="p-3 bg-gray-50 rounded-xl text-center border border-gray-100/50">
              <div className="flex items-center justify-center gap-1 text-yellow-500 mb-0.5">
                <FiStar className="fill-current w-3 h-3" />
                <span className="font-black text-xs text-gray-900">{rating?.average?.toFixed(1) || 'NEW'}</span>
              </div>
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{rating?.count || 0} Reviews</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl text-center border border-gray-100/50">
              <div className="flex items-center justify-center gap-1 text-indigo-500 mb-0.5">
                <FiBriefcase className="w-3 h-3" />
                <span className="font-black text-xs text-gray-900">{experience || 0} Yrs</span>
              </div>
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Experience</p>
            </div>
          </div>

          {/* Subjects Ledger - Compact */}
          <div className="w-full space-y-2 mb-5">
            <div className="flex flex-wrap gap-1.5">
              {subjects?.slice(0, 3).map((sub, i) => (
                <span key={i} className="px-2.5 py-1 bg-white border border-gray-100 rounded-lg text-[9px] font-black text-gray-500 shadow-sm uppercase tracking-wider">
                  {sub.name || sub}
                </span>
              ))}
              {subjects?.length > 3 && (
                <span className="text-[9px] text-gray-400 font-bold self-center">+{subjects.length - 3}</span>
              )}
            </div>
          </div>
        </div>

        {/* Pricing & Footer Actions - Streamlined */}
        <div className="mt-auto flex items-center justify-between pt-5 border-t border-gray-50">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-gray-900">{formatCurrency(hourlyRate || 0)}</span>
              <span className="text-[10px] font-bold text-gray-400">/hr</span>
            </div>
          </div>
          <Link
            to={`/tutors/${_id}`}
            className="w-11 h-11 bg-primary-600 text-white rounded-xl flex items-center justify-center hover:bg-primary-700 transition-all shadow-lg group/btn active:scale-95"
            onClick={(e) => e.stopPropagation()}
          >
            <FiChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </Link>
    </motion.div>
  );
};

export default TutorCard;
