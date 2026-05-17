import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, MapPin, Phone, Mail, Save, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/authService';

export default function Profile() {
  const { user, profile, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    location: '',
    phone: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || '',
        location: profile.location || '',
        phone: profile.phone || '',
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setSuccess(false);
    try {
      await updateProfile(user.uid, formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto px-10 py-24 space-y-20 pb-40">
      <div className="space-y-6">
        <span className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Studio Member</span>
        <h1 className="font-serif text-5xl md:text-7xl text-[#E0D7C6]">Your Profile</h1>
        <p className="text-[#E0D7C6]/50 text-sm tracking-wide">Manage your clinical data and delivery preferences within the sanctuary.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
        {/* Left: Quick Actions & Status */}
        <div className="space-y-12">
          <div className="bg-[#0D0D0D] border border-[#E0D7C6]/10 p-10 space-y-8 relative overflow-hidden group">
             {/* Decorative */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#E0D7C6]/5 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/2" />
            
            <div className="space-y-4 relative z-10 text-center">
              <div className="w-24 h-24 border border-[#E0D7C6]/20 mx-auto flex items-center justify-center font-serif text-5xl text-[#E0D7C6] bg-white/5">
                {profile.displayName?.[0] || '?'}
              </div>
              <div>
                <h3 className="font-serif text-2xl text-[#E0D7C6]">{profile.displayName}</h3>
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#E0D7C6]/40 font-bold">{profile.role}</p>
              </div>
            </div>

            <div className="pt-8 border-t border-[#E0D7C6]/5 space-y-4 relative z-10">
               <div className="flex items-center gap-4 text-[#E0D7C6]/60">
                 <Shield size={14} className="text-[#E0D7C6]/20" />
                 <span className="text-[10px] uppercase tracking-widest font-bold">Encrypted Account</span>
               </div>
               <div className="flex items-center gap-4 text-[#E0D7C6]/60">
                 <Mail size={14} className="text-[#E0D7C6]/20" />
                 <span className="text-[10px] uppercase tracking-widest font-bold truncate max-w-[150px]">{profile.email}</span>
               </div>
            </div>

            <button 
              onClick={logout}
              className="w-full py-4 border border-red-500/20 text-red-500/60 text-[10px] uppercase font-bold tracking-widest flex items-center justify-center gap-3 hover:bg-red-500/10 hover:text-red-500 transition-all relative z-10"
            >
              <LogOut size={14} />
              Terminate Session
            </button>
          </div>
        </div>

        {/* Right: Form */}
        <div className="md:col-span-2 space-y-12">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 ml-1">Full Name</label>
                <div className="relative group">
                  <User size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E0D7C6]/20 group-focus-within:text-[#E0D7C6] transition-colors" />
                  <input
                    type="text"
                    required
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    className="w-full pl-16 pr-8 py-5 bg-white/5 border border-[#E0D7C6]/10 rounded-none focus:outline-none focus:border-[#E0D7C6]/40 text-xs uppercase tracking-widest placeholder:text-[#E0D7C6]/20 text-[#E0D7C6]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 ml-1">Contact Number</label>
                <div className="relative group">
                  <Phone size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E0D7C6]/20 group-focus-within:text-[#E0D7C6] transition-colors" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+234 ..."
                    className="w-full pl-16 pr-8 py-5 bg-white/5 border border-[#E0D7C6]/10 rounded-none focus:outline-none focus:border-[#E0D7C6]/40 text-xs uppercase tracking-widest placeholder:text-[#E0D7C6]/20 text-[#E0D7C6]"
                  />
                </div>
              </div>

              <div className="md:col-span-2 space-y-3">
                <label className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 ml-1">Delivery Location</label>
                <div className="relative group">
                  <MapPin size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E0D7C6]/20 group-focus-within:text-[#E0D7C6] transition-colors" />
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Enter Port Harcourt Address..."
                    className="w-full pl-16 pr-8 py-5 bg-white/5 border border-[#E0D7C6]/10 rounded-none focus:outline-none focus:border-[#E0D7C6]/40 text-xs uppercase tracking-widest placeholder:text-[#E0D7C6]/20 text-[#E0D7C6]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-6 bg-white text-black text-[11px] font-bold tracking-[0.5em] uppercase hover:bg-[#E0D7C6] transition-all disabled:opacity-50 flex items-center justify-center gap-4"
            >
              {loading ? 'Committing Changes...' : (
                <>
                  <Save size={16} />
                  Synchronize Profile
                </>
              )}
            </button>

            {success && (
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-[10px] uppercase tracking-widest text-[#E0D7C6]/60 font-bold"
              >
                Profile synchronization successful.
              </motion.p>
            )}
          </form>

          <div className="p-10 border border-[#E0D7C6]/5 space-y-6">
            <h4 className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 font-bold">Privacy Metadata</h4>
            <p className="text-[11px] text-[#E0D7C6]/30 leading-relaxed uppercase tracking-wide">
              Your data is stored within our secure biometric-level cloud architecture. Swazie Beauty adheres to strictly clinical privacy standards for all studio members.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
