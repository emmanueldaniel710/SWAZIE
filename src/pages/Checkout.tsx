import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, ShoppingBag, MapPin, CreditCard, Building2, User as UserIcon, Hash, QrCode } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/orderService';
import { updateProfile } from '../services/authService';
import { getPaymentSettings, type PaymentSettings } from '../services/settingsService';
import { formatPrice } from '../lib/utils';
import { useEffect } from 'react';
import clsx from 'clsx';

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [location, setLocation] = useState(profile?.location || '');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'arrival' | 'bank'>('arrival');
  const [bankSettings, setBankSettings] = useState<PaymentSettings | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getPaymentSettings().then(setBankSettings);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (!location) return alert('Please enter your delivery location');
    if (!phone) return alert('Please enter your phone number');

    setLoading(true);
    try {
      // Update location in profile if it's new
      if (location !== profile.location) {
        await updateProfile(profile.uid, { location });
      }

      await createOrder({
        userId: profile.uid,
        userName: profile.displayName,
        items,
        total,
        status: 'pending',
        location,
        phone
      });

      // Send email confirmation via backend
      try {
        await fetch('/api/confirm-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: profile.email,
            orderId: Date.now().toString(), // Or get ID from createOrder if it returned one
            total,
            items: items.map(i => ({ name: i.name, qty: i.quantity })),
            location
          })
        });
      } catch (emailErr) {
        console.error('Email confirmation failed:', emailErr);
        // We don't block the user if email fails
      }

      clearCart();
      setSuccess(true);
    } catch (err) {
      console.error(err);
      alert('Failed to place order. Try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !success) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center space-y-6">
        <ShoppingBag size={64} className="mx-auto text-[#e2d5c8]" />
        <h2 className="font-serif text-3xl">Your bag is empty</h2>
        <Link to="/products" className="inline-block px-8 py-3 bg-[#b5705a] text-white rounded-full font-bold">
          Start Shopping
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto px-10 py-40 text-center space-y-16">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-32 h-32 border border-[#E0D7C6]/20 bg-[#E0D7C6]/5 rounded-full flex items-center justify-center mx-auto"
        >
          <CheckCircle2 size={48} strokeWidth={1} className="text-[#E0D7C6]" />
        </motion.div>
        
        <div className="space-y-6">
          <span className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Status: Dispatched</span>
        <h1 className="font-serif text-3xl md:text-5xl text-[#E0D7C6] tracking-tight">Order Confirmed</h1>
          <p className="text-[#E0D7C6]/50 text-sm leading-relaxed tracking-wide">
            Your collection has been dispatched. Expect arrival in Port Harcourt within our bespoke delivery window.
          </p>
        </div>

        <div className="space-y-6 pt-10">
          <Link 
            to="/track"
            className="block w-full py-5 bg-[#E0D7C6] text-black text-[11px] font-bold uppercase tracking-[0.4em] hover:bg-white transition-all"
          >
            Track Consignment
          </Link>
          <Link 
            to="/"
            className="block w-full py-5 border border-[#E0D7C6]/10 text-[#E0D7C6]/60 text-[11px] font-bold uppercase tracking-[0.4em] hover:text-[#E0D7C6] transition-all"
          >
            Return to Gallery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-10 py-24 grid grid-cols-1 lg:grid-cols-2 gap-24 pb-40">
      <div className="space-y-16">
        <button onClick={() => navigate(-1)} className="flex items-center gap-3 text-[#E0D7C6]/40 hover:text-[#E0D7C6] transition-colors text-[10px] uppercase font-bold tracking-widest">
          <ArrowLeft size={14} />
          Refine My Bag
        </button>

        <div className="space-y-6">
          <span className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Last Step</span>
          <h1 className="font-serif text-5xl md:text-7xl text-[#E0D7C6]">Settlement</h1>
          <p className="text-[#E0D7C6]/50 text-sm tracking-wide">Finalize the details for your boutique delivery experience.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-12">
          <div className="space-y-10">
            <div className="space-y-4">
              <label className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#E0D7C6]/40 ml-1">Delivery Destination (PH Exclusive)</label>
              <div className="relative">
                <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E0D7C6]/30" size={16} />
                <input
                  type="text"
                  required
                  placeholder="e.g. GRA Phase 2, Ada George ..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-16 pr-8 py-5 bg-white/5 border border-[#E0D7C6]/10 rounded-none focus:outline-none focus:border-[#E0D7C6]/40 text-xs uppercase tracking-widest placeholder:text-[#E0D7C6]/20 text-[#E0D7C6]"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#E0D7C6]/40 ml-1">Contact Number</label>
              <input
                type="tel"
                required
                placeholder="+234 ..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-8 py-5 bg-white/5 border border-[#E0D7C6]/10 rounded-none focus:outline-none focus:border-[#E0D7C6]/40 text-xs uppercase tracking-widest placeholder:text-[#E0D7C6]/20 text-[#E0D7C6]"
              />
            </div>

            <div className="space-y-6">
              <label className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#E0D7C6]/40 ml-1">Payment Protocol</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  type="button" 
                  onClick={() => setPaymentMethod('arrival')}
                  className={clsx(
                    "flex items-center justify-center gap-4 py-5 text-[10px] font-bold uppercase tracking-widest transition-all",
                    paymentMethod === 'arrival' ? "bg-[#E0D7C6] text-black" : "border border-[#E0D7C6]/10 text-[#E0D7C6]/40 hover:bg-white/5"
                  )}
                >
                  <CreditCard size={16} />
                  Payment on Arrival
                </button>
                <button 
                  type="button" 
                  onClick={() => setPaymentMethod('bank')}
                  className={clsx(
                    "flex items-center justify-center gap-4 py-5 text-[10px] font-bold uppercase tracking-widest transition-all",
                    paymentMethod === 'bank' ? "bg-[#E0D7C6] text-black" : "border border-[#E0D7C6]/10 text-[#E0D7C6]/40 hover:bg-white/5"
                  )}
                >
                  <Building2 size={16} />
                  Bank Transfer
                </button>
              </div>

              {paymentMethod === 'bank' && bankSettings && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 bg-white/5 border border-[#E0D7C6]/10 space-y-8"
                >
                  <div className="flex flex-col md:flex-row gap-8 items-center">
                    {/* QR Code Placeholder/Display */}
                    <div className="w-48 h-48 bg-white flex items-center justify-center p-4 group relative shadow-2xl border-4 border-[#E0D7C6]/20">
                       {bankSettings.qrCodeUrl ? (
                         <img src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(bankSettings.qrCodeUrl)}`} alt="Payment QR" className="w-full h-full" />
                       ) : (
                         <div className="w-full h-full border-2 border-dashed border-black/10 flex items-center justify-center">
                           <QrCode size={64} className="text-black/20" />
                         </div>
                       )}
                       <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-4 text-center">
                         <QrCode size={32} className="text-white mb-2" />
                         <span className="text-[10px] text-white uppercase tracking-widest font-bold">Secure Scan Terminal</span>
                       </div>
                    </div>

                    <div className="flex-1 space-y-4 text-center md:text-left">
                      <div className="space-y-1">
                        <div className="flex items-center justify-center md:justify-start gap-3 text-[#E0D7C6]/40">
                          <Building2 size={12} />
                          <span className="text-[8px] uppercase tracking-widest font-bold">Bank Name</span>
                        </div>
                        <p className="text-sm font-serif text-[#E0D7C6] uppercase tracking-[0.1em]">{bankSettings.bankName}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-center md:justify-start gap-3 text-[#E0D7C6]/40">
                          <UserIcon size={12} />
                          <span className="text-[8px] uppercase tracking-widest font-bold">Account Name</span>
                        </div>
                        <p className="text-sm font-serif text-[#E0D7C6] uppercase tracking-[0.1em]">{bankSettings.accountName}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-center md:justify-start gap-3 text-[#E0D7C6]/40">
                          <Hash size={12} />
                          <span className="text-[8px] uppercase tracking-widest font-bold">Account Number</span>
                        </div>
                        <p className="text-xl font-mono text-[#E0D7C6] tracking-[0.3em]">{bankSettings.accountNumber}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-[#E0D7C6]/5">
                    <p className="text-[10px] text-[#E0D7C6]/30 uppercase tracking-widest leading-relaxed text-center">
                      Please transmit the total value and click 'Dispatch Order' below. Your recording will be verified upon arrival.
                    </p>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-6 bg-white text-black text-[11px] font-bold tracking-[0.5em] uppercase hover:bg-[#E0D7C6] transition-all disabled:opacity-50"
          >
            {loading ? 'Confirming...' : 'Dispatch Order'}
          </button>
        </form>
      </div>

      <div className="bg-[#0D0D0D] border border-[#E0D7C6]/10 p-12 md:p-20 h-fit space-y-12 sticky top-32 group hover:border-[#E0D7C6]/30 transition-all duration-500">
        <h3 className="font-serif text-3xl text-[#E0D7C6] tracking-tight">Order Manifest</h3>
        
        <div className="space-y-8 max-h-[40vh] overflow-y-auto pr-4 scrollbar-hide">
          {items.map(item => (
            <div key={item.id} className="flex items-center justify-between gap-6 group/item">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-[#111111] border border-[#E0D7C6]/10 flex items-center justify-center overflow-hidden group-hover/item:scale-110 transition-transform">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="text-3xl">{item.emoji}</span>
                  )}
                </div>
                <div>
                  <p className="text-[11px] font-bold text-[#E0D7C6] uppercase tracking-wider">{item.name}</p>
                  <p className="text-[9px] text-[#E0D7C6]/40 uppercase tracking-widest mt-1">{item.quantity} Units × {formatPrice(item.price)}</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#E0D7C6]">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="space-y-4 pt-10 border-t border-[#E0D7C6]/10">
          <div className="flex justify-between text-[#E0D7C6]/40 text-[10px] uppercase tracking-widest">
            <span>Sub-total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="flex justify-between text-[#E0D7C6]/40 text-[10px] uppercase tracking-widest">
            <span>Logistics</span>
            <span className="text-[#E0D7C6] font-bold">Complimentary</span>
          </div>
          <div className="flex justify-between items-end pt-8">
            <span className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/60">Total Value</span>
            <span className="font-serif text-3xl md:text-5xl font-medium italic text-[#E0D7C6]">{formatPrice(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
