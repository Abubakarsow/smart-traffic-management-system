"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export type Role = "super_admin" | "admin" | "operator" | null;

interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, securityKey: string) => Promise<{ success: boolean; error?: string }>;
  updateUser: (updates: Pick<User, "name" | "email">) => void;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const storedUser = localStorage.getItem("stms_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const routeByRole = (role: Role) => {
    if (role === "super_admin") router.push("/super-admin");
    else if (role === "admin") router.push("/admin");
    else router.push("/operator");
  };

  const login = async (email: string, securityKey: string): Promise<{ success: boolean; error?: string }> => {
    const tryFallbackLogin = () => {
      let assignedRole: Role = "operator";
      let matched = false;
      const lowerEmail = email.toLowerCase();

      if (lowerEmail === "root.super@nexora.tech" && securityKey === "RootSuper@2026") {
        assignedRole = "super_admin";
        matched = true;
      } else if (lowerEmail === "super@nexora.tech" && securityKey === "super123") {
        assignedRole = "super_admin";
        matched = true;
      } else if (lowerEmail === "admin@nexora.tech" && securityKey === "admin123") {
        assignedRole = "admin";
        matched = true;
      } else if (lowerEmail === "operator@nexora.tech" && securityKey === "operator123") {
        assignedRole = "operator";
        matched = true;
      }

      if (!matched) {
        return { success: false, error: "Invalid fallback credentials" };
      }

      const fallbackUser: User = {
        id: `usr-fallback-${Math.random().toString(36).substring(2, 9)}`,
        name: email.split("@")[0].toUpperCase() || "AGENT",
        role: assignedRole,
        email,
      };

      localStorage.setItem("stms_user", JSON.stringify(fallbackUser));
      setUser(fallbackUser);
      routeByRole(assignedRole);

      return { success: true };
    };

    try {
      const response = await fetch("http://localhost:3100/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: securityKey }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("stms_token", data.token);
        localStorage.setItem("stms_user", JSON.stringify(data.user));
        setUser(data.user);
        routeByRole(data.user.role);

        return { success: true };
      }

      const errData = await response.json().catch(() => ({}));
      if (response.status >= 500) {
        const fallbackResult = tryFallbackLogin();
        if (fallbackResult.success) return fallbackResult;
      }

      return { success: false, error: errData.error || "Access Denied: Invalid Security Key" };
    } catch (apiErr) {
      console.warn("Authentication Service offline. Initiating secure fallback validation...", apiErr);
      const fallbackResult = tryFallbackLogin();
      if (fallbackResult.success) return fallbackResult;

      return { success: false, error: "Authentication system offline & invalid fallback credentials" };
    }
  };

  const updateUser = (updates: Pick<User, "name" | "email">) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;

      const nextUser = { ...currentUser, ...updates };
      localStorage.setItem("stms_user", JSON.stringify(nextUser));
      return nextUser;
    });
  };

  const hasRole = (...roles: Role[]) => !!user && roles.includes(user.role);

  const logout = () => {
    setUser(null);
    localStorage.removeItem("stms_user");
    router.push("/login");
  };

  useEffect(() => {
    if (user === null) return;

    if (!user && !pathname.startsWith("/login") && pathname !== "/") {
      router.push("/login");
    }
  }, [user, pathname, router]);

  return (
    <AuthContext.Provider value={{ user, login, updateUser, logout, isAuthenticated: !!user, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
