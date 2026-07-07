"use client";

import { useState } from "react";
import { Truck, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PincodeChecker() {
  const [pincode, setPincode] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "valid" | "invalid">("idle");
  const [estimate, setEstimate] = useState("");

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode)) {
      setStatus("invalid");
      setEstimate("Please enter a valid 6-digit Indian Pincode.");
      return;
    }

    setStatus("loading");

    // Mock network latency
    setTimeout(() => {
      setStatus("valid");
      // Pick a random delivery date estimation
      const days = pincode.startsWith("11") || pincode.startsWith("40") ? "2-3 days" : "4-5 days";
      setEstimate(`Feasible delivery within ${days}. Cash on Delivery (COD) available.`);
    }, 800);
  };

  return (
    <div className="rounded-lg border border-steel/15 bg-white p-4 space-y-3 text-left">
      <div className="flex items-center gap-2">
        <Truck className="h-4.5 w-4.5 text-brass" />
        <span className="text-xs font-mono font-bold tracking-wider text-steel uppercase">
          Delivery Estimator
        </span>
      </div>

      <form onSubmit={handleCheck} className="flex gap-2">
        <input
          type="text"
          maxLength={6}
          placeholder="Enter pincode (e.g. 110001)"
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, ""));
            setStatus("idle");
            setEstimate("");
          }}
          className="w-full rounded-md border border-steel/20 bg-bone px-3 py-2 text-xs font-mono text-ink focus:outline-none focus:border-brass/40"
        />
        <button
          type="submit"
          className="bg-ink hover:bg-ink-light text-bone font-mono font-bold tracking-wider text-xs px-4 rounded-md transition-colors"
        >
          Check
        </button>
      </form>

      {/* Feedback Messages */}
      {status === "loading" && (
        <p className="text-[11px] font-mono text-steel animate-pulse">Checking pincode availability...</p>
      )}

      {status === "valid" && (
        <div className="flex items-start gap-1.5 text-sage animate-in fade-in slide-in-from-top-1 duration-200">
          <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-tight font-medium">{estimate}</p>
        </div>
      )}

      {status === "invalid" && (
        <div className="flex items-start gap-1.5 text-rust animate-in fade-in slide-in-from-top-1 duration-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-tight font-medium">{estimate}</p>
        </div>
      )}
    </div>
  );
}
