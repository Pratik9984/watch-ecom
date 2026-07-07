"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, User, Phone, Mail } from "lucide-react";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, profile, updateUserDisplayName, updateUserPhone } = useAuth();
  
  const [displayName, setDisplayName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isPending, startTransition] = useTransition();

  // Populate fields when user/profile loads
  useEffect(() => {
    if (user) {
      setDisplayName(profile?.displayName || user.displayName || "");
      setPhoneNumber(profile?.phone || user.phoneNumber || "");
    }
  }, [user, profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!displayName.trim()) {
      toast.error("Display name cannot be empty.");
      return;
    }

    startTransition(async () => {
      try {
        await updateUserDisplayName(displayName);
        if (phoneNumber) {
          await updateUserPhone(phoneNumber);
        }
        toast.success("Profile updated successfully!");
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to update profile.");
      }
    });
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-steel">
          Update your public display name and primary contact number.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-lg border border-steel/10 rounded-lg p-6 bg-white shadow-xs">
        {/* Read-only Email Field */}
        <div>
          <label className="block text-xs font-mono font-bold uppercase tracking-wider text-steel mb-1.5">
            Email Address (Non-editable)
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel/50" />
            <input
              type="email"
              value={user.email || ""}
              disabled
              className="w-full rounded-md border border-steel/10 bg-secondary/50 py-2.5 pl-10 pr-4 text-sm text-steel cursor-not-allowed outline-none"
            />
          </div>
        </div>

        {/* Display Name Field */}
        <div>
          <label htmlFor="displayName" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
            Display Name
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
            <input
              id="displayName"
              type="text"
              placeholder="Your Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-md border border-steel/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
              required
            />
          </div>
        </div>

        {/* Phone Contact Field */}
        <div>
          <label htmlFor="phone" className="block text-xs font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
            Phone Contact
          </label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-3 h-4.5 w-4.5 text-steel" />
            <input
              id="phone"
              type="tel"
              placeholder="+91 99999 88888"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full rounded-md border border-steel/20 bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
            />
          </div>
          <p className="mt-1 text-[10px] text-steel">
            Enter your primary contact number for shipping updates.
          </p>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full sm:w-auto px-6 py-2.5 flex items-center justify-center gap-2 rounded-md bg-ink hover:bg-black text-white text-sm font-semibold tracking-wide cursor-pointer transition-colors disabled:opacity-50"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Changes
        </button>
      </form>
    </div>
  );
}
