import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles, ShieldCheck, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard';
import { getProducts, seedProducts, type Product } from '../services/productService';

const SAMPLE_PRODUCTS: Product[] = [
  { id: '1', name: 'Radiance Botanical Essence', category: 'Serum', price: 9500, oldPrice: 12500, description: 'High-potency botanical essence with 15% Pure Vitamin C & marine bio-actives. Designed for extreme luminosity.', emoji: '✨', imageUrl: '/src/assets/images/premium_essence_skincare_1778989549418.png', stars: 5, reviews: 142, featured: true },
  { id: '2', name: 'Silken Barrier Moisturiser', category: 'Moisturiser', price: 8200, description: 'Deep barrier restoration with silken ceramides and hyaluronic acid. Adaptive hydration for tropical climates.', emoji: '🌿', imageUrl: '/src/assets/images/luxury_moisturiser_jar_1778989568046.png', stars: 5, reviews: 98, featured: true },
  { id: '3', name: 'Mineral Shield SPF 50', category: 'Sunscreen', price: 11000, description: 'Medical-grade mineral sunscreen with an invisible finish. Broad-spectrum protection perfected for the Nigerian sun.', emoji: '☀️', imageUrl: '/src/assets/images/mineral_spf_shield_1778989603400.png', stars: 5, reviews: 215, featured: true },
  { id: '4', name: 'Golden Verity Cleansing Oil', category: 'Cleanser', price: 6500, oldPrice: 7500, description: 'Pure golden botanical oil cleanser. Gently dissolves impurities while nourishing the lipid barrier.', emoji: '🌸', imageUrl: '/src/assets/images/skincare_cleansing_oil_1778989584188.png', stars: 5, reviews: 67, featured: true },
  { id: '5', name: 'Ritual Restoration Set', category: 'Collection', price: 28000, oldPrice: 32000, description: 'The complete Swazie experience. A curated trio of our bestsellers for a full morning-to-night restoration.', emoji: '🛀', imageUrl: '/src/assets/images/skincare_routine_set_1778990694883.png', stars: 5, reviews: 45, featured: true },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        let data = await getProducts();
        if (data.length === 0) {
          await seedProducts(SAMPLE_PRODUCTS);
          data = await getProducts();
        }
        setProducts(data);
      } catch (error) {
        console.error("Error loading products:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-40 pb-40">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center overflow-hidden bg-[#0A0A0A]">
        <div className="absolute inset-0 z-0">
          <img 
            src="/src/assets/images/skincare_masterpiece_luxury_set_1778984436566.png" 
            alt="Swazie Beauty Masterpiece" 
            className="w-full h-full object-cover opacity-40 grayscale contrast-[1.1]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/40 to-transparent" />
        </div>

        <div className="relative z-10 max-w-[100rem] mx-auto px-10 md:px-24 w-full">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="max-w-2xl space-y-10"
          >
            <div className="inline-flex items-center gap-3 text-[#E0D7C6]/60 text-[10px] uppercase tracking-[0.5em] font-bold">
              <Sparkles size={14} className="text-[#E0D7C6]" />
              New Collection / 2025
            </div>
            
            <h1 className="font-serif text-5xl md:text-7xl lg:text-9xl text-[#E0D7C6] leading-[0.9] font-medium tracking-tighter">
              Radiance <br /><span className="italic opacity-80 pl-4 md:pl-8">Botanical</span><br /> Essence
            </h1>
            
            <p className="text-sm text-[#E0D7C6]/50 max-w-sm leading-relaxed tracking-wide">
              Harnessing the restorative power of marine botanicals for an ageless, luminous complexion. Perfected for the Port Harcourt climate.
            </p>

            <div className="flex flex-wrap gap-6 pt-6">
              <Link 
                to="/products"
                className="px-12 py-5 bg-[#E0D7C6] text-black text-xs uppercase font-bold tracking-[0.2em] hover:bg-white transition-all transform hover:-translate-y-1"
              >
                Shop the Collection
              </Link>
              <div className="flex flex-col justify-center">
                <span className="text-lg font-serif italic text-[#E0D7C6]">Starting at ₦4,500</span>
                <span className="text-[10px] text-[#E0D7C6]/40 uppercase tracking-widest">Free local shipping</span>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-12 right-12 z-10 hidden md:flex gap-16 items-end opacity-20 text-[10px] uppercase tracking-[0.3em] font-medium">
          <span>01 / Surface Prep</span>
          <span>02 / Deep Hydration</span>
          <span>03 / Seal & Protect</span>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-20">
          <div className="space-y-6">
            <span className="text-[#E0D7C6]/40 text-[10px] font-bold uppercase tracking-[0.4em]">Curated Essentials</span>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-7xl text-[#E0D7C6] tracking-tight">The Bestsellers</h2>
          </div>
          <Link to="/products" className="group flex items-center gap-3 text-[#E0D7C6] text-xs font-bold uppercase tracking-widest border-b border-[#E0D7C6]/20 pb-2 hover:border-[#E0D7C6] transition-all">
            Explore All
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[4/5] bg-[#0D0D0D] border border-[#E0D7C6]/10 animate-pulse" />
            ))
          ) : (
            products.filter(p => p.featured).map(product => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-[#080808] border-y border-[#E0D7C6]/10 py-32 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#E0D7C6] rounded-full blur-[120px]" />
        </div>
        
        <div className="max-w-7xl mx-auto px-10 grid grid-cols-1 md:grid-cols-3 gap-24 relative z-10">
          <div className="space-y-6 text-center group">
            <div className="w-12 h-12 border border-[#E0D7C6]/20 rounded-full flex items-center justify-center mx-auto text-[#E0D7C6] group-hover:bg-[#E0D7C6] group-hover:text-black transition-all duration-500">
              <MapPin size={24} />
            </div>
            <h3 className="font-serif text-3xl text-[#E0D7C6]">PH Fast Track</h3>
            <p className="text-[11px] text-[#E0D7C6]/40 max-w-[200px] mx-auto leading-relaxed uppercase tracking-widest">
              Direct delivery from our studio to your door in hours.
            </p>
          </div>
          <div className="space-y-6 text-center group">
            <div className="w-12 h-12 border border-[#E0D7C6]/20 rounded-full flex items-center justify-center mx-auto text-[#E0D7C6] group-hover:bg-[#E0D7C6] group-hover:text-black transition-all duration-500">
              <ShieldCheck size={24} />
            </div>
            <h3 className="font-serif text-3xl text-[#E0D7C6]">Pure Potency</h3>
            <p className="text-[11px] text-[#E0D7C6]/40 max-w-[200px] mx-auto leading-relaxed uppercase tracking-widest">
              Clinically verified bio-actives for melanin-rich skin.
            </p>
          </div>
          <div className="space-y-6 text-center group">
            <div className="w-12 h-12 border border-[#E0D7C6]/20 rounded-full flex items-center justify-center mx-auto text-[#E0D7C6] group-hover:bg-[#E0D7C6] group-hover:text-black transition-all duration-500">
              <Sparkles size={24} />
            </div>
            <h3 className="font-serif text-3xl text-[#E0D7C6]">Eco-Friendly</h3>
            <p className="text-[11px] text-[#E0D7C6]/40 max-w-[200px] mx-auto leading-relaxed uppercase tracking-widest">
              Cruelty-free formulations that respect your skin and nature.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
