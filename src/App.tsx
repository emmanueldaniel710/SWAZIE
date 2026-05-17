/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/layout/Navbar';
import CartDrawer from './components/cart/CartDrawer';
import Home from './pages/Home';
import Login from './pages/Login';
import Products from './pages/Products';
import TrackOrder from './pages/TrackOrder';
import AdminDashboard from './pages/AdminDashboard';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import ProductDetails from './pages/ProductDetails';

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const { user, profile, loading, isAdminOverride } = useAuth();
  
  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#fdf9f4]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#b5705a]"></div>
    </div>
  );
  
  if (adminOnly) {
    if (isAdminOverride || profile?.role === 'admin') return <>{children}</>;
    return <Navigate to="/" />;
  }

  if (!user) return <Navigate to="/login" />;
  
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AuthWrapper />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

function AuthWrapper() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-[#0A0A0A]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#E0D7C6]"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] font-sans selection:bg-[#E0D7C6]/20 selection:text-[#E0D7C6]">
      {user && (
        <>
          <Navbar />
          <CartDrawer />
        </>
      )}
      <main className={!user ? "h-screen overflow-hidden" : ""}>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } />
          <Route path="/products" element={
            <ProtectedRoute>
              <Products />
            </ProtectedRoute>
          } />
          <Route path="/product/:id" element={
            <ProtectedRoute>
              <ProductDetails />
            </ProtectedRoute>
          } />
          <Route path="/track" element={
            <ProtectedRoute>
              <TrackOrder />
            </ProtectedRoute>
          } />
          <Route path="/checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to={user ? "/" : "/login"} />} />
        </Routes>
      </main>
      {user && (
        <footer className="h-20 bg-[#111111] px-10 flex items-center justify-between text-[9px] uppercase tracking-[0.2em] opacity-40 border-t border-white/5">
          <div className="flex gap-8">
            <span>Sustainable Sourcing</span>
            <span>Clinical Results</span>
            <span>Vegan Certified</span>
          </div>
          <div className="hidden md:block">© 2025 Swazie Beauty — All Rights Reserved</div>
        </footer>
      )}
    </div>
  );
}

