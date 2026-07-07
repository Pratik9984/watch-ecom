import Link from "next/link";
import { Clock, Layers, Award, Compass } from "lucide-react";

export default function ShopByGoal() {
  const styles = [
    {
      title: "Dress Wear",
      slug: "classic",
      description: "Elegant traditional leather strap profiles optimized for formal attire and corporate boardrooms.",
      icon: Clock,
    },
    {
      title: "Mechanical",
      slug: "automatic",
      description: "Exquisite open-heart dials and kinetic oscillators showing off the pure mechanics of time.",
      icon: Compass,
    },
    {
      title: "Minimalist",
      slug: "minimalist",
      description: "Modern slim profiles cased in steel mesh, adhering to the pure Bauhaus design principles.",
      icon: Layers,
    },
    {
      title: "Active Sport",
      slug: "diver",
      description: "Chronographs and professional diver bezels engineered for rugged heavy submersions.",
      icon: Award,
    },
  ];

  return (
    <section className="px-4 py-16 md:py-24 bg-white border-b border-steel/15">
      <div className="mx-auto max-w-7xl">
        <div className="text-center md:text-left max-w-xl mb-12">
          <span className="text-xs font-mono tracking-widest text-steel uppercase font-bold">
            Tailored Aesthetic
          </span>
          <h2 className="font-display text-3xl font-semibold text-ink md:text-4xl mt-1">
            Shop by Dial Style
          </h2>
          <p className="mt-2 text-sm text-steel leading-relaxed">
            Select your lifestyle aesthetic and explore our customized horological watch series.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {styles.map((style) => {
            const Icon = style.icon;
            return (
              <Link
                key={style.slug}
                href={`/category/${style.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-steel/15 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/50 hover:shadow-xs"
              >
                <div>
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg border bg-secondary text-ink border-steel/10 mb-6 transition-all duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-medium text-ink group-hover:underline transition-colors mb-2">
                    {style.title}
                  </h3>
                  <p className="text-sm text-steel leading-relaxed mb-6">
                    {style.description}
                  </p>
                </div>
                <span className="text-xs font-mono font-medium text-steel group-hover:text-ink transition-colors flex items-center gap-1">
                  Explore Dials &rarr;
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
