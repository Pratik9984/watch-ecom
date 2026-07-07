"use client";

import React, { useState, useTransition, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Mail, Lock, Phone, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationResult } from "firebase/auth";

function LoginForm() {
  const { loginWithEmail, loginWithGoogle, sendOtp } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/account";

  const [activeTab, setActiveTab] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  const [isPending, startTransition] = useTransition();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    startTransition(async () => {
      try {
        await loginWithEmail(email, password);
        toast.success("Welcome back!");
        router.push(redirect);
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to sign in. Please check credentials.");
      }
    });
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) {
      toast.error("Please enter a phone number.");
      return;
    }

    // Basic regex validation for country code + number
    if (!/^\+[1-9]\d{1,14}$/.test(phoneNumber)) {
      toast.error("Format must be +[country_code][number], e.g. +919876543210");
      return;
    }

    startTransition(async () => {
      try {
        const result = await sendOtp(phoneNumber, "recaptcha-container");
        setConfirmationResult(result);
        toast.success("Verification code sent!");
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to send code. Please try again.");
      }
    });
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode || !confirmationResult) {
      toast.error("Please enter the verification code.");
      return;
    }

    startTransition(async () => {
      try {
        await confirmationResult.confirm(verificationCode);
        toast.success("Successfully logged in via phone!");
        router.push(redirect);
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Invalid verification code.");
      }
    });
  };

  const handleGoogleLogin = async () => {
    startTransition(async () => {
      try {
        await loginWithGoogle();
        toast.success("Welcome back!");
        router.push(redirect);
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to log in with Google.");
      }
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-md border border-steel/15 rounded-xl p-8 bg-white shadow-xs">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-steel">
            Access your account settings, orders, and addresses
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-steel/10 mb-6">
          <button
            onClick={() => {
              setActiveTab("email");
              setConfirmationResult(null);
            }}
            className={`flex-1 pb-3 text-sm font-semibold tracking-wide border-b-2 text-center transition-colors cursor-pointer ${
              activeTab === "email"
                ? "border-ink text-ink font-bold"
                : "border-transparent text-steel hover:text-ink"
            }`}
          >
            Email Login
          </button>
          <button
            onClick={() => setActiveTab("phone")}
            className={`flex-1 pb-3 text-sm font-semibold tracking-wide border-b-2 text-center transition-colors cursor-pointer ${
              activeTab === "phone"
                ? "border-ink text-ink font-bold"
                : "border-transparent text-steel hover:text-ink"
            }`}
          >
            Phone OTP
          </button>
        </div>

        {/* Firebase Recaptcha Container */}
        <div id="recaptcha-container"></div>

        {/* Form Container */}
        {activeTab === "email" ? (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
                <input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-steel/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-steel/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex items-center justify-center gap-2 rounded-md bg-ink hover:bg-black text-white py-3 text-sm font-semibold tracking-wide cursor-pointer transition-colors disabled:opacity-50"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </button>
          </form>
        ) : (
          /* Phone OTP Sign-In Form */
          <div>
            {!confirmationResult ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label htmlFor="phone" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
                    <input
                      id="phone"
                      type="tel"
                      placeholder="+919876543210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full rounded-md border border-steel/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
                      required
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-steel">
                    Enter country code (e.g. +91) followed by your phone number.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full flex items-center justify-center gap-2 rounded-md bg-ink hover:bg-black text-white py-3 text-sm font-semibold tracking-wide cursor-pointer transition-colors disabled:opacity-50"
                >
                  {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Send Verification Code
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label htmlFor="code" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                    Verification Code
                  </label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
                    <input
                      id="code"
                      type="text"
                      maxLength={6}
                      placeholder="123456"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full rounded-md border border-steel/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-ink tracking-[0.3em] font-mono text-center font-bold"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmationResult(null)}
                    className="flex-1 rounded-md border border-steel/20 hover:bg-secondary text-ink py-3 text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex-2 flex items-center justify-center gap-2 rounded-md bg-ink hover:bg-black text-white py-3 text-sm font-semibold tracking-wide cursor-pointer transition-colors disabled:opacity-50"
                  >
                    {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Confirm Code
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Separator */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-0 w-full border-t border-steel/10"></div>
          <span className="relative bg-white px-3 font-mono text-[10px] text-steel uppercase">
            Or
          </span>
        </div>

        {/* Social Authentication */}
        <button
          onClick={handleGoogleLogin}
          disabled={isPending}
          className="w-full flex items-center justify-center gap-3 rounded-md border border-steel/20 bg-white hover:bg-secondary text-ink py-2.5 text-sm font-semibold cursor-pointer transition-colors disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <svg className="h-4.5 w-4.5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69a5.74 5.74 0 0 1-2.48 3.77v3.13h4.01c2.34-2.15 3.69-5.32 3.69-8.75z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-4.01-3.13c-1.12.75-2.55 1.2-3.95 1.2-3.04 0-5.61-2.05-6.53-4.81H1.31v3.23A12.004 12.004 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.47 14.35A7.16 7.16 0 0 1 5.07 12c0-.82.14-1.61.39-2.35V6.41H1.31A12.004 12.004 0 0 0 .07 12c0 2.14.56 4.14 1.54 5.9l3.86-3.55z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.22 0 12 0A12.004 12.004 0 0 0 1.31 6.41l3.86 3.55c.92-2.76 3.49-4.81 6.53-4.81z"
              />
            </svg>
          )}
          Continue with Google
        </button>

        <p className="mt-6 text-center text-xs text-steel">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-bold text-ink underline hover:text-black">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-ink" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
