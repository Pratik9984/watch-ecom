"use client";

import { useState } from "react";
import { Mail, Check } from "lucide-react";
import { toast } from "sonner";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      toast.success("Subscribed successfully! Check your inbox for your 10% coupon code.");
    }
  };

  return (
    <section className="bg-white border-b border-steel/15 py-16 px-4 text-center">
      <div className="mx-auto max-w-xl">
        <Mail className="mx-auto h-6 w-6 text-steel/60 mb-4 stroke-[1.5]" />
        
        <h2 className="font-display text-2xl md:text-3.5xl font-normal leading-tight text-ink tracking-tight">
          Join the Chronos Club
        </h2>
        <p className="mt-2 text-xs md:text-sm text-steel leading-relaxed max-w-md mx-auto">
          Sign up to receive private horology announcements, styling tips, private sales, and get{" "}
          <span className="text-ink font-semibold">10% OFF</span> your first timepiece.
        </p>

        <div className="mt-6 max-w-sm mx-auto">
          {subscribed ? (
            <div className="inline-flex items-center gap-2 rounded-lg bg-sage/10 px-6 py-3 border border-sage/20 text-sage text-xs font-bold animate-in fade-in zoom-in-95">
              <Check className="h-4.5 w-4.5" />
              Welcome to the club! Code: WELCOME5
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Enter email address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-bone border border-steel/20 rounded-md px-4 py-2.5 text-xs text-ink placeholder:text-steel/50 focus:outline-none focus:border-ink transition-colors font-mono"
              />
              <button
                type="submit"
                className="bg-ink text-white h-10 px-5 rounded-md text-xs font-bold hover:bg-black active:scale-98 transition-all shrink-0 cursor-pointer uppercase tracking-wider font-mono"
              >
                Join
              </button>
            </form>
          )}
          <p className="text-[9px] text-steel/55 font-mono mt-3 select-none">
            We value your privacy. Unsubscribe at any time.
          </p>
        </div>
      </div>
    </section>
  );
}
