
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import API from "../config/app.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accountStatus, setAccountStatus] = useState(null);
  const [accessType, setAccessType] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/auth/me`, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setUser(null);
        setAccountStatus(null);
        setAccessType(null);
        return null;
      }

      setUser(data.user || null);
      setAccountStatus(data.accountStatus || null);
      setAccessType(data.accessType || null);

      return data;
    } catch (error) {
      console.error("Session check failed:", error);

      setUser(null);
      setAccountStatus(null);
      setAccessType(null);

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAuth = useCallback((data) => {
    setUser(data.user || null);
    setAccountStatus(data.accountStatus || null);
    setAccessType(data.accessType || null);
  }, []);

  const clearAuth = useCallback(() => {
    setUser(null);
    setAccountStatus(null);
    setAccessType(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      const response = await fetch(`${API}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      clearAuth();
      return true;
    } catch (error) {
      throw error;
    }
  }, [clearAuth]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const value = {
    user,
    accountStatus,
    accessType,
    loading,

    isAuthenticated: Boolean(user),
    isApplicant: accessType === "applicant",
    isMember: accessType === "member",

    checkAuth,
    updateAuth,
    clearAuth,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
};
