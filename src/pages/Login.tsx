import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, ShieldCheck } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { loginWithGoogle } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

export default function Login() {
  const { setIsAdminOverride } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = [
    '/src/assets/images/skincare_lifestyle_aesthetic_1778983952172.png',
    '/src/assets/images/serum_product_luxury_1778983908483.png',
    '/src/assets/images/moisturizer_product_luxury_1778983923499.png'
  ];

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
      navigate(redirect);
    } catch (err) {
      console.error(err);
      setError('Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminCode, setAdminCode] = useState('');

  const handleAdminVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminCode === 'swazie2026') {
      setIsAdminOverride(true);
      navigate('/admin');
    } else {
      setError('Invalid Administrative Protocol');
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden fixed inset-0 flex bg-[#0A0A0A] z-[2000]">
      {/* Narrative / Slideshow (Mobile background, Desktop Left) */}
      <div className="absolute inset-0 lg:relative lg:w-[65%] overflow-hidden group">
        <AnimatePresence mode="wait">
          <motion.img 
            key={currentSlide}
            src={slides[currentSlide]} 
            alt="Gallery" 
            initial={{ scale: 1.1, opacity: 0, filter: 'blur(10px) grayscale(1)' }}
            animate={{ scale: 1, opacity: 0.4, filter: 'blur(0px) grayscale(0.5)' }}
            exit={{ scale: 0.9, opacity: 0, filter: 'blur(20px) grayscale(1)' }}
            transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>

        {/* Branding Overlay (Desktop only content) */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/40 to-transparent" />
        <div className="absolute inset-0 hidden lg:flex flex-col justify-between p-24">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
            className="space-y-4"
          >
            <span className="font-serif text-3xl text-[#E0D7C6] tracking-[0.4em] uppercase">Swazie.</span>
            <div className="h-[1px] w-12 bg-[#E0D7C6]/40" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1.2 }}
            className="space-y-8"
          >
            <h1 className="font-serif text-5xl md:text-8xl lg:text-[12rem] text-[#E0D7C6] leading-[0.75] tracking-tighter mix-blend-difference">
              Bio <br /> <span className="italic opacity-60">Purity.</span>
            </h1>
            <p className="text-[#E0D7C6]/40 text-lg leading-relaxed tracking-wide max-w-lg font-light uppercase">
              Curated clinical solutions for the discerning individual. Designed in Port Harcourt. Inspired by botanical science.
            </p>
          </motion.div>
        </div>

        {/* Progress Bar for Slideshow */}
        <div className="absolute bottom-0 left-0 h-1 bg-[#E0D7C6]/20 w-full z-20">
          <motion.div 
            key={currentSlide}
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 5, ease: 'linear' }}
            className="h-full bg-[#E0D7C6]"
          />
        </div>
      </div>

      {/* Right: Minimalist Authentication (Centered on mobile via absolute/relative mix) */}
      <div className="w-full lg:w-[35%] flex items-center justify-center p-8 md:p-12 lg:p-24 relative lg:border-l border-white/5 z-10 bg-[#0A0A0A]/60 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#E0D7C6]/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="max-w-md w-full space-y-20 relative z-10"
        >
          <div className="space-y-8">
            <div className="space-y-4">
              <span className="text-[10px] uppercase tracking-[0.6em] text-[#E0D7C6]/30 font-bold">Studio Access Protocol</span>
              <h2 className="font-serif text-6xl md:text-8xl text-[#E0D7C6] tracking-tighter">
                {isAdminMode ? 'Admin.' : 'Enter.'}
              </h2>
            </div>
            <p className="text-[#E0D7C6]/50 text-sm leading-relaxed tracking-wide">
              {isAdminMode 
                ? 'Enter the administrative access code to oversee studio logistics and archives.'
                : 'Enter your credentials to unlock the full gallery, curate your collection, and track your clinical results.'}
            </p>
          </div>

          <div className="space-y-12">
            <div className="flex bg-white/5 border border-white/5 p-1">
              <button 
                onClick={() => setIsAdminMode(false)}
                className={clsx(
                  "flex-1 py-3 text-[9px] uppercase tracking-[0.4em] font-bold transition-all",
                  !isAdminMode ? "bg-[#E0D7C6] text-black" : "text-[#E0D7C6]/20 hover:text-[#E0D7C6]/40"
                )}
              >
                Member
              </button>
              <button 
                onClick={() => setIsAdminMode(true)}
                className={clsx(
                  "flex-1 py-3 text-[9px] uppercase tracking-[0.4em] font-bold transition-all",
                  isAdminMode ? "bg-[#E0D7C6] text-black" : "text-[#E0D7C6]/20 hover:text-[#E0D7C6]/40"
                )}
              >
                Admin
              </button>
            </div>

            {!isAdminMode ? (
              <div className="space-y-6">
                <button
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-6 py-6 bg-white text-black text-[12px] font-bold uppercase tracking-[0.4em] hover:bg-[#E0D7C6] transition-all duration-700 disabled:opacity-50 group shadow-[0_20px_50px_rgba(224,215,198,0.1)]"
                >
                  <svg className="w-5 h-5 transition-transform group-hover:scale-110" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  {loading ? 'Authenticating...' : 'Via Google Cloud'}
                </button>
                
                <div className="relative flex items-center justify-center py-4">
                  <div className="flex-1 h-[1px] bg-[#E0D7C6]/10" />
                  <span className="px-8 text-[8px] text-[#E0D7C6]/20 uppercase tracking-[0.8em] font-black">Sanctuary Access</span>
                  <div className="flex-1 h-[1px] bg-[#E0D7C6]/10" />
                </div>
              </div>
            ) : (
              <form onSubmit={handleAdminVerify} className="space-y-8">
                <div className="space-y-4">
                  <label className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 font-bold ml-1">Authentication Code</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                    className="w-full bg-white/5 border border-[#E0D7C6]/10 px-8 py-6 text-sm text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-all tracking-[0.8em]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-6 bg-white text-black text-[11px] font-bold uppercase tracking-[0.4em] hover:bg-[#E0D7C6] transition-all"
                >
                  Confirm Protocol
                </button>
              </form>
            )}
            
            {error && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[9px] text-red-500 font-bold uppercase tracking-widest text-center"
              >
                {error}
              </motion.p>
            )}
          </div>

          <div className="pt-16 space-y-10">
            <div className="flex items-center gap-6 p-8 bg-white/5 border border-white/5 rounded-none group hover:bg-white/10 transition-colors">
              <ShieldCheck size={28} className="text-[#E0D7C6]/30 group-hover:text-[#E0D7C6] transition-colors" />
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold tracking-widest text-[#E0D7C6]/60">Clinical Privacy</p>
                <p className="text-[9px] text-[#E0D7C6]/30 leading-relaxed uppercase">Your data is stored in our private encrypted archives.</p>
              </div>
            </div>
            
            <p className="text-[8px] text-center text-[#E0D7C6]/10 leading-relaxed uppercase tracking-[0.5em] font-bold">
              © 2025 Swazie Beauty. Pure Science. Pure Soul.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
