"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Mail, Lock, User } from "lucide-react";
import { toast } from "sonner";

export default function SignupPage() {
  const { signupWithEmail } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [isPending, startTransition] = useTransition();

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    startTransition(async () => {
      try {
        await signupWithEmail(email, password, name);
        toast.success("Account created successfully!");
        router.push("/account");
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to create account. Email may already be in use.");
      }
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-md border border-steel/15 rounded-xl p-8 bg-white shadow-xs">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Create Account
          </h1>
          <p className="mt-2 text-sm text-steel">
            Join Chronos to track orders and save addresses
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
              <input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-steel/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
                required
              />
            </div>
          </div>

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
            <label htmlFor="password" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
              <input
                id="password"
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-steel/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
            Sign Up
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-steel">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-ink underline hover:text-black">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
