import React, { createContext, useContext, useState, useEffect } from 'react';
import { type User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { subscribeToProfile, type UserProfile, logout as firebaseLogout } from '../services/authService';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdminOverride: boolean;
  setIsAdminOverride: (val: boolean) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdminOverride, setIsAdminOverride] = useState(() => {
    return localStorage.getItem('swazie_admin_access') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('swazie_admin_access', isAdminOverride ? 'true' : 'false');
  }, [isAdminOverride]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (user) {
      const unsubscribeProfile = subscribeToProfile(user.uid, (p) => {
        setProfile(p);
        setLoading(false);
      });
      return () => unsubscribeProfile();
    }
  }, [user]);

  const logout = async () => {
    await firebaseLogout();
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdminOverride, setIsAdminOverride, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
