/**
 * Kavach AI Remastered - Firebase Authentication Context
 * Phase 3 Task 1, PM-16 — Zero-friction anonymous sign-in with Google account upgrade.
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  signInAnonymously,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  linkWithPopup,
  User as FirebaseUser,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { getOrCreateUserProfile, UserProfileDocument } from "@/lib/firestore";
import { calculateUserRank, UserRankInfo } from "@/lib/xpEngine";

export interface KavachUser {
  uid: string;
  email: string;
  name: string;
  isAnonymous: boolean;
  xp: number;
  level: string;
  streak: number;
  security_score: number;
  rankInfo: UserRankInfo;
  createdAt?: string;
}

interface AuthContextType {
  user: KavachUser | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const DEFAULT_ANONYMOUS_USER: KavachUser = {
  uid: "kavach_anonymous_local",
  email: "anonymous@kavach.internal",
  name: "Anonymous Defender",
  isAnonymous: true,
  xp: 150,
  level: "Sentinel",
  streak: 1,
  security_score: 92,
  rankInfo: calculateUserRank(150),
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<KavachUser | null>(DEFAULT_ANONYMOUS_USER);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const syncProfile = async (fbUser: FirebaseUser) => {
    try {
      const profile = await getOrCreateUserProfile(fbUser.uid, {
        email: fbUser.email || undefined,
        name: fbUser.displayName || undefined,
        isAnonymous: fbUser.isAnonymous,
      });

      const rank = calculateUserRank(profile.xp);
      setUser({
        uid: fbUser.uid,
        email: profile.email || "anonymous@kavach.internal",
        name: profile.name,
        isAnonymous: fbUser.isAnonymous,
        xp: profile.xp,
        level: rank.rankTitle,
        streak: profile.streak || 1,
        security_score: profile.security_score || 85,
        rankInfo: rank,
      });
    } catch (err) {
      console.warn("[Auth] Firestore profile sync failed, using session auth data:", err);
      const rank = calculateUserRank(100);
      setUser({
        uid: fbUser.uid,
        email: fbUser.email || "anonymous@kavach.internal",
        name: fbUser.displayName || "Anonymous Defender",
        isAnonymous: fbUser.isAnonymous,
        xp: 100,
        level: "Recruit",
        streak: 1,
        security_score: 80,
        rankInfo: rank,
      });
    }
  };

  useEffect(() => {
    if (!isFirebaseConfigured || typeof window === "undefined") {
      setUser(DEFAULT_ANONYMOUS_USER);
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentFirebaseUser) => {
      if (currentFirebaseUser) {
        setFirebaseUser(currentFirebaseUser);
        await syncProfile(currentFirebaseUser);
      } else {
        // Zero-friction requirement: Automatically sign in anonymously on visit
        try {
          const cred = await signInAnonymously(auth);
          setFirebaseUser(cred.user);
          await syncProfile(cred.user);
        } catch (anonErr) {
          console.warn("[Auth] Anonymous sign-in failed, falling back to local guest:", anonErr);
          setUser(DEFAULT_ANONYMOUS_USER);
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();

    try {
      if (auth.currentUser && auth.currentUser.isAnonymous) {
        // Upgrade/link the existing anonymous user account
        const cred = await linkWithPopup(auth.currentUser, provider);
        setFirebaseUser(cred.user);
        await syncProfile(cred.user);
      } else {
        const cred = await signInWithPopup(auth, provider);
        setFirebaseUser(cred.user);
        await syncProfile(cred.user);
      }
    } catch (err: any) {
      // If credential collision, fallback to direct popup sign-in
      if (err.code === "auth/credential-already-in-use") {
        const cred = await signInWithPopup(auth, provider);
        setFirebaseUser(cred.user);
        await syncProfile(cred.user);
      } else {
        console.error("[Auth] Google sign-in failed:", err);
        throw err;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      // Automatically re-authenticate anonymously so the app remains zero-friction
      const cred = await signInAnonymously(auth);
      setFirebaseUser(cred.user);
      await syncProfile(cred.user);
    } catch {
      setUser(DEFAULT_ANONYMOUS_USER);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (firebaseUser) {
      await syncProfile(firebaseUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isAuthenticated: Boolean(user),
        isLoading,
        signInWithGoogle,
        logout,
        refreshProfile,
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
