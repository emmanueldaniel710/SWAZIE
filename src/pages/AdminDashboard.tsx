import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Users, Package, ShoppingCart, UserCheck, Search, ShieldAlert, MapPin, RefreshCcw, Plus, Trash2, Edit2, X, Image as ImageIcon, Settings as SettingsIcon, QrCode, Save } from 'lucide-react';
import { subscribeToAllUsers, type UserProfile } from '../services/authService';
import { subscribeToAllOrders, updateOrderStatus, type Order } from '../services/orderService';
import { subscribeToProducts, addProduct, updateProduct, deleteProduct, type Product } from '../services/productService';
import { getPaymentSettings, updatePaymentSettings, type PaymentSettings } from '../services/settingsService';
import { formatPrice } from '../lib/utils';
import { clsx } from 'clsx';

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tab, setTab] = useState<'users' | 'orders' | 'products' | 'settings'>('users');
  const [search, setSearch] = useState('');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    bankName: '',
    accountName: '',
    accountNumber: '',
    qrCodeUrl: ''
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    const unsubUsers = subscribeToAllUsers(setUsers);
    const unsubOrders = subscribeToAllOrders(setOrders);
    const unsubProducts = subscribeToProducts(setProducts);

    getPaymentSettings().then(settings => {
      if (settings) setPaymentSettings(settings);
    });

    return () => {
      unsubUsers();
      unsubOrders();
      unsubProducts();
    };
  }, []);

  const filteredUsers = users.filter(u => 
    u.displayName.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.location.toLowerCase().includes(search.toLowerCase())
  );

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(search.toLowerCase()) || 
    o.userName.toLowerCase().includes(search.toLowerCase())
  );

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateOrUpdateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const productData = {
      name: formData.get('name') as string,
      category: formData.get('category') as string,
      price: Number(formData.get('price')),
      oldPrice: formData.get('oldPrice') ? Number(formData.get('oldPrice')) : undefined,
      description: formData.get('description') as string,
      imageUrl: formData.get('imageUrl') as string,
      emoji: formData.get('emoji') as string || '✨',
      stars: 5,
      reviews: 0,
      featured: formData.get('featured') === 'on'
    };

    if (editingProduct) {
      await updateProduct(editingProduct.id, productData);
    } else {
      await addProduct(productData);
    }
    setIsAddingProduct(false);
    setEditingProduct(null);
  };

  const handleUpdateSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await updatePaymentSettings(paymentSettings);
      alert('Payment settings updated successfully');
    } catch (err) {
      console.error(err);
      alert('Failed to update settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-10 py-24 space-y-16 pb-40">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-12">
        <div className="space-y-4">
          <span className="text-[10px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">System Administration</span>
          <h1 className="font-serif text-5xl md:text-7xl text-[#E0D7C6]">Command Centre</h1>
          <p className="text-[#E0D7C6]/30 text-sm tracking-wide italic">Overseeing the growth of Swazie Beauty.</p>
        </div>
        
        <div className="flex flex-wrap bg-[#111111] p-1.5 border border-[#E0D7C6]/10 w-full md:w-auto">
          <button
            onClick={() => { setTab('users'); setSearch(''); }}
            className={clsx(
              "flex-1 md:flex-none px-6 md:px-10 py-3 text-[10px] uppercase tracking-[0.2em] font-bold transition-all flex items-center justify-center gap-3",
              tab === 'users' ? "bg-[#E0D7C6] text-black" : "text-[#E0D7C6]/40 hover:text-[#E0D7C6]"
            )}
          >
            <Users size={14} />
            Users
          </button>
          <button
            onClick={() => { setTab('orders'); setSearch(''); }}
            className={clsx(
              "flex-1 md:flex-none px-6 md:px-10 py-3 text-[10px] uppercase tracking-[0.2em] font-bold transition-all flex items-center justify-center gap-3",
              tab === 'orders' ? "bg-[#E0D7C6] text-black" : "text-[#E0D7C6]/40 hover:text-[#E0D7C6]"
            )}
          >
            <Package size={14} />
            Orders
          </button>
          <button
            onClick={() => { setTab('products'); setSearch(''); }}
            className={clsx(
              "flex-1 md:flex-none px-6 md:px-10 py-3 text-[10px] uppercase tracking-[0.2em] font-bold transition-all flex items-center justify-center gap-3",
              tab === 'products' ? "bg-[#E0D7C6] text-black" : "text-[#E0D7C6]/40 hover:text-[#E0D7C6]"
            )}
          >
            <ShoppingCart size={14} />
            Products
          </button>
          <button
            onClick={() => { setTab('settings'); setSearch(''); }}
            className={clsx(
              "flex-1 md:flex-none px-6 md:px-10 py-3 text-[10px] uppercase tracking-[0.2em] font-bold transition-all flex items-center justify-center gap-3",
              tab === 'settings' ? "bg-[#E0D7C6] text-black" : "text-[#E0D7C6]/40 hover:text-[#E0D7C6]"
            )}
          >
            <SettingsIcon size={14} />
            Settings
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { icon: Users, label: 'Active Users', value: users.length },
          { icon: ShoppingCart, label: 'Catalogue Items', value: products.length },
          { icon: RefreshCcw, label: 'Pending Orders', value: orders.filter(o => o.status === 'pending').length },
          { icon: Package, label: 'Successful Dispatch', value: orders.filter(o => o.status === 'delivered').length },
        ].map((stat, i) => (
          <div key={i} className="bg-[#0D0D0D] p-8 border border-[#E0D7C6]/10 space-y-4 group hover:border-[#E0D7C6]/40 transition-colors">
            <stat.icon className="text-[#E0D7C6]/40 group-hover:text-[#E0D7C6] transition-colors" size={20} />
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#E0D7C6]/30">{stat.label}</p>
              <p className="text-4xl font-serif text-[#E0D7C6] mt-2">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-8">
        {tab !== 'settings' && (
          <div className="flex items-center justify-between gap-6">
            <div className="relative flex-1">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E0D7C6]/30" size={16} />
              <input
                type="text"
                placeholder={tab === 'users' ? "Filter users by name or email..." : tab === 'orders' ? "Search orders by ID or customer..." : "Filter catalogue items..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-16 pr-8 py-5 bg-white/5 border border-[#E0D7C6]/10 rounded-none focus:outline-none focus:border-[#E0D7C6]/40 text-xs uppercase tracking-widest placeholder:text-[#E0D7C6]/20 text-[#E0D7C6]"
              />
            </div>
            {tab === 'products' && (
              <button 
                onClick={() => setIsAddingProduct(true)}
                className="px-10 py-5 bg-[#E0D7C6] text-black text-[10px] uppercase font-bold tracking-widest flex items-center gap-3 hover:bg-white transition-all"
              >
                <Plus size={16} />
                Infuse New Item
              </button>
            )}
          </div>
        )}

        {tab === 'settings' ? (
          <div className="max-w-2xl bg-[#0D0D0D] border border-[#E0D7C6]/10 p-12 space-y-10">
            <div className="space-y-2">
              <span className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Logistics Configuration</span>
              <h2 className="font-serif text-4xl text-[#E0D7C6]">Payment Gateway</h2>
              <p className="text-[#E0D7C6]/30 text-xs uppercase tracking-widest">Define the financial portals for studio transactions.</p>
            </div>

            <form onSubmit={handleUpdateSettings} className="space-y-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Bank Institution</label>
                  <input 
                    value={paymentSettings.bankName} 
                    onChange={e => setPaymentSettings({...paymentSettings, bankName: e.target.value})}
                    required 
                    className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors uppercase tracking-widest" 
                    placeholder="E.G. ACCESS BANK"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Account Holder Name</label>
                  <input 
                    value={paymentSettings.accountName} 
                    onChange={e => setPaymentSettings({...paymentSettings, accountName: e.target.value})}
                    required 
                    className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors uppercase tracking-widest" 
                    placeholder="E.G. SWAZIE BEAUTY STUDIO"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Account Number</label>
                  <input 
                    value={paymentSettings.accountNumber} 
                    onChange={e => setPaymentSettings({...paymentSettings, accountNumber: e.target.value})}
                    required 
                    className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors tracking-[0.4em]" 
                    placeholder="0000000000"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">QR Code Payment URL (Optional)</label>
                  <div className="relative">
                    <QrCode className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E0D7C6]/30" size={16} />
                    <input 
                      value={paymentSettings.qrCodeUrl} 
                      onChange={e => setPaymentSettings({...paymentSettings, qrCodeUrl: e.target.value})}
                      className="w-full bg-white/5 border border-[#E0D7C6]/10 pl-16 pr-8 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors" 
                      placeholder="https://paystack.com/..."
                    />
                  </div>
                </div>

                {paymentSettings.qrCodeUrl && (
                  <div className="space-y-4 pt-4 border-t border-[#E0D7C6]/5">
                    <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Live QR Preview</label>
                    <div className="w-40 h-40 bg-white p-4 mx-auto md:mx-0">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(paymentSettings.qrCodeUrl)}`} 
                        alt="QR Preview" 
                        className="w-full h-full"
                      />
                    </div>
                    <p className="text-[9px] text-[#E0D7C6]/30 uppercase italic">This is how the scan terminal will appear to users in the sanctuary.</p>
                  </div>
                )}
              </div>

              <button 
                type="submit"
                disabled={isSavingSettings}
                className="w-full py-6 bg-[#E0D7C6] text-black text-[11px] font-bold uppercase tracking-[0.4em] hover:bg-white transition-all disabled:opacity-50 flex items-center justify-center gap-3"
              >
                <Save size={16} />
                {isSavingSettings ? 'Synchronizing Archive...' : 'Verify & Save Changes'}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-[#0D0D0D] border border-[#E0D7C6]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#111111] text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40 border-b border-[#E0D7C6]/10">
                  {tab === 'users' ? (
                    <>
                      <th className="px-10 py-6 font-bold">User</th>
                      <th className="px-10 py-6 font-bold">Location</th>
                      <th className="px-10 py-6 font-bold">Joined</th>
                      <th className="px-10 py-6 font-bold">Role</th>
                    </>
                  ) : tab === 'orders' ? (
                    <>
                      <th className="px-10 py-6 font-bold">Order ID</th>
                      <th className="px-10 py-6 font-bold">Customer</th>
                      <th className="px-10 py-6 font-bold">Contact</th>
                      <th className="px-10 py-6 font-bold">Total</th>
                      <th className="px-10 py-6 font-bold">Status</th>
                      <th className="px-10 py-6 font-bold">Update</th>
                    </>
                  ) : (
                    <>
                      <th className="px-10 py-6 font-bold">Product</th>
                      <th className="px-10 py-6 font-bold">Category</th>
                      <th className="px-10 py-6 font-bold">Price</th>
                      <th className="px-10 py-6 font-bold">Featured</th>
                      <th className="px-10 py-6 font-bold text-right">Actions</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0D7C6]/5">
                {tab === 'users' ? (
                  filteredUsers.map(userprofile => (
                    <tr key={userprofile.uid} className="hover:bg-white/5 transition-colors group">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 border border-[#E0D7C6]/20 flex items-center justify-center font-serif text-[#E0D7C6] group-hover:bg-[#E0D7C6] group-hover:text-black transition-all">
                            {userprofile.displayName?.[0] || '?'}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#E0D7C6] uppercase tracking-wider">{userprofile.displayName}</p>
                            <p className="text-[10px] text-[#E0D7C6]/40">{userprofile.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-6 text-[11px] text-[#E0D7C6]/60 flex items-center gap-2">
                        <MapPin size={12} className="opacity-40" />
                        {userprofile.location || 'Undisclosed'}
                      </td>
                      <td className="px-10 py-6 text-[10px] text-[#E0D7C6]/40 uppercase tracking-widest">
                        {new Date(userprofile.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-10 py-6">
                        <span className={clsx(
                          "text-[9px] font-bold uppercase tracking-widest px-3 py-1 border",
                          userprofile.role === 'admin' ? "border-red-500/40 text-red-400 bg-red-400/5" : "border-green-500/40 text-green-400 bg-green-400/5"
                        )}>
                          {userprofile.role}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : tab === 'orders' ? (
                  filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-10 py-6 font-mono text-[9px] text-[#E0D7C6]/40">{order.id}</td>
                      <td className="px-10 py-6">
                        <p className="text-xs font-bold text-[#E0D7C6] uppercase tracking-wider">{order.userName}</p>
                        <p className="text-[10px] text-[#E0D7C6]/40 italic">{order.location}</p>
                        <div className="flex gap-1 mt-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="w-4 h-4 rounded-full border border-[#E0D7C6]/20 bg-white/5 flex items-center justify-center text-[8px]" title={item.name}>
                              {item.emoji}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-10 py-6 text-[10px] text-[#E0D7C6]/60 font-bold uppercase tracking-widest">
                        {order.phone}
                      </td>
                      <td className="px-10 py-6 font-serif text-lg text-[#E0D7C6] italic">{formatPrice(order.total)}</td>
                      <td className="px-10 py-6">
                        <span className={clsx(
                          "text-[9px] font-bold uppercase tracking-widest px-3 py-1 border",
                          order.status === 'pending' && "border-amber-500/40 text-amber-400 bg-amber-400/5",
                          order.status === 'processing' && "border-blue-500/40 text-blue-400 bg-blue-400/5",
                          order.status === 'shipped' && "border-[#E0D7C6]/40 text-[#E0D7C6] bg-[#E0D7C6]/5",
                          order.status === 'delivered' && "border-green-500/40 text-green-400 bg-green-400/5",
                          order.status === 'cancelled' && "border-red-500/40 text-red-400 bg-red-400/5",
                        )}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-10 py-6">
                        <select 
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                          className="text-[10px] uppercase tracking-widest bg-[#111111] border border-[#E0D7C6]/10 text-[#E0D7C6] px-4 py-2 outline-none focus:border-[#E0D7C6]/40 transition-colors"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  filteredProducts.map(product => (
                    <tr key={product.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-14 border border-[#E0D7C6]/20 bg-white/5 flex items-center justify-center overflow-hidden">
                            {product.imageUrl ? (
                              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-2xl">{product.emoji}</span>
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#E0D7C6] uppercase tracking-wider">{product.name}</p>
                            <p className="text-[10px] text-[#E0D7C6]/30 line-clamp-1 max-w-xs">{product.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-6 text-[10px] uppercase tracking-widest text-[#E0D7C6]/60">
                        {product.category}
                      </td>
                      <td className="px-10 py-6 font-serif text-[#E0D7C6]">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-10 py-6">
                        <span className={clsx(
                          "text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border",
                          product.featured ? "border-[#E0D7C6] text-[#E0D7C6] bg-[#E0D7C6]/10" : "border-[#E0D7C6]/20 text-[#E0D7C6]/20"
                        )}>
                          {product.featured ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-10 py-6 text-right">
                        <div className="flex items-center justify-end gap-4">
                          <button 
                            onClick={() => { setEditingProduct(product); setIsAddingProduct(true); }}
                            className="text-[#E0D7C6]/40 hover:text-[#E0D7C6] transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => deleteProduct(product.id)}
                            className="text-red-500/40 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {(tab === 'users' ? filteredUsers : tab === 'orders' ? filteredOrders : filteredProducts).length === 0 && (
            <div className="py-32 text-center text-[#E0D7C6]/20 uppercase tracking-[0.4em] text-xs">
              No matching archives detected.
            </div>
          )}
        </div>
        )}
      </div>

      {/* Product Modal */}
      {isAddingProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl bg-[#0D0D0D] border border-[#E0D7C6]/20 p-12 space-y-10 relative overflow-y-auto max-h-[90vh]"
          >
            <button 
              onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }}
              className="absolute top-8 right-8 text-[#E0D7C6]/40 hover:text-[#E0D7C6]"
            >
              <X size={24} />
            </button>

            <div className="space-y-2">
              <span className="text-[9px] uppercase tracking-[0.4em] text-[#E0D7C6]/40">Catalogue Management</span>
              <h2 className="font-serif text-4xl text-[#E0D7C6]">{editingProduct ? 'Update Essence' : 'Infuse New Essence'}</h2>
            </div>

            <form onSubmit={handleCreateOrUpdateProduct} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Product Name</label>
                  <input name="name" defaultValue={editingProduct?.name} required className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors" />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Category</label>
                  <select name="category" defaultValue={editingProduct?.category} required className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors appearance-none">
                    <option value="Serum">Serum</option>
                    <option value="Moisturiser">Moisturiser</option>
                    <option value="Cleanser">Cleanser</option>
                    <option value="Sunscreen">Sunscreen</option>
                    <option value="Toner">Toner</option>
                    <option value="Mask">Mask</option>
                    <option value="Collection">Collection</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Price (₦)</label>
                  <input name="price" type="number" defaultValue={editingProduct?.price} required className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors" />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Old Price (Optional)</label>
                  <input name="oldPrice" type="number" defaultValue={editingProduct?.oldPrice} className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Image URL</label>
                  <div className="relative">
                    <ImageIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E0D7C6]/30" size={16} />
                    <input name="imageUrl" defaultValue={editingProduct?.imageUrl} className="w-full bg-white/5 border border-[#E0D7C6]/10 pl-16 pr-8 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Emoji Placeholder</label>
                  <input name="emoji" defaultValue={editingProduct?.emoji} className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors" />
                </div>
                <div className="flex items-center gap-4 pt-6">
                  <input name="featured" id="featured" type="checkbox" defaultChecked={editingProduct?.featured} className="w-5 h-5 accent-[#E0D7C6]" />
                  <label htmlFor="featured" className="text-[10px] uppercase tracking-widest text-[#E0D7C6]/60 font-bold">Featured in Showcase</label>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-[9px] uppercase tracking-widest text-[#E0D7C6]/40 font-bold ml-1">Description</label>
                  <textarea name="description" defaultValue={editingProduct?.description} required rows={3} className="w-full bg-white/5 border border-[#E0D7C6]/10 px-6 py-4 text-xs text-[#E0D7C6] outline-none focus:border-[#E0D7C6]/40 transition-colors resize-none" />
                </div>
              </div>
              <button 
                type="submit"
                className="w-full py-6 bg-[#E0D7C6] text-black text-[11px] font-bold uppercase tracking-[0.4em] hover:bg-white transition-all mt-4"
              >
                {editingProduct ? 'Commit Changes' : 'Confirm Infusion'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
