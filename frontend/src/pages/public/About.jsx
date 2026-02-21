import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FiUsers,
  FiStar,
  FiBookOpen,
  FiGlobe,
  FiTarget,
  FiHeart,
  FiShield,
  FiAward,
  FiTrendingUp
} from "react-icons/fi";

const About = () => {
  const stats = [
    { number: "500+", label: "Top Tutors", icon: FiUsers, color: "text-blue-600" },
    { number: "15k+", label: "Happy Students", icon: FiStar, color: "text-yellow-600" },
    { number: "50+", label: "Subjects", icon: FiBookOpen, color: "text-purple-600" },
    { number: "24/7", label: "Worldwide Access", icon: FiGlobe, color: "text-emerald-600" },
  ];

  const values = [
    {
      icon: FiTarget,
      title: "Big Impact",
      description: "We don’t just teach; we change how students learn and grow.",
      color: "bg-blue-50 text-blue-600"
    },
    {
      icon: FiHeart,
      title: "Student First",
      description: "Everything is built around the student's needs and learning style.",
      color: "bg-rose-50 text-rose-600"
    },
    {
      icon: FiShield,
      title: "Trusted Tutors",
      description: "Only verified and skilled educators are allowed on our platform.",
      color: "bg-emerald-50 text-emerald-600"
    },
  ];

  const team = [
    {
      name: "Hem Raj Ojha",
      role: "Developer & CEO",
      image: "https://randomuser.me/api/portraits/men/32.jpg",
      bio: "Leads the team to create smart learning solutions."
    },
    {
      name: "Kamal Sapkota",
      role: "Designer & COO",
      image: "https://randomuser.me/api/portraits/women/44.jpg",
      bio: "Designs user-friendly experiences for students."
    },
    {
      name: "Hema Awasthi",
      role: "Designer & COO",
      image: "https://randomuser.me/api/portraits/men/67.jpg",
      bio: "Builds fast and reliable learning tools."
    },
    {
      name: "Bhuban Bhatta",
      role: "Developer & COO",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      bio: "Ensures smooth and safe learning for everyone."
    },
  ];

  return (
    <div className="bg-white min-h-screen pt-24">

      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute top-0 right-0 -m-12 w-96 h-96 bg-primary-50 rounded-full blur-[120px] opacity-60" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-2 px-3 py-1 bg-gray-900 rounded-lg text-white text-[10px] font-black uppercase tracking-widest"
              >
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" /> Our Story
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-6xl md:text-8xl font-black text-gray-900 tracking-tighter leading-[0.9]"
              >
                Building <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">Better Learning</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xl md:text-2xl text-gray-500 font-medium max-w-2xl leading-relaxed"
              >
                Since 2020, we connect skilled tutors with students everywhere. Learning should be easy and accessible for all.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative hidden lg:block"
            >
              <div className="absolute -inset-4 bg-primary-50 rounded-[4rem] -rotate-3 blur-2xl opacity-50" />
              <img
                src="https://images.unsplash.com/photo-1583468982228-19f19164aee2?w=600&auto=format&fit=crop&q=60"
                alt="Our Vision"
                className="relative rounded-[3.5rem] shadow-2xl border-4 border-white object-cover aspect-[4/3] w-full"
              />
              <div className="absolute -bottom-8 -left-8 bg-white p-6 rounded-3xl shadow-xl border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                  <FiAward className="text-emerald-600 w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Certified Quality</p>
                  <p className="text-sm font-black text-gray-900 leading-none mt-0.5">Global Standards</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-10 rounded-[2.5rem] text-center space-y-4 hover:shadow-2xl transition-all group"
              >
                <div className={`w-14 h-14 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-4xl font-black text-gray-900">{stat.number}</h3>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-32 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
            <h2 className="text-5xl font-black text-gray-900 tracking-tight">Our Core Values</h2>
            <p className="text-xl text-gray-500 font-medium">What guides us in everything we do.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-10 rounded-[2.5rem] border border-gray-50 hover:bg-gray-50 transition-all group"
              >
                <div className={`w-16 h-16 rounded-2xl ${value.color} flex items-center justify-center mb-8 transform group-hover:rotate-12 transition-transform`}>
                  <value.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-4">{value.title}</h3>
                <p className="text-gray-500 font-medium leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-32 bg-gray-900 rounded-[4rem] mx-4 mb-20 overflow-hidden relative">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.3),transparent)]" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20 space-y-4 text-white">
            <h2 className="text-5xl font-black tracking-tight">Meet Our Team</h2>
            <p className="text-xl text-gray-400 font-medium tracking-wide">People behind the platform.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl group hover:bg-white hover:border-white transition-all duration-500"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-24 h-24 rounded-3xl object-cover mb-6 grayscale group-hover:grayscale-0 transition-all"
                />
                <h3 className="text-xl font-black text-white group-hover:text-gray-900 mb-1">{member.name}</h3>
                <p className="text-xs font-black text-primary-400 uppercase tracking-widest mb-4">{member.role}</p>
                <p className="text-sm text-gray-400 group-hover:text-gray-600 font-medium leading-relaxed">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="bg-primary-600 rounded-[3rem] p-16 md:p-24 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/10 rounded-full blur-[100px] -m-32" />
            <div className="relative z-10 space-y-10">
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter">Ready to start?</h2>
              <div className="flex flex-col sm:flex-row justify-center gap-6">
                <Link to="/register">
                  <button className="h-16 px-12 bg-white text-gray-900 font-black text-lg rounded-2xl hover:scale-105 transition-all shadow-2xl">Get Started Free</button>
                </Link>
                <Link to="/contact">
                  <button className="h-16 px-12 bg-transparent border-2 border-white/30 text-white font-black text-lg rounded-2xl hover:bg-white/10 transition-all backdrop-blur-md">Contact Us</button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
