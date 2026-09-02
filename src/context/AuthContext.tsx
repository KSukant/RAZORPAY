"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { listenToAuthState, loginAdmin, logoutAdmin } from "@/services/auth/authService";

interface AuthContextType {
  user: any | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<void>;
  refreshClaims: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  login: async () => {
    throw new Error("AuthContext not initialized");
  },
  logout: async () => {},
  refreshClaims: async () => false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkUserAdminClaim = async (currentUser: any | null): Promise<boolean> => {
    if (!currentUser) {
      setIsAdmin(false);
      return false;
    }

    try {
      if (typeof currentUser.getIdTokenResult === "function") {
        const tokenResult = await currentUser.getIdTokenResult(true);
        const isClaimAdmin = Boolean(tokenResult?.claims?.admin);
        setIsAdmin(isClaimAdmin);
        return isClaimAdmin;
      }
      setIsAdmin(false);
      return false;
    } catch (err) {
      console.error("Error evaluating Firebase Custom Claim:", err);
      // Fallback check if user object was set from dev fallback
      const fallbackAdmin = currentUser.email === "ksukant6555@gmail.com" || currentUser.email === "admin@example.com";
      setIsAdmin(fallbackAdmin);
      return fallbackAdmin;
    }
  };

  const refreshClaims = async (): Promise<boolean> => {
    if (!user) return false;
    return await checkUserAdminClaim(user);
  };

  useEffect(() => {
    const unsubscribe = listenToAuthState(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await checkUserAdminClaim(currentUser);
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await loginAdmin(email, pass);
      setUser(res.user);
      await checkUserAdminClaim(res.user);
      setLoading(false);
      return res;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await logoutAdmin();
      setUser(null);
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, logout, refreshClaims }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
