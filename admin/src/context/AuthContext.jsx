
import React, { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser, adminLogout } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const admin = await getCurrentUser();
        setUser(admin);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, []);

  const logout = async () => {
    try {
      await adminLogout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
