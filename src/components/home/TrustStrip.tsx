import { ShieldCheck, Compass, Truck, CreditCard } from "lucide-react";

export default function TrustStrip() {
  const items = [
    {
      icon: ShieldCheck,
      text: "2-YEAR PREMIUM WARRANTY",
    },
    {
      icon: Compass,
      text: "SWISS CALIBER INSPIRATION",
    },
    {
      icon: Truck,
      text: "FREE INSURED SHIPPING",
    },
    {
      icon: CreditCard,
      text: "100% GENUINE ASSURANCE",
    },
  ];

  return (
    <section className="bg-white border-b border-steel/15 py-4.5 px-4">
      <div className="mx-auto max-w-7xl grid grid-cols-2 md:flex md:flex-row md:items-center md:justify-between gap-x-2 gap-y-4 md:gap-4 select-none">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="flex items-center gap-2 justify-center md:justify-start"
            >
              <Icon className="h-4 w-4 text-ink shrink-0 stroke-[1.8]" />
              <span className="font-mono text-[9px] md:text-[10px] text-steel font-bold tracking-wider leading-none uppercase">
                {item.text}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
