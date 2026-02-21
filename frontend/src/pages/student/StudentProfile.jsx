'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCamera,
  FiSave,
  FiLock,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
} from "react-icons/fi";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAuth";
import { studentService } from "../../services/studentService";
import { authService } from "../../services/authService";
import { DISTRICTS, GRADE_LEVELS } from "../../utils/constants";
import Loader from "../../components/common/Loader";

const StudentProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    address: {
      street: "",
      city: "",
      district: "",
    },
    studentProfile: {
      gradeLevel: "",
      school: "",
      preferredSubjects: [],
    },
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await studentService.getProfile();
      if (response.success) {
        const data = response.data;
        const u = data.user || {};
        const p = data || {};
        setProfileData({
          name: u.name || "",
          email: u.email || "",
          phone: u.phone || "",
          address: {
            street: u.address?.street || "",
            city: u.address?.city || "",
            district: u.address?.district || "",
          },
          gradeLevel: p.grade || "",
          school: p.school || "",
          preferredSubjects: p.subjects || [],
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
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setProfileData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      // Corrected payload mapping for backend StudentProfile schema
      const payload = {
        name: profileData.name,
        phone: profileData.phone,
        address: profileData.address,
        grade: profileData.gradeLevel,
        school: profileData.school,
        subjects: profileData.preferredSubjects
      };

      const response = await studentService.updateProfile(payload);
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
      const response = await studentService.uploadProfileImage(formData);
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

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Premium Header Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden bg-white rounded-[2.5rem] p-8 shadow-2xl border border-gray-50"
      >
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-primary-600 to-indigo-600 opacity-90" />
        <div className="relative flex flex-col items-center md:flex-row md:items-end gap-6 pt-12 px-2">
          <div className="relative group">
            <div className="w-36 h-36 rounded-3xl overflow-hidden border-4 border-white shadow-2xl relative z-10 transition-transform group-hover:scale-105 duration-300">
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&size=150&background=random`}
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
            <p className="text-gray-500 font-medium flex items-center justify-center md:justify-start gap-2">
              <FiMail className="w-4 h-4" /> {user?.email}
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
              <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-xs font-bold uppercase tracking-wider">Student Profile</span>
              <span className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                <FiCheckCircle /> Verified Account
              </span>
            </div>
          </div>

          <div className="hidden md:flex gap-4 mb-2">
            <div className="text-center px-6 py-3 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Grade</p>
              <p className="text-lg font-black text-primary-600">{profileData.gradeLevel || 'N/A'}</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar Nav */}
        <div className="lg:col-span-1 space-y-4">
          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === "profile"
              ? 'bg-primary-600 text-white shadow-xl shadow-primary-200 -translate-y-1'
              : 'bg-white text-gray-500 hover:bg-gray-50 shadow-md'
              }`}
          >
            <FiUser className="w-5 h-5" /> Account Details
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === "security"
              ? 'bg-primary-600 text-white shadow-xl shadow-primary-200 -translate-y-1'
              : 'bg-white text-gray-500 hover:bg-gray-50 shadow-md'
              }`}
          >
            <FiLock className="w-5 h-5" /> Security
          </button>

          <div className="p-6 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-[2rem] border border-blue-100 mt-8 space-y-4">
            <FiAward className="w-10 h-10 text-primary-500 mb-2" />
            <h3 className="font-bold text-gray-900 leading-tight">Professional Learning Experience</h3>
            <p className="text-sm text-gray-600">Your profile details help us pair you with the most suitable tutors for your academic needs.</p>
          </div>
        </div>

        {/* Form Area */}
        <div className="lg:col-span-3">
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

              {activeTab === "profile" ? (
                <form onSubmit={handleProfileSubmit} className="space-y-10">
                  <section>
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                        <FiUser className="text-primary-600" />
                      </div>
                      <h3 className="text-xl font-black text-gray-900 tracking-tight">Personal Identity</h3>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <Input label="Display Name" name="name" value={profileData.name} onChange={handleProfileChange} required className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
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
                      <Input label="Street" name="address.street" value={profileData.address.street} onChange={handleProfileChange} className="md:col-span-1 rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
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

                  <section>
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <FiBookOpen className="text-emerald-600" />
                      </div>
                      <h3 className="text-xl font-black text-gray-900 tracking-tight">Academic Profile</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <label className="block text-sm font-bold text-gray-600 mb-2 ml-1">Grade Level</label>
                        <select
                          name="gradeLevel"
                          value={profileData.gradeLevel}
                          onChange={handleProfileChange}
                          className="w-full h-14 px-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all"
                        >
                          <option value="">Select Level</option>
                          {GRADE_LEVELS.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                      </div>
                      <Input label="Institution / School" name="school" value={profileData.school} onChange={handleProfileChange} placeholder="e.g. KV School" className="rounded-2xl h-14 bg-gray-50/50 border-gray-100 focus:bg-white" />
                    </div>
                  </section>

                  <div className="flex justify-end pt-6">
                    <button
                      type="submit"
                      disabled={saving}
                      className="h-14 px-10 bg-primary-600 text-white font-bold rounded-2xl hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 flex items-center gap-2 disabled:opacity-50"
                    >
                      {saving ? "Updating..." : <><FiSave className="w-5 h-5" /> Complete Update</>}
                    </button>
                  </div>
                </form>
              ) : (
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
                      className="h-14 px-10 bg-gray-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-xl flex items-center gap-2 disabled:opacity-50"
                    >
                      {saving ? "Securely Updating..." : <><FiLock /> Change Password</>}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
