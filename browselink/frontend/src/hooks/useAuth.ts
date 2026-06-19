import { useState, useEffect, useCallback } from "react";
import type { User } from "../types";
import { auth } from "../api/client";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    const token = auth.getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await auth.me();
      setUser(res.user);
    } catch {
      auth.removeToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (username: string, password: string) => {
    setError(null);
    try {
      const res = await auth.login(username, password);
      auth.setToken(res.token);
      setUser(res.user);
      return res.user;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      throw err;
    }
  };

  const register = async (username: string, password: string) => {
    setError(null);
    try {
      const res = await auth.register(username, password);
      auth.setToken(res.token);
      setUser(res.user);
      return res.user;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Registration failed";
      setError(message);
      throw err;
    }
  };

  const logout = () => {
    auth.removeToken();
    setUser(null);
  };

  return { user, loading, error, login, register, logout };
}
