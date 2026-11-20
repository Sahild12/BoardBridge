import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { authApi } from "../api/authApi";
import { getToken, setToken } from "../api/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // RESTORE SESSION ON REFRESH
  // If a token exists, validate it against the
  // server and load the real user record.
  // ==========================================

  useEffect(() => {
    async function restoreSession() {
      const token = getToken();

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await authApi.getMe();
        setUser(res.data.user);
      } catch {
        // token invalid/expired
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  // ==========================================
  // LOGIN
  // ==========================================

  const login = async (email, password) => {
    try {
      const res = await authApi.login({ email, password });
      setUser(res.data.user);
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  // ==========================================
  // REGISTER
  // ==========================================

  const register = async (name, email, password, extra = {}) => {
    try {
      const res = await authApi.register({ name, email, password, ...extra });
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    authApi.logout();
    setUser(null);
  };

  // ==========================================
  // REFRESH (after profile update, etc.)
  // ==========================================

  const refreshUser = async () => {
    try {
      const res = await authApi.getMe();
      setUser(res.data.user);
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, setUser, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
