

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiSend,
  FiCheckCircle,
  FiMessageSquare,
  FiHelpCircle,
} from "react-icons/fi";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    }, 1500);
  };

  const contactOptions = [
    {
      icon: FiMail,
      title: "Email Us",
      desc: "Send us your questions anytime by email.",
      value: "hello@tutorfinder.com",
      color: "text-blue-600 bg-blue-50"
    },
    {
      icon: FiPhone,
      title: "Call Us",
      desc: "Talk directly with our support team.",
      value: "+977-9845302613",
      color: "text-emerald-600 bg-emerald-50"
    },
    {
      icon: FiMapPin,
      title: "Visit Our Office",
      desc: "Our office is located in the center of Kathmandu.",
      value: "Dhangadhi, Kailali, Nepal",
      color: "text-purple-600 bg-purple-50"
    }
  ];

  return (
    <div className="bg-white min-h-screen pt-24">
      <section className="relative py-20 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-stretch">

            {/* Left */}
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-900 rounded-lg text-white text-[10px] font-black uppercase tracking-widest">
                  <FiMessageSquare className="w-3.5 h-3.5" /> Contact Us
                </div>
                <h1 className="text-6xl md:text-8xl font-black text-gray-900 tracking-tighter leading-[0.9]">
                  Get in Touch <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">With Us</span>
                </h1>
                <p className="text-xl text-gray-500 font-medium max-w-lg leading-relaxed">
                  We’re here to help you find the right tutor and answer any questions you have.
                </p>
              </div>

              <div className="grid gap-6">
                {contactOptions.map((opt, idx) => (
                  <motion.div
                    key={opt.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-start gap-6 p-6 rounded-[2rem] border border-gray-50 hover:bg-gray-50 transition-all group"
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${opt.color} group-hover:scale-110 transition-transform`}>
                      <opt.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-gray-900 mb-1">{opt.title}</h3>
                      <p className="text-sm text-gray-500 font-medium mb-2">{opt.desc}</p>
                      <p className="text-primary-600 font-black tracking-tight">{opt.value}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Form */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative">
              <div className="absolute inset-0 bg-primary-600 rounded-[3rem] rotate-3 opacity-5 -z-10" />
              <div className="h-full glass-card rounded-[3rem] p-12 shadow-2xl border border-gray-100 relative overflow-hidden">

                <AnimatePresence mode="wait">
                  {!submitted ? (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleSubmit}
                      className="space-y-6 relative z-10"
                    >
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                          <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Your Name"
                            required
                            className="w-full h-14 px-6 bg-gray-50 border-2 border-transparent rounded-2xl focus:border-primary-500 focus:bg-white outline-none transition-all font-bold"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Email Address"
                            required
                            className="w-full h-14 px-6 bg-gray-50 border-2 border-transparent rounded-2xl focus:border-primary-500 focus:bg-white outline-none transition-all font-bold"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Subject</label>
                        <input
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          placeholder="What's this about?"
                          required
                          className="w-full h-14 px-6 bg-gray-50 border-2 border-transparent rounded-2xl focus:border-primary-500 focus:bg-white outline-none transition-all font-bold"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Your Message</label>
                        <textarea
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          rows={5}
                          placeholder="Write your message here..."
                          required
                          className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:border-primary-500 focus:bg-white outline-none transition-all font-bold resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-16 bg-gray-900 text-white font-black text-xl rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-3"
                      >
                        {loading ? "Sending..." : "Send Message"} <FiSend />
                      </button>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="success"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center space-y-6"
                    >
                      <FiCheckCircle className="w-16 h-16 text-emerald-600" />
                      <h2 className="text-4xl font-black text-gray-900">Message Sent Successfully</h2>
                      <p className="text-gray-500">Thank you for contacting us. We will reply within 24 hours.</p>
                      <button onClick={() => setSubmitted(false)} className="px-10 h-14 border-2 border-gray-100 rounded-2xl font-black text-gray-600 hover:bg-gray-50">
                        Send Another Message
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
