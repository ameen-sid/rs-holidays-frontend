"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  AuthUser,
  LoginPayload,
  SignupPayload,
  authApi,
  getStoredToken,
  getStoredUser,
} from "../services/api";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<{ success: boolean; message: string; user?: AuthUser }>;
  signup: (payload: SignupPayload) => Promise<{ success: boolean; message: string; data?: AuthUser }>;
  logout: () => void;
  verifyEmail: (token: string) => Promise<{ success: boolean; message: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize from localStorage on client mount & clear stale/unnecessary keys
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const unnecessaryKeys = [
          "worldTravelCustomLocations_v1",
          "rs_currency",
        ];
        unnecessaryKeys.forEach((k) => localStorage.removeItem(k));
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const key = localStorage.key(i);
          if (key && key.startsWith("rs_holidays_profile_extra_")) {
            localStorage.removeItem(key);
          }
        }
      }

      const storedToken = getStoredToken();
      const storedUser = getStoredUser();

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);
        // Validate live session against backend; clear if expired/revoked
        authApi
          .getMe()
          .then((res) => {
            if (res.user) {
              setUser(res.user);
            }
          })
          .catch((err: unknown) => {
            const status = (err as { statusCode?: number })?.statusCode;
            if (status === 401 || status === 403) {
              setUser(null);
              setToken(null);
            }
          });
      }
    } catch (err) {
      console.error("Error reading stored authentication:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Keep live logged-in presence synced with backend for admin panel Users view
  useEffect(() => {
    if (!token || !user) return;
    authApi.heartbeat();
    const interval = setInterval(() => {
      authApi.heartbeat();
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [token, user]);

  const login = async (payload: LoginPayload) => {
    setIsLoading(true);
    try {
      const res = await authApi.login(payload);
      if (res.user && res.token) {
        setUser(res.user);
        setToken(res.token);
        return {
          success: true,
          message: res.message || "Login successful!",
          user: res.user,
        };
      }
      return {
        success: false,
        message: res.message || "Failed to log in",
      };
    } catch (error: unknown) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Login failed. Please check your credentials.",
      };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (payload: SignupPayload) => {
    setIsLoading(true);
    try {
      const res = await authApi.signup(payload);
      return {
        success: true,
        message:
          res.message ||
          "Signup successful! Please check your email to verify your account.",
        data: res.data,
      };
    } catch (error: unknown) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Registration failed. Please try again.",
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
    setToken(null);
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  const verifyEmail = async (tokenStr: string) => {
    try {
      const res = await authApi.verifyEmail(tokenStr);
      return {
        success: true,
        message: res.message || "Email verified successfully!",
      };
    } catch (error: unknown) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Email verification failed or link has expired.",
      };
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      const res = await authApi.forgotPassword(email);
      return {
        success: true,
        message: res.message || "Password reset instructions have been sent to your email.",
      };
    } catch (error: unknown) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Unable to send reset email. Please try again.",
      };
    }
  };

  const refreshUser = () => {
    const updatedUser = getStoredUser();
    const updatedToken = getStoredToken();
    setUser(updatedUser);
    setToken(updatedToken);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        login,
        signup,
        logout,
        verifyEmail,
        forgotPassword,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

