import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { TOKEN_KEY } from "../api/client";
import { getProfile } from "../api/endpoints";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const saveToken = useCallback((t) => {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    setToken(t);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    const res = await getProfile();
    const u = res?.data?.user ?? res?.data;
    setUser(u);
    return u;
  }, []);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    setLoading(true);
    refreshUser().catch(() => {}).finally(() => setLoading(false));
  }, [token, refreshUser]);

  useEffect(() => {
    const onExpired = () => { logout(); toast.error("Your session expired. Please sign in again."); };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ token, user, loading, saveToken, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
