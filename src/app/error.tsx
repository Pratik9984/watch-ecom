"use client";

import React, { useEffect } from "react";
import { ShieldAlert, RefreshCw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log interruption payload to console/monitoring pipeline
    console.error("System Crash Intercepted:", error);
  }, [error]);

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center bg-white px-6 text-center select-none">
      <div className="max-w-md space-y-6">
        <div className="flex justify-center">
          <div className="p-4 rounded-full bg-rust/10 border border-rust/20">
            <ShieldAlert className="h-10 w-10 text-rust stroke-[1.2]" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            System Interruption
          </h1>
          <p className="text-sm font-mono text-rust uppercase tracking-wider text-[10px]">
            Runtime Error Boundary &middot; Action Blocked
          </p>
        </div>

        <p className="text-xs text-steel/80 max-w-xs mx-auto leading-relaxed">
          An unexpected interruption occurred during the processing of this module. The session has been isolated for your cyber protection.
        </p>

        <div className="pt-2 flex justify-center gap-3">
          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-lg bg-ink hover:bg-black text-white px-6 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Re-sync Session
          </button>
        </div>
      </div>
    </div>
  );
}
