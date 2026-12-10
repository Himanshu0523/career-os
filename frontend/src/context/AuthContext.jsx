import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./useAuth";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  refreshAccessToken,
  clearAuthentication,
} from "../services/authService";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    try {
      const data = await getCurrentUser();
      setUser(data);
      return data;
    } catch (error) {
      setUser(null);
      throw error;
    }
  }, []);

  const login = async (credentials) => {
    await loginUser(credentials);
    return loadCurrentUser();
  };

  const register = async (userData) => {
    return registerUser(userData);
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      clearAuthentication();
      setUser(null);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await refreshAccessToken();
        await loadCurrentUser();
      } catch {
        clearAuthentication();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [loadCurrentUser]);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    refreshUser: loadCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
