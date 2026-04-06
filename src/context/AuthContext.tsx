import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { UserInfo, AuthModalType } from '../types';
import { getMe, logout as logoutApi } from '../api/authApi';

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  login: (token: string, refreshToken?: string) => Promise<void>;
  logout: () => void;
  modalType: AuthModalType;
  openModal: (type: AuthModalType) => void;
  closeModal: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [modalType, setModalType] = useState<AuthModalType>(null);

  const mapMeToUser = (me: { userId: string; username: string; email: string; fullName: string; phone?: string }): UserInfo => ({
    id: me.userId,
    username: me.username,
    email: me.email,
    fullName: me.fullName,
    phone: me.phone,
  });

  useEffect(() => {
    const bootstrapAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setUser(null);
        return;
      }

      try {
        const res = await getMe();
        const profile = mapMeToUser(res.data.data);
        setUser(profile);
        localStorage.setItem('user', JSON.stringify(profile));
      } catch {
        setUser(null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
      }
    };

    bootstrapAuth();
  }, []);

  const login = async (token: string, refreshToken?: string) => {
    localStorage.setItem('access_token', token);
    if (refreshToken) localStorage.setItem('refresh_token', refreshToken);

    try {
      const res = await getMe();
      const profile = mapMeToUser(res.data.data);
      setUser(profile);
      localStorage.setItem('user', JSON.stringify(profile));
    } catch {
      // Fallback for temporary API issues after login.
      const stored = localStorage.getItem('user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          setUser(null);
        }
      }
    }
  };

  const logout = async () => {
    try { await logoutApi(); } catch {}
    setUser(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
  };

  const openModal = (type: AuthModalType) => setModalType(type);
  const closeModal = () => setModalType(null);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      logout,
      modalType,
      openModal,
      closeModal,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
