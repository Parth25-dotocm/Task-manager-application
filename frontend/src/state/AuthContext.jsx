import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("ttm_token");
    if (!token) {
      setBooting(false);
      return;
    }
    authApi.me()
      .then(({ user: me }) => setUser(me))
      .catch(() => localStorage.removeItem("ttm_token"))
      .finally(() => setBooting(false));
  }, []);

  const value = useMemo(() => ({
    user,
    booting,
    isAdmin: user?.role === "ADMIN",
    async login(payload) {
      const data = await authApi.login(payload);
      localStorage.setItem("ttm_token", data.token);
      setUser(data.user);
    },
    async signup(payload) {
      const data = await authApi.signup(payload);
      localStorage.setItem("ttm_token", data.token);
      setUser(data.user);
    },
    logout() {
      localStorage.removeItem("ttm_token");
      setUser(null);
    }
  }), [user, booting]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
