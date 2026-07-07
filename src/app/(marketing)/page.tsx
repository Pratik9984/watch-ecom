import HeroCarousel from "@/components/home/HeroCarousel";
import TrustStrip from "@/components/home/TrustStrip";
import CategoryGrid from "@/components/home/CategoryGrid";
import DealCountdown from "@/components/home/DealCountdown";
import BestsellerRail from "@/components/home/BestsellerRail";
import NewArrivals from "@/components/home/NewArrivals";
import WhyProteinPlus from "@/components/home/WhyProteinPlus";
import LookbookMarquee from "@/components/home/LookbookMarquee";
import TestimonialSection from "@/components/home/TestimonialSection";
import NewsletterSignup from "@/components/home/NewsletterSignup";

export default function HomePage() {
  return (
    <div className="flex-1 flex flex-col bg-bone">
      {/* 1. Announcement Bar is handled in Layout */}

      {/* 2. Hero Carousel */}
      <HeroCarousel />

      {/* 3. Trust Strip */}
      <TrustStrip />

      {/* 4. Shop by Category Grid */}
      <CategoryGrid />

      {/* 5. Deal of the Day Countdown */}
      <DealCountdown />

      {/* 6. Bestsellers Rail */}
      <BestsellerRail />

      {/* 8. New Arrivals */}
      <NewArrivals />

      {/* 9. Why Protein Plus (USPs) */}
      <WhyProteinPlus />

      {/* Lookbook Infinite Marquee */}
      <LookbookMarquee />

      {/* 10. Reviews & Testimonials */}
      <TestimonialSection />

      {/* 11. Newsletter Signup */}
      <NewsletterSignup />
    </div>
  );
}
