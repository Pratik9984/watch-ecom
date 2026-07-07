import { SEED_REVIEWS } from "@/data/reviews";
import RatingStars from "@/components/shared/RatingStars";

export default function TestimonialSection() {
  return (
    <section className="px-4 py-16 md:py-24 bg-bone border-b border-steel/15">
      <div className="mx-auto max-w-7xl">
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-xs font-mono tracking-widest text-steel uppercase font-bold">
            Testimonials
          </span>
          <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl mt-1">
            Enthusiast Reviews
          </h2>
          <p className="mt-2 text-sm text-steel leading-relaxed">
            Read what watch collectors, horology enthusiasts, and daily wearers say about Chronos.
          </p>
        </div>

        <div className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory scrollbar-none scroll-smooth -mx-4 px-4 md:grid md:mx-0 md:px-0 md:grid-cols-2 lg:grid-cols-4">
          {SEED_REVIEWS.map((review) => (
            <div
              key={review.id}
              className="flex flex-col justify-between rounded-lg border border-steel/10 bg-white p-6 shadow-[0_2px_8px_rgba(0,0,0,0.01)] snap-center shrink-0 w-[285px] md:w-auto"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <RatingStars rating={review.rating} showText={false} />
                  {review.verifiedPurchase && (
                    <span className="rounded-xs bg-sage/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-sage">
                      Verified Buy
                    </span>
                  )}
                </div>
                <p className="text-sm text-ink italic leading-relaxed mb-6">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>

              <div className="flex flex-col border-t border-steel/5 pt-4">
                <span className="text-sm font-semibold text-ink">{review.userName}</span>
                <span className="text-[10px] font-mono text-steel uppercase mt-0.5 leading-none">
                  For: {review.productName}
                </span>
                <span className="text-[9px] text-steel/60 mt-1 leading-none">
                  {review.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
