import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, ArrowLeft, ShoppingBag, Send, User } from 'lucide-react';
import { getProductById, getReviews, addReview, type Product, type Review } from '../services/productService';
import { formatPrice } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const { addItem } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      loadData(id);
    }
  }, [id]);

  async function loadData(productId: string) {
    setLoading(true);
    const [p, r] = await Promise.all([
      getProductById(productId),
      getReviews(productId)
    ]);
    setProduct(p);
    setReviews(r);
    setLoading(false);
  }

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !id) return;
    if (!comment.trim()) return;

    setSubmitting(true);
    try {
      await addReview({
        productId: id,
        userId: user.uid,
        userName: profile.displayName || 'Swazie Member',
        rating,
        comment
      });
      setComment('');
      setRating(5);
      await loadData(id);
    } catch (err) {
      console.error(err);
      alert('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#0A0A0A]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#E0D7C6]"></div>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-10 text-center space-y-8">
      <h2 className="font-serif text-5xl text-[#E0D7C6]">Botanical Not Found.</h2>
      <Link to="/products" className="px-10 py-4 bg-white text-black text-[10px] uppercase font-bold tracking-widest">
        Return to Collection
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-24 pb-40">
      <Link to="/products" className="inline-flex items-center gap-4 text-[#E0D7C6]/40 hover:text-[#E0D7C6] transition-colors mb-20 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-2 transition-transform" />
        <span className="text-[10px] uppercase tracking-[0.4em] font-bold">Back to Archives</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32">
        {/* Left: Product Visuals */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative aspect-square md:aspect-[4/5] bg-gradient-to-b from-[#1A1A1A] to-[#0D0D0D] flex items-center justify-center border border-[#E0D7C6]/10 group"
        >
          {product.imageUrl ? (
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover grayscale-[0.2]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="text-[15rem] drop-shadow-[0_0_50px_rgba(224,215,198,0.1)]">
              {product.emoji}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/40 to-transparent" />
        </motion.div>

        {/* Right: Product Info */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col justify-center space-y-12"
        >
          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <span className="text-[10px] uppercase tracking-[0.6em] text-[#E0D7C6]/30 font-bold">{product.category}</span>
              <div className="flex items-center gap-2">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={10} 
                    className={clsx(i < Math.round(product.stars || 0) ? "text-[#E0D7C6] fill-[#E0D7C6]" : "text-[#E0D7C6]/10")} 
                  />
                ))}
                <span className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/30 ml-2">({product.reviews || 0} Reviews)</span>
              </div>
            </div>
            
            <h1 className="font-serif text-4xl md:text-6xl lg:text-8xl text-[#E0D7C6] leading-[0.9] tracking-tighter">
              {product.name}
            </h1>
            
            <p className="text-lg text-[#E0D7C6]/60 leading-relaxed tracking-wide font-light">
              {product.description}
            </p>
          </div>

          <div className="space-y-12 pt-12 border-t border-[#E0D7C6]/10">
            <div className="flex items-end justify-between">
              <div className="space-y-1">
                <p className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/20 font-bold">Acquisition Value</p>
                <p className="font-serif text-3xl md:text-5xl lg:text-6xl text-[#E0D7C6] italic">{formatPrice(product.price)}</p>
              </div>
              <div className="text-right">
                 <p className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/20 font-bold">Logistics</p>
                 <p className="text-[9px] md:text-[11px] text-[#E0D7C6]/60 uppercase tracking-widest leading-tight">Complimentary PH Transit</p>
              </div>
            </div>

            <button
              onClick={() => addItem({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                emoji: product.emoji,
                imageUrl: product.imageUrl
              })}
              className="w-full flex items-center justify-center gap-6 py-6 bg-white text-black text-[12px] font-bold uppercase tracking-[0.4em] hover:bg-[#E0D7C6] transition-all duration-700 shadow-[0_20px_50px_rgba(224,215,198,0.1)] group"
            >
              <ShoppingBag size={18} className="group-hover:scale-110 transition-transform" />
              Add to Collection
            </button>
          </div>
        </motion.div>
      </div>

      {/* Reviews Section */}
      <div className="mt-40 grid grid-cols-1 lg:grid-cols-3 gap-24">
        <div className="space-y-12">
          <div className="space-y-4">
            <span className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Studio Feedback</span>
            <h2 className="font-serif text-5xl text-[#E0D7C6]">Clinical Reviews.</h2>
            <p className="text-[#E0D7C6]/40 text-sm leading-relaxed uppercase tracking-wider">
              Verification from our members on the efficacy and sensory experience of {product.name}.
            </p>
          </div>

          <form onSubmit={handleAddReview} className="p-10 bg-white/5 border border-[#E0D7C6]/10 space-y-8">
            <div className="space-y-4">
              <label className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Rating Profile</label>
              <div className="flex gap-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="group"
                  >
                    <Star 
                      size={20} 
                      className={clsx(
                        "transition-all duration-300",
                        star <= rating ? "text-[#E0D7C6] fill-[#E0D7C6] scale-110" : "text-[#E0D7C6]/10 group-hover:text-[#E0D7C6]/30"
                      )} 
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Clinical Observation</label>
              <textarea
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                rows={4}
                className="w-full bg-black/40 border border-[#E0D7C6]/10 p-6 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-all uppercase tracking-widest placeholder:text-[#E0D7C6]/20 resize-none"
              />
            </div>

            <button
              disabled={submitting}
              className="w-full flex items-center justify-center gap-4 py-5 border border-[#E0D7C6]/20 text-[#E0D7C6] text-[10px] uppercase font-bold tracking-[0.4em] hover:bg-[#E0D7C6] hover:text-black transition-all duration-500 disabled:opacity-50"
            >
              <Send size={14} />
              {submitting ? 'Authenticating...' : 'Transmit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-12">
          {reviews.length === 0 ? (
            <div className="h-full flex items-center justify-center border border-dashed border-[#E0D7C6]/10 p-20">
              <div className="text-center space-y-4">
                <Star size={40} className="text-[#E0D7C6]/5 mx-auto" />
                <p className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/20 font-bold">No recorded observations yet.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {reviews.map((rev, idx) => (
                <motion.div 
                  key={rev.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-10 border border-[#E0D7C6]/5 bg-[#0D0D0D] space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 border border-[#E0D7C6]/20 flex items-center justify-center bg-white/5">
                        <User size={14} className="text-[#E0D7C6]/40" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold tracking-widest text-[#E0D7C6]">{rev.userName}</p>
                        <p className="text-[8px] uppercase tracking-[0.2em] text-[#E0D7C6]/20">{new Date(rev.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          size={10} 
                          className={clsx(i < rev.rating ? "text-[#E0D7C6] fill-[#E0D7C6]" : "text-[#E0D7C6]/10")} 
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-[#E0D7C6]/60 leading-relaxed tracking-wide uppercase">
                    {rev.comment}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
