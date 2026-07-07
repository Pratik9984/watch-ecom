"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string | null;
  role: "customer" | "admin";
  createdAt: any;
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signupWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  sendOtp: (phone: string, recaptchaContainerId: string) => Promise<ConfirmationResult>;
  logout: () => Promise<void>;
  updateUserDisplayName: (name: string) => Promise<void>;
  updateUserPhone: (phone: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if firebase is initialized
  const isAuthEnabled = auth && typeof auth.onAuthStateChanged === "function";

  // Load user profile from Firestore
  const syncUserProfile = async (firebaseUser: FirebaseUser) => {
    if (!db || typeof db.collection !== "function" && !db.type) {
      // Stub fallback
      setProfile({
        uid: firebaseUser.uid,
        email: firebaseUser.email || "",
        displayName: firebaseUser.displayName || "User",
        phone: firebaseUser.phoneNumber || null,
        role: "customer",
        createdAt: new Date(),
      });
      return;
    }

    try {
      const userRef = doc(db, "users", firebaseUser.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        setProfile(userSnap.data() as UserProfile);
      } else {
        // Create new user profile document
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || "",
          displayName: firebaseUser.displayName || "User",
          phone: firebaseUser.phoneNumber || null,
          role: "customer",
          createdAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setProfile(newProfile);
      }
    } catch (e) {
      console.error("❌ Error syncing user profile with Firestore:", e);
      // Fallback local state if permission-denied or network error
      setProfile({
        uid: firebaseUser.uid,
        email: firebaseUser.email || "",
        displayName: firebaseUser.displayName || "User",
        phone: firebaseUser.phoneNumber || undefined,
        role: "customer",
        createdAt: new Date(),
      });
    }
  };

  useEffect(() => {
    if (!isAuthEnabled) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await syncUserProfile(currentUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isAuthEnabled]);

  const loginWithEmail = async (email: string, pass: string) => {
    if (!isAuthEnabled) throw new Error("Auth not configured.");
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signupWithEmail = async (email: string, pass: string, name: string) => {
    if (!isAuthEnabled) throw new Error("Auth not configured.");
    const credential = await createUserWithEmailAndPassword(auth, email, pass);
    if (credential.user) {
      await updateProfile(credential.user, { displayName: name });
      await syncUserProfile(credential.user);
    }
  };

  const loginWithGoogle = async () => {
    if (!isAuthEnabled) throw new Error("Auth not configured.");
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    if (result.user) {
      await syncUserProfile(result.user);
    }
  };

  const sendOtp = async (phone: string, recaptchaContainerId: string) => {
    if (!isAuthEnabled) throw new Error("Auth not configured.");

    // Clean up any existing verifier
    if ((window as any).recaptchaVerifier) {
      try {
        (window as any).recaptchaVerifier.clear();
      } catch (e) {
        console.error(e);
      }
    }

    const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: "invisible",
      callback: () => {
        // reCAPTCHA solved, direct flow can continue
      }
    });
    (window as any).recaptchaVerifier = verifier;

    return await signInWithPhoneNumber(auth, phone, verifier);
  };

  const logout = async () => {
    if (!isAuthEnabled) return;
    await signOut(auth);
  };

  const updateUserDisplayName = async (name: string) => {
    if (!user || !isAuthEnabled) throw new Error("Not authenticated.");
    await updateProfile(user, { displayName: name });
    
    // Sync Firestore
    if (db && (typeof db.collection === "function" || db.type)) {
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, { displayName: name }, { merge: true });
    }
    
    setProfile(prev => prev ? { ...prev, displayName: name } : null);
  };

  const updateUserPhone = async (phone: string) => {
    if (!user || !isAuthEnabled) throw new Error("Not authenticated.");
    
    // Sync Firestore
    if (db && (typeof db.collection === "function" || db.type)) {
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, { phone }, { merge: true });
    }

    setProfile(prev => prev ? { ...prev, phone } : null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        sendOtp,
        logout,
        updateUserDisplayName,
        updateUserPhone
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
