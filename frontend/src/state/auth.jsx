import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

function readStored() {
  const token = localStorage.getItem("agromart_token") || "";
  const userRaw = localStorage.getItem("agromart_user") || "";
  try {
    const user = userRaw ? JSON.parse(userRaw) : null;
    return { token, user };
  } catch {
    return { token, user: null };
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStored().token);
  const [user, setUser] = useState(readStored().user);
  const [loading, setLoading] = useState(Boolean(token) && !user);

  useEffect(() => {
    if (!token) return;
    if (user) return;
    let mounted = true;
    setLoading(true);
    api
      .get("/api/me")
      .then((res) => {
        if (!mounted) return;
        setUser(res.data.user);
        localStorage.setItem("agromart_user", JSON.stringify(res.data.user));
      })
      .catch(() => {
        if (!mounted) return;
        setToken("");
        setUser(null);
        localStorage.removeItem("agromart_token");
        localStorage.removeItem("agromart_user");
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [token, user]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthed: Boolean(token),
      login: ({ token: t, user: u }) => {
        setToken(t);
        setUser(u);
        localStorage.setItem("agromart_token", t);
        localStorage.setItem("agromart_user", JSON.stringify(u));
      },
      logout: () => {
        setToken("");
        setUser(null);
        localStorage.removeItem("agromart_token");
        localStorage.removeItem("agromart_user");
      }
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

