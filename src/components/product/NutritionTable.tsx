import { ProductNutrition } from "@/types";

interface NutritionTableProps {
  nutrition: ProductNutrition;
}

export default function NutritionTable({ nutrition }: NutritionTableProps) {
  // Map rows semantically to horology specifications
  const specs = [
    { label: "Movement", value: nutrition.servingSize },
    { label: "Water Resistance", value: typeof nutrition.servingsPerContainer === "number" ? `${nutrition.servingsPerContainer}m (${nutrition.servingsPerContainer / 10} ATM)` : nutrition.servingsPerContainer },
    { label: "Strap Material", value: nutrition.protein },
    { label: "Glass Crystal", value: nutrition.calories },
    { label: "Case Material", value: nutrition.carbs },
    { label: "Warranty", value: nutrition.fat },
  ];

  return (
    <div className="rounded-lg border border-steel/15 bg-white p-5 w-full max-w-sm font-mono text-ink">
      <div className="border-b-4 border-ink pb-2 text-left">
        <h3 className="font-display font-bold text-lg tracking-tight leading-none uppercase">
          Technical Specifications
        </h3>
        <p className="text-[9px] text-steel mt-1 leading-none uppercase tracking-wider">
          Chronos Precision Manufacture
        </p>
      </div>

      {/* Specification rows */}
      <div className="flex flex-col pt-2">
        {specs.map((spec) => (
          <div
            key={spec.label}
            className="border-b border-steel/10 py-3 text-xs flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-1 text-left"
          >
            <span className="font-bold text-steel uppercase text-[10px]">
              {spec.label}
            </span>
            <span className="font-semibold text-ink sm:text-right">
              {spec.value}
            </span>
          </div>
        ))}
      </div>

      {/* Craftsmanship Note */}
      <div className="pt-4 text-[9px] text-steel text-left leading-relaxed font-sans select-none">
        All Chronos timepieces are individually tested for structural water resistance, bezel alignments, and calibration limits.
      </div>
    </div>
  );
}
