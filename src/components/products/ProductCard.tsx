import React from 'react';
import { motion } from 'motion/react';
import { Star, Plus, ShoppingBag, Eye } from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { useCart } from '../../context/CartContext';
import { type Product } from '../../services/productService';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
  key?: React.Key;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group bg-[#0D0D0D] border border-[#E0D7C6]/10 overflow-hidden hover:border-[#E0D7C6]/30 hover:bg-[#111111] transition-all duration-500"
    >
      <Link to={`/product/${product.id}`} className="block relative">
        <div className="aspect-[4/5] bg-gradient-to-b from-[#1A1A1A] to-[#0D0D0D] relative flex items-center justify-center overflow-hidden border-b border-[#E0D7C6]/5 group">
          {product.imageUrl ? (
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="text-7xl group-hover:scale-110 transition-transform duration-700 ease-out z-10 drop-shadow-[0_0_20px_rgba(224,215,198,0.1)]">
              {product.emoji}
            </div>
          )}
          
          <div className="absolute inset-0 bg-[#0A0A0A]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center z-20">
            <div className="flex items-center gap-3 text-[#E0D7C6] text-[9px] uppercase tracking-[0.4em] font-bold border border-[#E0D7C6]/20 px-8 py-3 bg-black/40 backdrop-blur-sm">
              <Eye size={14} />
              Inspect
            </div>
          </div>
          
          {/* Decorative flair */}
          <div className="absolute top-[-20%] right-[-20%] w-64 h-64 bg-[#E0D7C6]/5 rounded-full blur-[80px] group-hover:scale-150 transition-transform duration-1000" />
          
          {product.featured && (
            <span className="absolute top-6 left-6 text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 font-bold z-20">
              Bestseller
            </span>
          )}
        </div>
      </Link>

      <div className="p-8 space-y-6">
        <div className="space-y-1">
          <p className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 font-bold">{product.category}</p>
          <h3 className="font-serif text-2xl text-[#E0D7C6] leading-tight group-hover:italic transition-all">
            {product.name}
          </h3>
        </div>

        <p className="text-[11px] text-[#E0D7C6]/60 leading-relaxed line-clamp-2 min-h-[2.5rem]">
          {product.description}
        </p>

        <div className="flex items-center justify-between pt-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-serif italic text-[#E0D7C6]">{formatPrice(product.price)}</span>
            <span className="text-[8px] uppercase tracking-widest text-[#E0D7C6]/30">Free PH Shipping</span>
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
            className="px-6 py-2 border border-[#E0D7C6]/40 text-[10px] uppercase tracking-widest text-[#E0D7C6] hover:bg-[#E0D7C6] hover:text-black transition-colors"
          >
            Add to Bag
          </button>
        </div>
      </div>
    </motion.div>
  );
}
