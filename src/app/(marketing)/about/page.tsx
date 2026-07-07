export default function AboutPage() {
  return (
    <div className="min-h-screen bg-bone px-6 py-16 md:py-24 md:px-16 text-left">
      <div className="mx-auto max-w-2xl space-y-10">
        <div className="space-y-4">
          <span className="text-[10px] font-mono tracking-widest text-steel uppercase font-bold bg-white px-2.5 py-1 rounded-sm border border-steel/10">
            Our Story
          </span>
          <h1 className="font-display text-4xl font-semibold text-ink md:text-5xl tracking-tight">
            About <span className="underline decoration-2 underline-offset-4 decoration-steel/40">Chronos</span>
          </h1>
        </div>

        <div className="space-y-6 text-sm text-steel leading-relaxed">
          <p>
            Chronos was founded in 2026 with a singular purpose: to democratize high-end mechanical horology. For decades, the watch industry has been dominated by legacy markups, licensing overheads, and bloated middleman retail distribution networks. We set out to break that cycle.
          </p>
          <p>
            By designing in-house, manufacturing in tightly monitored batches, and shipping directly to collectors, we deliver premium timepieces crafted from surgical grade materials and high-precision self-winding mechanical movements—at honest, direct prices.
          </p>
        </div>

        <hr className="border-steel/15" />

        <div className="space-y-6">
          <h2 className="font-display text-xl font-bold text-ink">
            Crafted for the Modern Purist
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-steel">
            <div className="space-y-2">
              <h3 className="font-bold text-ink uppercase tracking-wider font-mono text-[10px]">
                01 / Bauhaus Aesthetics
              </h3>
              <p className="leading-relaxed">
                Our design principles celebrate visual order. We construct dials with clean baton markers, hand-polished sweep hands, and flush casings designed to wear comfortably under suit cuffs.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-ink uppercase tracking-wider font-mono text-[10px]">
                02 / Premium Assembly
              </h3>
              <p className="leading-relaxed">
                We craft cashing components from 316L medical stainless steel and scratch-proof double-domed sapphire crystal, backed by a 2-Year International Assembly Warranty.
              </p>
            </div>
          </div>
        </div>

        <hr className="border-steel/15" />

        <div className="pt-4 flex flex-col items-start gap-4">
          <span className="font-mono text-xs text-steel/70">
            SWISS INSPIRATION &middot; 2-YEAR WARRANTY
          </span>
        </div>
      </div>
    </div>
  );
}
