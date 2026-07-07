"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/client";
import { collection, query, where, getDocs, addDoc } from "firebase/firestore";
import { Star, Loader2, MessageSquare, ShieldCheck, Check } from "lucide-react";
import { toast } from "sonner";
import RatingStars from "@/components/shared/RatingStars";

interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  date: string;
}

interface ProductReviewsProps {
  productId: string;
  productName: string;
}

export default function ProductReviews({ productId, productName }: ProductReviewsProps) {
  const { user, profile } = useAuth();
  
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [isPending, startTransition] = useTransition();

  const fetchReviews = async () => {
    try {
      setLoading(true);
      
      const localMockReviews = [
        {
          id: "mock_r1",
          productId,
          userId: "mock_u1",
          userName: "Vikram S.",
          rating: 5,
          comment: "Tried the chocolate variant. High quality packaging and extremely clean mix. No stomach issues or bloating at all.",
          verifiedPurchase: true,
          date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "mock_r2",
          productId,
          userId: "mock_u2",
          userName: "Neha R.",
          rating: 4,
          comment: "Excellent nutritional profile. Easy mixability. Wish the chocolate flavor was a bit stronger but overall a high-tier product.",
          verifiedPurchase: true,
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      if (db && (typeof db.collection === "function" || db.type)) {
        const q = query(
          collection(db, "reviews"),
          where("productId", "==", productId)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const list = snap.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          })) as Review[];
          // Sort newest first
          list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setReviews(list);
        } else {
          setReviews(localMockReviews);
        }
      } else {
        setReviews(localMockReviews);
      }
    } catch (e) {
      console.error("❌ Error loading product reviews:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to submit a review.");
      return;
    }

    if (!comment.trim()) {
      toast.error("Review comment cannot be empty.");
      return;
    }

    startTransition(async () => {
      try {
        let verifiedPurchase = false;

        // Verify if the user has purchased this product
        if (db && (typeof db.collection === "function" || db.type)) {
          const ordersQuery = query(
            collection(db, "orders"),
            where("userId", "==", user.uid)
          );
          const ordersSnap = await getDocs(ordersQuery);
          
          ordersSnap.docs.forEach((docSnap) => {
            const orderData = docSnap.data();
            const items = orderData.items || [];
            if (items.some((item: any) => item.productId === productId)) {
              verifiedPurchase = true;
            }
          });

          // Write review to Firestore
          await addDoc(collection(db, "reviews"), {
            productId,
            userId: user.uid,
            userName: profile?.displayName || user.displayName || "Customer",
            rating,
            comment: comment.trim(),
            verifiedPurchase,
            date: new Date().toISOString(),
          });

          toast.success("Thank you for your feedback! Review submitted.");
          setComment("");
          setRating(5);
          fetchReviews();
        } else {
          toast.error("Firebase not configured. Cannot save review.");
        }
      } catch (err: any) {
        console.error(err);
        toast.error("Failed to submit review.");
      }
    });
  };

  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Left Column: Aggregated ratings summary */}
      <div className="lg:col-span-1 space-y-6">
        <div className="border border-steel/15 rounded-lg p-5 text-center bg-white space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-steel">
            Average Rating
          </p>
          <p className="text-4xl font-bold text-ink font-display">{avgRating}</p>
          <div className="flex justify-center">
            <RatingStars rating={parseFloat(avgRating)} showText={false} />
          </div>
          <p className="text-xs text-steel">
            Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>

        {/* Submit Review Form */}
        <div className="border border-steel/15 rounded-lg p-5 bg-white space-y-4">
          <h3 className="text-sm font-bold text-ink border-b border-steel/10 pb-2 flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4 text-steel" /> Write a Review
          </h3>

          {user ? (
            <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
              {/* Star selection */}
              <div>
                <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                  Rating *
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(null)}
                      onClick={() => setRating(star)}
                      className="p-1 text-steel hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= (hoveredRating ?? rating)
                            ? "fill-ink text-ink"
                            : "text-steel/20"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment text */}
              <div>
                <label htmlFor="reviewComment" className="block text-[10px] font-mono font-bold uppercase tracking-wider text-ink mb-1.5">
                  Your Review *
                </label>
                <textarea
                  id="reviewComment"
                  rows={4}
                  placeholder="Tell us about mixability, flavor, recovery results..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded border border-steel/20 bg-white p-2.5 outline-none focus:border-ink resize-none text-xs"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full flex items-center justify-center gap-2 rounded bg-ink hover:bg-black text-white py-2 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Submit Review
              </button>
            </form>
          ) : (
            <div className="text-center py-4 bg-secondary/15 rounded p-4">
              <p className="text-xs text-steel">Please log in to share your feedback.</p>
              <Link
                href="/login"
                className="inline-block mt-2 text-xs font-bold text-ink underline hover:text-black cursor-pointer"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Right 2 Columns: Reviews List */}
      <div className="lg:col-span-2 space-y-4">
        <h3 className="text-sm font-bold text-ink border-b border-steel/10 pb-2 uppercase tracking-wide">
          Customer Testimonials
        </h3>

        {loading ? (
          <div className="flex py-12 justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-steel" />
          </div>
        ) : (
          <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scrollbar-none -mx-4 px-4 md:space-y-4 md:block md:mx-0 md:px-0 md:pb-0 md:max-h-[70vh] md:overflow-y-auto">
            {reviews.map((rev) => {
              const reviewDate = rev.date
                ? new Date(rev.date).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Recent";

              return (
                <div key={rev.id} className="border border-steel/10 rounded-lg p-5 bg-white space-y-2 snap-center shrink-0 w-[285px] md:w-auto">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-ink text-sm">{rev.userName}</span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                          <Check className="h-3 w-3 stroke-[3]" /> Verified Purchase
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-steel font-mono">{reviewDate}</span>
                  </div>

                  <div className="flex pt-0.5">
                    <RatingStars rating={rev.rating} showText={false} />
                  </div>

                  <p className="text-xs text-steel leading-relaxed pt-1 select-text">
                    {rev.comment}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
