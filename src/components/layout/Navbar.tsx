import React from 'react';
import { ShoppingBag, User, Menu, X, LogOut, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { cn } from '../../lib/utils';

export default function Navbar() {
  const { user, profile, logout, isAdminOverride } = useAuth();
  const { toggleCart, itemCount } = useCart();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const showAdmin = profile?.role === 'admin' || isAdminOverride;

  return (
    <header className="sticky top-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md border-b border-[#E0D7C6]/10 h-[80px] flex items-center">
      <div className="max-w-7xl mx-auto px-6 md:px-10 w-full flex items-center justify-between">
        <Link to="/" className="flex flex-col group">
          <span className="font-serif text-lg md:text-2xl font-medium text-[#E0D7C6] tracking-widest uppercase group-hover:opacity-80 transition-opacity">Swazie Beauty</span>
          <span className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 mt-0.5">Premium Skincare</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E0D7C6]/70 hover:text-[#E0D7C6] transition-colors">Home</Link>
          <Link to="/products" className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E0D7C6]/70 hover:text-[#E0D7C6] transition-colors">Shop</Link>
          <Link to="/track" className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E0D7C6]/70 hover:text-[#E0D7C6] transition-colors">Track Order</Link>
          <Link to="/profile" className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E0D7C6]/70 hover:text-[#E0D7C6] transition-colors">Profile</Link>
          {showAdmin && (
            <Link to="/admin" className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] px-5 py-2 border border-[#E0D7C6]/40 text-[#E0D7C6] hover:bg-[#E0D7C6] hover:text-black transition-colors">
              <ShieldCheck size={14} />
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-6">
          <button 
            onClick={toggleCart}
            className="w-10 h-10 border border-[#E0D7C6]/10 rounded-full flex items-center justify-center hover:bg-[#E0D7C6]/5 transition-all relative group"
          >
            <ShoppingBag size={18} className="text-[#E0D7C6] group-hover:scale-110 transition-transform" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E0D7C6] text-black text-[9px] font-bold flex items-center justify-center rounded-full">
                {itemCount}
              </span>
            )}
          </button>

          {!user ? (
            <Link 
              to="/login" 
              className="px-6 py-2 border border-[#E0D7C6]/40 text-[11px] uppercase tracking-widest hover:bg-[#E0D7C6] hover:text-black transition-colors"
            >
              Login
            </Link>
          ) : (
            <div className="flex items-center gap-5">
               <button 
                onClick={() => logout()}
                className="hidden md:flex w-10 h-10 border border-[#E0D7C6]/10 rounded-full items-center justify-center hover:bg-[#E0D7C6]/5 text-[#E0D7C6]/60 hover:text-[#E0D7C6] transition-all"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
              <div className="hidden md:flex flex-col text-right">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#E0D7C6]">{profile?.displayName}</span>
                <span className="text-[9px] text-[#E0D7C6]/40 uppercase tracking-[0.2em]">{profile?.role}</span>
              </div>
            </div>
          )}

          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden w-10 h-10 border border-[#E0D7C6]/10 rounded-full flex items-center justify-center"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-[80px] left-0 w-full bg-[#0A0A0A] border-b border-[#E0D7C6]/10 md:hidden z-40 overflow-hidden"
          >
            <div className="flex flex-col p-10 gap-6">
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-sm uppercase tracking-widest text-[#E0D7C6]">Home</Link>
              <Link to="/products" onClick={() => setIsMenuOpen(false)} className="text-sm uppercase tracking-widest text-[#E0D7C6]">Shop All</Link>
              <Link to="/track" onClick={() => setIsMenuOpen(false)} className="text-sm uppercase tracking-widest text-[#E0D7C6]">Track Order</Link>
              <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="text-sm uppercase tracking-widest text-[#E0D7C6]">Profile</Link>
              {showAdmin && (
                <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="text-sm uppercase tracking-widest text-[#E0D7C6] font-bold">Admin Dashboard</Link>
              )}
              {user ? (
                <button onClick={() => { logout(); setIsMenuOpen(false); }} className="text-sm uppercase tracking-widest text-red-400 text-left">Logout</button>
              ) : (
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-sm uppercase tracking-widest text-[#E0D7C6] font-bold">Login / Sign Up</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
