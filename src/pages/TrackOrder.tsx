import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package, Truck, CheckCircle2, Clock, MapPin, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { subscribeToUserOrders, type Order } from '../services/orderService';
import { formatPrice } from '../lib/utils';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';

export default function TrackOrder() {
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const unsub = subscribeToUserOrders(user.uid, (data) => {
        setOrders(data);
        setLoading(false);
      });
      return () => unsub();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center space-y-8">
        <div className="w-20 h-20 bg-[#f5ede0] rounded-full flex items-center justify-center mx-auto text-[#b5705a]">
          <Search size={32} />
        </div>
        <div className="space-y-3">
          <h1 className="font-serif text-4xl text-[#2a1f1a]">Track Your Order</h1>
          <p className="text-[#a89080] max-w-sm mx-auto leading-relaxed">
            Please login to view and track your recent orders from Swazie Beauty.
          </p>
        </div>
        <Link 
          to="/login"
          className="inline-block px-10 py-4 bg-[#2a1f1a] text-white rounded-full font-bold hover:bg-[#b5705a] transition-all shadow-lg"
        >
          Login to Track
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-10 py-24 space-y-20 pb-40">
      <div className="space-y-6">
        <span className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Live Logistics</span>
        <h1 className="font-serif text-5xl md:text-7xl text-[#E0D7C6]">Your Skin Journey</h1>
        <p className="text-[#E0D7C6]/50 text-sm tracking-wide">Monitor the transit of your skincare essentials from our studio to your threshold.</p>
      </div>

      {loading ? (
        <div className="space-y-12">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="aspect-[16/6] bg-[#0D0D0D] border border-[#E0D7C6]/10 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-[#0D0D0D] border border-[#E0D7C6]/10 p-24 text-center space-y-10 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#E0D7C6]/5 rounded-full blur-[60px]" />
          <Package size={48} className="mx-auto text-[#E0D7C6]/20 relative z-10" />
          <div className="space-y-3 relative z-10">
            <h3 className="font-serif text-3xl text-[#E0D7C6]">No Ongoing Journeys</h3>
            <p className="text-[#E0D7C6]/30 text-[10px] uppercase tracking-widest leading-relaxed">Your collection awaits its first dispatch.</p>
          </div>
          <Link to="/products" className="inline-block px-10 py-4 border border-[#E0D7C6]/40 text-[#E0D7C6] text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-[#E0D7C6] hover:text-black transition-all relative z-10">
            Discover Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-12">
          {orders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0D0D0D] border border-[#E0D7C6]/10 overflow-hidden group hover:border-[#E0D7C6]/30 transition-all duration-500"
            >
              <div className="p-10 space-y-10">
                <div className="flex flex-wrap justify-between items-start gap-8">
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#E0D7C6]/40">Consignment ID</p>
                    <p className="font-mono text-[10px] text-[#E0D7C6] opacity-80">{order.id}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#E0D7C6]/40">Dispatch Date</p>
                    <p className="text-[10px] text-[#E0D7C6] opacity-80">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className={clsx(
                    "px-6 py-2 border text-[9px] font-bold uppercase tracking-[0.4em] transition-all",
                    order.status === 'pending' && "border-amber-500/20 text-amber-500 bg-amber-500/5",
                    order.status === 'processing' && "border-blue-500/20 text-blue-500 bg-blue-500/5",
                    order.status === 'shipped' && "border-[#E0D7C6]/40 text-[#E0D7C6] bg-[#E0D7C6]/5",
                    order.status === 'delivered' && "border-green-500/20 text-green-500 bg-green-500/5",
                    order.status === 'cancelled' && "border-red-500/20 text-red-500 bg-red-500/5",
                  )}>
                    {order.status}
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 py-10 border-y border-[#E0D7C6]/5">
                  {order.items.map(item => (
                    <div key={item.id} className="flex items-center gap-4 group/item">
                      <div className="w-16 h-16 flex items-center justify-center bg-[#111111] border border-[#E0D7C6]/10 transition-transform group-hover/item:scale-110 overflow-hidden">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-3xl">{item.emoji}</span>
                        )}
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-[#E0D7C6] truncate max-w-[120px] uppercase tracking-wider">{item.name}</p>
                        <p className="text-[9px] text-[#E0D7C6]/40 uppercase tracking-widest mt-1">{item.quantity} Units</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[9px] text-[#E0D7C6]/40 font-bold uppercase tracking-[0.3em]">
                      <MapPin size={12} />
                      Destination
                    </div>
                    <p className="text-[11px] text-[#E0D7C6] max-w-[200px] leading-relaxed italic">{order.location}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#E0D7C6]/40 mb-2">Total Settlement</p>
                    <p className="text-3xl font-serif font-medium text-[#E0D7C6]">{formatPrice(order.total)}</p>
                  </div>
                </div>
              </div>
              
              {/* Progress Tracker */}
              <div className="bg-[#111111] p-10 border-t border-[#E0D7C6]/5">
                <div className="relative flex justify-between">
                  {/* Progress Line Background */}
                  <div className="absolute top-5 left-0 w-full h-[1px] bg-[#E0D7C6]/10" />
                  
                  {/* Active Progress Line */}
                  <motion.div 
                    className="absolute top-5 left-0 h-[1px] bg-[#E0D7C6] shadow-[0_0_10px_rgba(224,215,198,0.5)]"
                    initial={{ width: 0 }}
                    animate={{ 
                      width: 
                        order.status === 'pending' ? '0%' : 
                        order.status === 'processing' ? '33%' : 
                        order.status === 'shipped' ? '66%' : 
                        order.status === 'delivered' ? '100%' : '0%' 
                    }}
                    transition={{ duration: 1.5, ease: "circOut" }}
                  />

                  {[
                    { status: 'pending', label: 'Registered', icon: Clock },
                    { status: 'processing', label: 'Botanical Prep', icon: Package },
                    { status: 'shipped', label: 'In Transit', icon: Truck },
                    { status: 'delivered', label: 'Fulfilled', icon: CheckCircle2 },
                  ].map((step, idx) => {
                    const statusOrder = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
                    const currentIdx = statusOrder.indexOf(order.status);
                    const stepIdx = statusOrder.indexOf(step.status);
                    const isActive = stepIdx <= currentIdx && order.status !== 'cancelled';
                    const isCompleted = stepIdx < currentIdx && order.status !== 'cancelled';

                    return (
                      <div key={step.status} className="relative z-10 flex flex-col items-center gap-4 w-1/4">
                        <div className={clsx(
                          "w-10 h-10 rounded-none flex items-center justify-center border transition-all duration-700",
                          isActive ? "bg-[#E0D7C6] text-black border-[#E0D7C6]" : "bg-black border-[#E0D7C6]/10 text-[#E0D7C6]/20",
                          isActive && "shadow-[0_0_20px_rgba(224,215,198,0.2)]"
                        )}>
                          <step.icon size={14} className={clsx(isActive && "animate-pulse")} />
                        </div>
                        <div className="text-center space-y-1">
                          <p className={clsx(
                            "text-[9px] uppercase tracking-[0.2em] font-bold transition-colors",
                            isActive ? "text-[#E0D7C6]" : "text-[#E0D7C6]/20"
                          )}>
                            {step.label}
                          </p>
                          {isActive && (
                            <p className="text-[8px] text-[#E0D7C6]/40 uppercase tracking-widest tabular-nums">
                              {idx === 0 ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Verified'}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
