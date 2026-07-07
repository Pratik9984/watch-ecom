export default function LookbookMarquee() {
  const images = [
    "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=600",
    "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=600",
    "https://images.unsplash.com/photo-1619134778706-7015533a6150?q=80&w=600",
    "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=600",
    "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=600",
    "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?q=80&w=600",
  ];

  // Repeat the list to create a seamless infinite loop
  const marqueeItems = [...images, ...images];

  return (
    <section className="py-16 md:py-24 bg-bone border-b border-steel/15 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-12 text-left">
        <span className="text-[10px] font-mono tracking-widest text-steel uppercase font-bold bg-white px-2.5 py-1 rounded-sm border border-steel/10">
          Curated Style
        </span>
        <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl mt-3 select-none">
          The Chronos Lookbook
        </h2>
        <p className="mt-2 text-sm text-steel leading-relaxed max-w-md">
          Explore a visual showcase of our premium mechanical and quartz timepieces styled for modern wear.
        </p>
      </div>

      {/* Infinite scrolling marquee track */}
      <div className="marquee-container relative select-none">
        {/* Soft edge fade overlays */}
        <div className="absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-bone to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-bone to-transparent z-10 pointer-events-none" />

        <div className="marquee-content flex gap-6 px-4">
          {marqueeItems.map((imgUrl, index) => (
            <div
              key={index}
              className="relative w-60 h-72 md:w-76 md:h-96 shrink-0 overflow-hidden rounded-xl border border-steel/15 bg-white shadow-xs group"
            >
              <img
                src={imgUrl}
                alt={`Chronos Style Vignette ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                loading="lazy"
              />
              {/* Monochromatic overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
