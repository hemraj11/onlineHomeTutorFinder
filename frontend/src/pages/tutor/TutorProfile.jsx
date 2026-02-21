import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCamera,
  FiSave,
  FiBook,
  FiDollarSign,
  FiClock,
  FiPlus,
  FiX,
  FiAward,
  FiCheckCircle,
  FiBriefcase,
  FiGlobe,
  FiLock,
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAuth";
import { tutorService } from "../../services/tutorService";
import { authService } from "../../services/authService";
import { SUBJECTS, DISTRICTS, TEACHING_MODES } from "../../utils/constants";
import Loader from "../../components/common/Loader";

const TutorProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [message, setMessage] = useState({ type: "", text: "" });

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: {
      street: "",
      city: "",
      district: "",
    },
  });

  const [tutorProfile, setTutorProfile] = useState({
    headline: "",
    bio: "",
    subjects: [],
    hourlyRate: 500,
    experience: 0,
    teachingMode: "both",
    education: [],
    availability: {
      days: [],
      timeSlots: [],
    },
  });

  const [newEducation, setNewEducation] = useState({
    degree: "",
    institution: "",
    year: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const weekDays = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await tutorService.getProfile();
      if (response.success) {
        const data = response.data;
        const userData = data.user || {};
        const location = data.location || {};

        const nameParts = (userData.name || "").split(" ");
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || "";

        setProfileData({
          firstName: firstName,
          lastName: lastName,
          email: userData.email || "",
          phone: userData.phone || "",
          address: {
            street: location.address || "",
            city: location.city || "",
            district: location.district || "",
          },
        });

        setTutorProfile({
          headline: data.headline || "",
          bio: data.bio || "",
          subjects: data.subjects?.map(s => s.name) || [],
          hourlyRate: data.hourlyRate || 500,
          experience: data.experience || 0,
          teachingMode: (() => {
            const mode = Array.isArray(data.teachingMode) ? data.teachingMode[0] : (data.teachingMode || "both");
            return mode === 'in-person' ? 'physical' : mode;
          })(),
          education: data.qualifications || [],
          availability: {
            days: data.availability?.days?.map(d => d.charAt(0).toUpperCase() + d.slice(1)) || [],
            timeSlots: data.availability?.timeSlots || [],
          },
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setProfileData((prev) => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value },
      }));
    } else {
      setProfileData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleTutorProfileChange = (e) => {
    const { name, value } = e.target;
    setTutorProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubjectToggle = (subject) => {
    setTutorProfile((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter((s) => s !== subject)
        : [...prev.subjects, subject],
    }));
  };

  const handleDayToggle = (day) => {
    setTutorProfile((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        days: prev.availability.days.includes(day)
          ? prev.availability.days.filter((d) => d !== day)
          : [...prev.availability.days, day],
      },
    }));
  };

  const addEducation = () => {
    if (newEducation.degree && newEducation.institution && newEducation.year) {
      setTutorProfile((prev) => ({
        ...prev,
        education: [...prev.education, { ...newEducation }],
      }));
      setNewEducation({ degree: "", institution: "", year: "" });
    }
  };

  const removeEducation = (index) => {
    setTutorProfile((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      const payload = {
        ...profileData,
        tutorProfile: {
          ...tutorProfile,
          subjects: tutorProfile.subjects.map(subject => ({ name: subject }))
        },
      };
      const response = await tutorService.updateProfile(payload);
      if (response.success) {
        updateUser(response.data.user || response.data);
        setMessage({ type: "success", text: "Profile updated successfully!" });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update profile",
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match" });
      return;
    }
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      await authService.updatePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setMessage({ type: "success", text: "Password changed successfully!" });
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to change password",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profileImage", file);

    try {
      setSaving(true);
      const response = await tutorService.uploadProfileImage(formData);
      if (response.success) {
        updateUser(response.data.user || response.data);
        setMessage({ type: "success", text: "Profile image updated!" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to upload image" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader /></div>;

  const tabs = [
    { id: "basic", label: "Basic Info", icon: <FiUser /> },
    { id: "teaching", label: "Teaching", icon: <FiBook /> },
    { id: "education", label: "Qualifications", icon: <FiAward /> },
    { id: "availability", label: "Availability", icon: <FiClock /> },
    { id: "security", label: "Security", icon: <FiLock /> },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-12">
      {/* Premium Header Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden bg-white rounded-[2.5rem] p-8 shadow-2xl border border-gray-50"
      >
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-primary-600 to-indigo-600 opacity-90" />
        <div className="relative flex flex-col items-center md:flex-row md:items-end gap-6 pt-12 px-2">
          <div className="relative group">
            <div className="w-36 h-36 rounded-3XL overflow-hidden border-4 border-white shadow-2xl relative z-10 transition-transform group-hover:scale-105 duration-300">
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'T')}&size=150&background=random`}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <label className="absolute bottom-2 right-2 z-20 bg-primary-600 text-white p-2.5 rounded-2xl shadow-xl cursor-pointer hover:bg-primary-700 transition-all hover:scale-110">
              <FiCamera className="w-5 h-5" />
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            <div className="absolute inset-0 bg-primary-200 blur-2xl opacity-20 -z-10 group-hover:opacity-40 transition-opacity" />
          </div>

          <div className="flex-1 text-center md:text-left space-y-1 mb-2">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">{user?.name}</h1>
            <p className="text-lg text-primary-600 font-bold">{tutorProfile.headline || "Professional Educator"}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
              <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-xs font-bold uppercase tracking-wider">Verified Tutor</span>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                <FiGlobe /> {tutorProfile.teachingMode?.toUpperCase()}
              </span>
              <span className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                <FiDollarSign /> {tutorProfile.hourlyRate}/hr
              </span>
            </div>
          </div>

          <div className="hidden md:flex gap-4 mb-2">
            <div className="text-center px-6 py-3 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Experience</p>
              <p className="text-xl font-black text-primary-600">{tutorProfile.experience} Years</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar Nav */}
        <div className="lg:col-span-1 space-y-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === tab.id
                ? 'bg-primary-600 text-white shadow-xl shadow-primary-200 -translate-y-1'
                : 'bg-white text-gray-500 hover:bg-gray-50 shadow-md'
                }`}
            >
              <span className="text-xl">{tab.icon}</span> {tab.label}
            </button>
          ))}

          <div className="p-8 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-[2rem] border border-blue-100 mt-8 space-y-4">
            <FiAward className="w-10 h-10 text-primary-500 mb-2" />
            <h3 className="font-bold text-gray-900 leading-tight">Elevate Your Branding</h3>
            <p className="text-sm text-gray-600">A detailed profile with qualifications and a clear bio attracts 40% more students.</p>
          </div>
        </div>

        {/* Form Area */}
        <div className="lg:col-span-3">
          {activeTab !== "security" ? (
            <form onSubmit={handleSubmit} className="space-y-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-[2.5rem] p-10 shadow-xl border border-gray-50"
                >
                  {message.text && (
                    <div className={`mb-8 p-4 rounded-2xl flex items-center gap-3 font-bold ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                      }`}>
                      <FiCheckCircle className="w-5 h-5 flex-shrink-0" /> {message.text}
                    </div>
                  )}

                  {activeTab === "basic" && (
                    <div className="space-y-10">
                      <section>
                        <div className="flex items-center gap-3 mb-8">
                          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                            <FiUser className="text-primary-600" />
                          </div>
                          <h3 className="text-xl font-black text-gray-900 tracking-tight">Identity & Contact</h3>
                        </div>
                        <div className="grid md:grid-cols-2 gap-8">
                          <Input label="First Name" name="firstName" value={profileData.firstName} onChange={handleProfileChange} required className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                          <Input label="Last Name" name="lastName" value={profileData.lastName} onChange={handleProfileChange} required className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                          <Input label="Professional Email" name="email" type="email" value={profileData.email} onChange={handleProfileChange} icon={FiMail} disabled className="rounded-2xl h-14 bg-gray-100/50 border-gray-100 text-gray-500" />
                          <Input label="Phone Number" name="phone" value={profileData.phone} onChange={handleProfileChange} icon={FiPhone} className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                        </div>
                      </section>

                      <section>
                        <div className="flex items-center gap-3 mb-8">
                          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                            <FiMapPin className="text-indigo-600" />
                          </div>
                          <h3 className="text-xl font-black text-gray-900 tracking-tight">Location Details</h3>
                        </div>
                        <div className="grid md:grid-cols-3 gap-6">
                          <Input label="Street Address" name="address.street" value={profileData.address.street} onChange={handleProfileChange} className="md:col-span-1 rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                          <Input label="City" name="address.city" value={profileData.address.city} onChange={handleProfileChange} className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                          <div>
                            <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">District</label>
                            <select
                              name="address.district"
                              value={profileData.address.district}
                              onChange={handleProfileChange}
                              className="w-full h-14 px-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all"
                            >
                              <option value="">Select District</option>
                              {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </div>
                        </div>
                      </section>
                    </div>
                  )}

                  {activeTab === "teaching" && (
                    <div className="space-y-10">
                      <section>
                        <div className="flex items-center gap-3 mb-8">
                          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                            <FiBriefcase className="text-emerald-600" />
                          </div>
                          <h3 className="text-xl font-black text-gray-900 tracking-tight">Teaching Experience</h3>
                        </div>
                        <div className="space-y-6">
                          <div>
                            <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">Professional Headline</label>
                            <input
                              type="text"
                              name="headline"
                              value={tutorProfile.headline}
                              onChange={handleTutorProfileChange}
                              placeholder="e.g., Mathematics Expert | 10+ Years Experience"
                              className="w-full h-14 px-5 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all"
                            />
                          </div>
                          <div className="grid md:grid-cols-3 gap-6">
                            <div>
                              <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">Hourly Rate (NPR)</label>
                              <div className="relative">
                                <FiDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500" />
                                <input type="number" name="hourlyRate" value={tutorProfile.hourlyRate} onChange={handleTutorProfileChange} className="w-full h-14 pl-10 pr-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all font-black text-gray-900" />
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">Years of Exp.</label>
                              <div className="relative">
                                <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500" />
                                <input type="number" name="experience" value={tutorProfile.experience} onChange={handleTutorProfileChange} className="w-full h-14 pl-10 pr-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all font-black" />
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">Teaching Mode</label>
                              <select name="teachingMode" value={tutorProfile.teachingMode} onChange={handleTutorProfileChange} className="w-full h-14 px-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all font-bold">
                                {TEACHING_MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">Bio / Teaching Style</label>
                            <textarea
                              name="bio"
                              value={tutorProfile.bio}
                              onChange={handleTutorProfileChange}
                              rows={5}
                              placeholder="Describe your unique teaching methodology and success stories..."
                              className="w-full p-5 bg-gray-50/50 border border-gray-100 rounded-[2rem] focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all resize-none italic"
                            />
                          </div>
                        </div>
                      </section>

                      <section>
                        <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <FiBook className="text-primary-500" /> Subjects Offered
                        </h4>
                        <div className="flex flex-wrap gap-3">
                          {SUBJECTS.map((subject) => {
                            const isSelected = tutorProfile.subjects.includes(subject);
                            return (
                              <button
                                key={subject}
                                type="button"
                                onClick={() => handleSubjectToggle(subject)}
                                className={`px-6 py-3 rounded-2xl text-sm font-bold transition-all border ${isSelected
                                  ? 'bg-primary-600 text-white border-primary-600 shadow-xl shadow-primary-100 scale-105'
                                  : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50'
                                  }`}
                              >
                                {subject}
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    </div>
                  )}

                  {activeTab === "education" && (
                    <div className="space-y-10">
                      <section>
                        <div className="flex items-center gap-3 mb-8">
                          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                            <FiAward className="text-purple-600" />
                          </div>
                          <h3 className="text-xl font-black text-gray-900 tracking-tight">Educational Qualifications</h3>
                        </div>
                        <div className="bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100 space-y-6">
                          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <input type="text" value={newEducation.degree} onChange={e => setNewEducation({ ...newEducation, degree: e.target.value })} placeholder="Degree (e.g. M.Sc Math)" className="h-14 px-4 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" />
                            <input type="text" value={newEducation.institution} onChange={e => setNewEducation({ ...newEducation, institution: e.target.value })} placeholder="Institution" className="h-14 px-4 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none lg:col-span-2" />
                            <input type="text" value={newEducation.year} onChange={e => setNewEducation({ ...newEducation, year: e.target.value })} placeholder="Year" className="h-14 px-4 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" />
                          </div>
                          <button type="button" onClick={addEducation} className="w-full h-14 bg-gray-900 text-white font-bold rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-2">
                            <FiPlus /> Add to Qualifications
                          </button>
                        </div>
                      </section>

                      <AnimatePresence>
                        {tutorProfile.education.length > 0 && (
                          <div className="grid gap-4">
                            {tutorProfile.education.map((edu, index) => (
                              <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="flex items-center justify-between p-6 bg-white rounded-3xl border border-gray-100 shadow-sm transition-shadow hover:shadow-md"
                              >
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center text-xl font-black">
                                    {String(edu.year).slice(-2)}
                                  </div>
                                  <div>
                                    <h4 className="font-black text-gray-900">{edu.degree}</h4>
                                    <p className="text-sm text-gray-500 font-medium">{edu.institution} • {edu.year}</p>
                                  </div>
                                </div>
                                <button type="button" onClick={() => removeEducation(index)} className="p-3 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all">
                                  <FiX className="w-6 h-6" />
                                </button>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {activeTab === "availability" && (
                    <div className="space-y-10">
                      <section>
                        <div className="flex items-center gap-3 mb-8">
                          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                            <FiClock className="text-amber-600" />
                          </div>
                          <h3 className="text-xl font-black text-gray-900 tracking-tight">Session Availability</h3>
                        </div>
                        <p className="text-gray-500 font-medium mb-6">Select the days of the week you are available for tutoring sessions.</p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          {weekDays.map((day) => {
                            const isSelected = tutorProfile.availability.days.includes(day);
                            return (
                              <button
                                key={day}
                                type="button"
                                onClick={() => handleDayToggle(day)}
                                className={`h-16 rounded-2xl font-black transition-all border ${isSelected
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-100 scale-105'
                                  : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50'
                                  }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </section>

                      <div className="p-8 bg-blue-50/50 rounded-[2rem] border-2 border-dashed border-blue-100 flex items-start gap-4">
                        <FiCheckCircle className="w-6 h-6 text-blue-500 mt-1" />
                        <p className="text-sm font-medium text-blue-700 leading-relaxed">
                          Tip: For specific time-slot management, please visit the <Link to="/tutor/availability" className="font-black underline hover:text-blue-900">Manage Schedule</Link> section. Consistent availability leads to higher student retention.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end pt-10">
                    <button
                      type="submit"
                      disabled={saving}
                      className="h-16 px-12 bg-primary-600 text-white font-black rounded-[1.5rem] hover:bg-primary-700 transition-all shadow-2xl shadow-primary-200 flex items-center gap-3 disabled:opacity-50"
                    >
                      {saving ? "Saving Changes..." : <><FiSave className="w-6 h-6" /> Secure Update</>}
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </form>
          ) : (
            <motion.div
              key="security"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-[2.5rem] p-10 shadow-xl border border-gray-50"
            >
              {message.text && (
                <div className={`mb-8 p-4 rounded-2xl flex items-center gap-3 font-bold ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                  }`}>
                  <FiCheckCircle className="w-5 h-5 flex-shrink-0" /> {message.text}
                </div>
              )}
              <form onSubmit={handlePasswordSubmit} className="space-y-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
                    <FiLock className="text-rose-600" />
                  </div>
                  <h3 className="text-xl font-black text-gray-900 tracking-tight">Security Credentials</h3>
                </div>

                <div className="max-w-md space-y-6">
                  <Input label="Current Access Password" name="currentPassword" type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} icon={FiLock} className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                  <Input label="Desired New Password" name="newPassword" type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} icon={FiLock} className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                  <Input label="Re-type New Password" name="confirmPassword" type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} icon={FiLock} className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                </div>

                <div className="flex justify-end pt-8">
                  <button
                    type="submit"
                    disabled={saving}
                    className="h-16 px-10 bg-gray-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-xl flex items-center gap-2 disabled:opacity-50"
                  >
                    {saving ? "Securely Updating..." : <><FiLock /> Change Password</>}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TutorProfile;
