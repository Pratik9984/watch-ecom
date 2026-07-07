import Link from "next/link";

export default function WhyProteinPlus() {
  return (
    <section className="px-4 py-12 md:py-20 bg-white border-b border-steel/15 text-center">
      <div className="mx-auto max-w-3xl space-y-5">
        <span className="text-[9px] font-mono tracking-widest text-steel uppercase font-bold bg-secondary px-2.5 py-1 rounded-sm border border-steel/10">
          Our Philosophy
        </span>
        <h2 className="font-display text-2xl md:text-3.5xl font-normal leading-tight text-ink">
          “A timepiece shouldn’t scream for attention. It should whisper craftsmanship.”
        </h2>
        <p className="text-xs md:text-sm text-steel leading-relaxed max-w-xl mx-auto">
          We design timepieces for the horological purist. We strip away retail licensing markups to focus purely on high-precision mechanical self-winding calibers and Bauhaus designs.
        </p>
        <div className="pt-2">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-ink hover:text-steel transition-colors group"
          >
            <span>Learn About Our Craftsmanship</span>
            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
