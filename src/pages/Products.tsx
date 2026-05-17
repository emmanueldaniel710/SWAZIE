import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Filter } from 'lucide-react';
import ProductCard from '../components/products/ProductCard';
import { getProducts, type Product } from '../services/productService';

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Serum', 'Moisturiser', 'Cleanser', 'Sunscreen', 'Face Mask'];

  useEffect(() => {
    async function load() {
      const data = await getProducts();
      setProducts(data);
      setFilteredProducts(data);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    let filtered = products;
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredProducts(filtered);
  }, [selectedCategory, searchQuery, products]);

  return (
    <div className="max-w-7xl mx-auto px-10 py-24 space-y-20 pb-40">
      <div className="space-y-6 max-w-2xl">
        <h1 className="font-serif text-4xl md:text-7xl text-[#E0D7C6]">Elevate Your Routine</h1>
        <p className="text-[#E0D7C6]/50 leading-relaxed tracking-wide text-xs md:text-sm">
          Explore our collection of premium skincare curated for your unique skin needs. 
          Science-backed, nature-derived, and PH-delivery ready.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 sticky top-[80px] z-30 bg-[#0A0A0A]/80 backdrop-blur-md py-6 -mx-10 px-10 border-b border-[#E0D7C6]/10">
        <div className="relative flex-1">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E0D7C6]/30" size={16} />
          <input
            type="text"
            placeholder="Search our collection..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-14 pr-8 py-4 bg-white/5 border border-[#E0D7C6]/10 rounded-none focus:outline-none focus:border-[#E0D7C6]/40 transition-colors text-xs uppercase tracking-widest placeholder:text-[#E0D7C6]/20"
          />
        </div>
        
        <div className="flex gap-4 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-bold whitespace-nowrap transition-all border ${
                selectedCategory === cat 
                  ? 'bg-[#E0D7C6] text-black border-[#E0D7C6]' 
                  : 'bg-transparent text-[#E0D7C6]/40 border-[#E0D7C6]/10 hover:border-[#E0D7C6]/40 hover:text-[#E0D7C6]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-[400px] bg-white border border-[#e2d5c8] rounded-[2rem] animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-24 text-center space-y-4">
          <p className="text-xl font-medium text-[#c9956a]">No products found for your search</p>
          <button 
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
            className="text-[#b5705a] font-bold underline underline-offset-4"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
