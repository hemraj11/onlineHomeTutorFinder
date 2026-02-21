import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  FiSearch,
  FiUserCheck,
  FiMessageCircle,
  FiStar,
  FiUsers,
  FiArrowRight,
  FiPlay,
  FiGlobe,
  FiShield,
  FiZap
} from 'react-icons/fi';
import PageTransition from '../../components/common/PageTransition';
import TutorCard from '../../components/ui/TutorCard';
import { tutorService } from '../../services/tutorService';
import { SUBJECTS } from '../../utils/constants';

const Home = () => {
  const [featuredTutors, setFeaturedTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);

  useEffect(() => {
    const fetchFeaturedTutors = async () => {
      try {
        const response = await tutorService.getFeaturedTutors();
        setFeaturedTutors(response.data || []);
      } catch (error) {
        console.error('Failed to fetch featured tutors:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedTutors();
  }, []);

  const features = [
    {
      icon: FiSearch,
      title: 'Precision Discovery',
      description: 'Advanced algorithms to match you with tutors who align with your specific learning pace and stylistic preferences.',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: FiUserCheck,
      title: 'Elite Verification',
      description: 'A multi-step vetting process ensuring only top-tier, qualified professional educators enter our ecosystem.',
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: FiZap,
      title: 'Real-time Flow',
      description: 'Seamless communication and instant booking infrastructure designed for minimal friction and maximum learning.',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      icon: FiShield,
      title: 'Secure Environment',
      description: 'Bank-grade encryption and privacy-first protocols protecting every interaction and transaction.',
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  return (
    <PageTransition>
      {/* Premium Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-24 pb-12 overflow-hidden bg-white">
        {/* Animated Background Elements */}
        <motion.div style={{ y: y1 }} className="absolute top-20 right-[-5%] w-[500px] h-[500px] bg-primary-50 rounded-full blur-[120px] opacity-60" />
        <motion.div style={{ y: y2 }} className="absolute bottom-10 left-[-5%] w-[400px] h-[400px] bg-indigo-50 rounded-full blur-[100px] opacity-60" />

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-12 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "circOut" }}
              className="lg:col-span-7 space-y-8"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 rounded-2xl text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-xl">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                The Future of Learning in Nepal
              </div>

              <h1 className="text-6xl md:text-7xl lg:text-8xl font-black text-gray-900 leading-[0.95] tracking-tighter">
                Find Your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600">Perfect Tutor</span>
              </h1>

              <p className="text-xl md:text-2xl text-gray-500 font-medium max-w-2xl leading-relaxed">
                Connect with world-class professional educators for personalized one-on-one sessions that adapt to your unique learning style.
              </p>

              <div className="flex flex-col sm:flex-row gap-5 pt-4">
                <Link to="/tutors">
                  <button className="premium-button min-w-[200px] group">
                    Explore Tutors
                    <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                <Link to="/register">
                  <button className="h-14 px-8 bg-white border-2 border-gray-100 rounded-2xl font-black text-gray-900 hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                    <FiPlay className="fill-current" /> How it Works
                  </button>
                </Link>
              </div>

              <div className="flex items-center gap-10 pt-8 border-t border-gray-100 mt-10">
                <div>
                  <p className="text-4xl font-black text-gray-900">500+</p>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">Experts</p>
                </div>
                <div className="w-px h-10 bg-gray-100" />
                <div>
                  <p className="text-4xl font-black text-gray-900">10k+</p>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">Sessions</p>
                </div>
                <div className="w-px h-10 bg-gray-100" />
                <div>
                  <p className="text-4xl font-black text-gray-900">4.9/5</p>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">Satisfaction</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: "circOut", delay: 0.2 }}
              className="lg:col-span-5 relative hidden lg:block"
            >
              <div className="relative z-10 animate-float">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2070&auto=format&fit=crop"
                  alt="Education"
                  className="rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] border-8 border-white"
                />
                <div className="absolute -bottom-10 -left-10 glass-card p-6 rounded-[2rem] shadow-2xl animate-float stagger-2">
                  <div className="flex items-center gap-4">
                    <div className="bg-emerald-500 p-3 rounded-2xl text-white">
                      <FiUserCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-black text-gray-900">Verified Expert</p>
                      <p className="text-xs text-gray-500">Qualification Checked</p>
                    </div>
                  </div>
                </div>
              </div>
              {/* Abstract Shapes */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-600 rounded-3xl rotate-12 -z-0 opacity-20 blur-xl" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border-2 border-gray-50 rounded-full -z-0" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Subjects Marquee-style Section */}
      <section className="py-20 bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary-500 via-transparent to-transparent" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-black text-white tracking-tight">Diverse Domains of Knowledge</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">From fundamental academics to specialized technical skills, our ecosystem covers every boundary of modern education.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {SUBJECTS.map((subject, idx) => (
              <motion.div
                key={subject}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link
                  to={`/tutors?subject=${encodeURIComponent(subject)}`}
                  className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold hover:bg-white hover:text-gray-900 transition-all duration-300 backdrop-blur-md"
                >
                  {subject}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
            <h2 className="text-5xl font-black text-gray-900 tracking-tight">Seamless Educational Infrastructure</h2>
            <p className="text-xl text-gray-500 font-medium">We've architected every detail to ensure your path to knowledge is clear, safe, and surprisingly delightful.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group p-10 rounded-[2.5rem] bg-white border border-gray-100 hover:border-primary-500/20 hover:shadow-[0_40px_80px_-15px_rgba(0,0,0,0.08)] transition-all duration-500"
              >
                <div className={`w-20 h-20 rounded-[1.5rem] ${feature.color} flex items-center justify-center mb-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6`}>
                  <feature.icon className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-500 font-medium leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Educators */}
      <section className="py-32 bg-gray-50 relative overflow-hidden rounded-[4rem] mx-4 my-20">
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-20">
            <div className="space-y-4">
              <h2 className="text-5xl font-black text-gray-900 tracking-tight">Elite Educators</h2>
              <p className="text-xl text-gray-500 font-medium">Connect with the top 1% of academic experts in Nepal.</p>
            </div>
            <Link to="/tutors">
              <button className="h-14 px-10 bg-white border-2 border-gray-100 rounded-2xl font-black text-gray-900 hover:bg-gray-900 hover:text-white transition-all shadow-xl shadow-gray-200/50 flex items-center gap-3">
                Meet All Tutors <FiUsers />
              </button>
            </Link>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-3 gap-10">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-[450px] bg-white/50 animate-pulse rounded-[3rem]" />
              ))}
            </div>
          ) : featuredTutors.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-10">
              {featuredTutors.slice(0, 3).map((tutor) => (
                <TutorCard key={tutor._id} tutor={tutor} />
              ))}
            </div>
          ) : (
            <div className="bg-white p-24 rounded-[3rem] text-center shadow-lg">
              <FiGlobe className="w-20 h-20 text-gray-100 mx-auto mb-8 animate-spin-slow" />
              <p className="text-2xl font-black text-gray-400 uppercase tracking-widest">Global Talent Syncing...</p>
            </div>
          )}
        </div>
      </section>

      {/* Final CTA - Premium Look */}
      <section className="py-32 relative overflow-hidden bg-white">
        <div className="container mx-auto px-6">
          <div className="bg-gray-900 rounded-[3rem] p-16 md:p-24 relative overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)]">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary-600 rounded-full blur-[150px] opacity-20 -m-48" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600 rounded-full blur-[120px] opacity-20 -m-32" />

            <div className="relative z-10 text-center space-y-12">
              <h2 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tighter">
                Ready to Evolve Your <br />
                Learning Journey?
              </h2>
              <p className="text-xl md:text-2xl text-gray-400 font-medium max-w-3xl mx-auto leading-relaxed">
                Join the fastest growing education ecosystem in Nepal. Whether you're a student seeking excellence or a tutor sharing it, your future starts here.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-6 pt-6">
                <Link to="/register">
                  <button className="h-20 px-12 bg-white text-gray-900 font-black text-xl rounded-[1.5rem] hover:bg-gray-100 hover:scale-105 transition-all shadow-2xl">
                    Initialize Now
                  </button>
                </Link>
                <Link to="/about">
                  <button className="h-20 px-12 bg-white/10 text-white border border-white/20 font-black text-xl rounded-[1.5rem] hover:bg-white/20 transition-all backdrop-blur-lg">
                    Learn Our Core
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default Home;
