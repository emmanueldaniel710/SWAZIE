import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function CartDrawer() {
  const { isCartOpen, toggleCart, items, updateQuantity, removeItem, total, itemCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    toggleCart();
    if (!user) {
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCart}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#0A0A0A] z-[70] shadow-2xl flex flex-col border-l border-[#E0D7C6]/10"
          >
            <div className="p-8 border-b border-[#E0D7C6]/10 flex items-center justify-between bg-[#0D0D0D] text-[#E0D7C6]">
              <h2 className="font-serif text-2xl font-medium tracking-widest uppercase">Your Bag</h2>
              <button 
                onClick={toggleCart}
                className="w-10 h-10 border border-[#E0D7C6]/10 rounded-full flex items-center justify-center hover:bg-[#E0D7C6]/5 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-30">
                  <ShoppingBag size={64} strokeWidth={1} className="text-[#E0D7C6]" />
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.2em]">Bag is empty</p>
                    <p className="text-[11px] tracking-wide mt-2">Add your essentials to start glowing.</p>
                  </div>
                  <button 
                    onClick={toggleCart}
                    className="mt-6 px-10 py-4 border border-[#E0D7C6]/40 text-black bg-[#E0D7C6] text-[10px] uppercase font-bold tracking-[0.2em] transition-colors"
                  >
                    Shop Now
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-6 group">
                    <div className="w-20 h-24 bg-[#111111] border border-[#E0D7C6]/10 flex items-center justify-center overflow-hidden shadow-inner">
                      {item.imageUrl ? (
                        <img 
                          src={item.imageUrl} 
                          alt={item.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="text-4xl">{item.emoji}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 py-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif text-xl text-[#E0D7C6] truncate">{item.name}</h3>
                        <p className="text-[10px] uppercase tracking-widest text-[#E0D7C6]/40 mt-1">{formatPrice(item.price)}</p>
                      </div>
                      <div className="flex items-center gap-4 mt-4">
                        <div className="flex items-center border border-[#E0D7C6]/10 bg-white/5 rounded-none px-2 py-1">
                          <button 
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 hover:text-[#E0D7C6] transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center text-xs font-bold tracking-widest">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 hover:text-[#E0D7C6] transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/20 hover:text-red-400 transition-colors ml-auto"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-10 bg-[#0D0D0D] border-t border-[#E0D7C6]/10 space-y-8">
                <div className="flex items-center justify-between text-[#E0D7C6]">
                  <span className="text-[10px] uppercase tracking-[0.4em] font-bold">Subtotal</span>
                  <span className="font-serif text-3xl font-medium italic">{formatPrice(total)}</span>
                </div>
                <div className="space-y-4">
                  <p className="text-[9px] text-center text-[#E0D7C6]/30 uppercase tracking-[0.4em]">
                    Premium Quality · PH Delivery
                  </p>
                  <button 
                    onClick={handleCheckout}
                    className="w-full bg-[#E0D7C6] text-black py-5 text-[11px] font-bold uppercase tracking-[0.4em] flex items-center justify-center gap-4 hover:bg-white transition-all group"
                  >
                    Proceed to Delivery
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
