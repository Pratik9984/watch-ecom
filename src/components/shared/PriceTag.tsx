import { formatPrice, formatDiscount } from "@/lib/utils";

interface PriceTagProps {
  price: number;
  mrp?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function PriceTag({ price, mrp, className, size = "md" }: PriceTagProps) {
  const isDiscounted = mrp && mrp > price;

  const sizeClasses = {
    sm: {
      price: "text-sm",
      mrp: "text-xs",
      badge: "text-[9px] px-1.5 py-0.5",
    },
    md: {
      price: "text-base",
      mrp: "text-sm",
      badge: "text-[10px] px-2 py-0.5",
    },
    lg: {
      price: "text-lg md:text-xl",
      mrp: "text-sm md:text-base",
      badge: "text-[11px] px-2.5 py-1",
    },
  };

  return (
    <div className={`flex flex-wrap items-center gap-1.5 font-mono ${className}`}>
      {/* Selling Price */}
      <span className={`font-semibold text-brass ${sizeClasses[size].price}`}>
        {formatPrice(price)}
      </span>

      {/* MRP (strike-through) */}
      {isDiscounted && (
        <>
          <span className={`text-steel line-through opacity-75 ${sizeClasses[size].mrp}`}>
            {formatPrice(mrp)}
          </span>

          {/* Discount Badge */}
          <span className={`rounded-sm bg-sage/10 font-sans font-bold text-sage ${sizeClasses[size].badge}`}>
            {formatDiscount(mrp, price)}
          </span>
        </>
      )}
    </div>
  );
}
