"use client";

import { useState } from "react";
import { X } from "lucide-react";

export default function AnnouncementBar() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="relative flex min-h-[36px] w-full items-center justify-center bg-ink px-8 py-2 text-center text-xs font-medium text-bone tracking-wider">
      <span>
        FREE INSURED SHIPPING ON ALL TIMEPIECES &middot; USE CODE{" "}
        <span className="font-mono font-bold text-white border-b border-white/40 pb-0.5">WELCOME5</span> FOR 5% OFF
      </span>
      <button
        onClick={() => setIsVisible(false)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-steel hover:text-bone transition-colors cursor-pointer"
        aria-label="Dismiss announcement"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
