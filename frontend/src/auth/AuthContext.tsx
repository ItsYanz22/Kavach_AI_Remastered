/**
 * Authentication context for Kavach AI Remastered.
 * Zero-friction auth: Provides immediate session without requiring an external backend server.
 * Supports local persistence and Firebase Auth readiness.
 */

import React, { createContext, useContext, useState, useEffect } from "react";

export interface User {
  id: string;
  email: string;
  name: string;
  level: string;
  xp: number;
  security_score: number;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  getToken: () => string | null;
}

const DEFAULT_GUEST_USER: User = {
  id: "kavach_user_active",
  email: "defender@kavach.ai",
  name: "Cyber Defender",
  level: "Beginner",
  xp: 150,
  security_score: 92,
  created_at: new Date().toISOString(),
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(DEFAULT_GUEST_USER);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kavach_user");
      if (saved) {
        setUser(JSON.parse(saved));
      } else {
        localStorage.setItem("kavach_user", JSON.stringify(DEFAULT_GUEST_USER));
        localStorage.setItem("access_token", "kavach_local_active_session");
      }
    } catch {
      setUser(DEFAULT_GUEST_USER);
    }
  }, []);

  const login = async (email: string, _password: string) => {
    setIsLoading(true);
    // Instant local authentication - no cold-starting backend required
    const loggedInUser: User = {
      id: "kavach_user_" + Math.random().toString(36).substring(2, 9),
      email: email || "defender@kavach.ai",
      name: email.split("@")[0] || "Cyber Defender",
      level: "Beginner",
      xp: 150,
      security_score: 90,
      created_at: new Date().toISOString(),
    };
    localStorage.setItem("kavach_user", JSON.stringify(loggedInUser));
    localStorage.setItem("access_token", "kavach_local_active_session");
    setUser(loggedInUser);
    setIsLoading(false);
  };

  const signup = async (email: string, _password: string, name: string) => {
    setIsLoading(true);
    const newUser: User = {
      id: "kavach_user_" + Math.random().toString(36).substring(2, 9),
      email: email || "defender@kavach.ai",
      name: name || "Cyber Defender",
      level: "Beginner",
      xp: 100,
      security_score: 85,
      created_at: new Date().toISOString(),
    };
    localStorage.setItem("kavach_user", JSON.stringify(newUser));
    localStorage.setItem("access_token", "kavach_local_active_session");
    setUser(newUser);
    setIsLoading(false);
  };

  const logout = () => {
    localStorage.removeItem("kavach_user");
    localStorage.removeItem("access_token");
    setUser(DEFAULT_GUEST_USER);
  };

  const getToken = () => {
    return localStorage.getItem("access_token") || "kavach_local_active_session";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: true, // Always true to ensure zero-friction access
        isLoading,
        login,
        signup,
        logout,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
export default AuthContext;
