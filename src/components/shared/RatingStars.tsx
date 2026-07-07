import { Star, StarHalf } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  count?: number;
  showText?: boolean;
  className?: string;
}

export default function RatingStars({
  rating,
  count,
  showText = true,
  className,
}: RatingStarsProps) {
  // Generate stars array
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.4;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className={`flex items-center gap-1 text-brass ${className}`}>
      <div className="flex items-center">
        {/* Full Stars */}
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star key={`full-${i}`} className="h-3.5 w-3.5 fill-current stroke-current" />
        ))}

        {/* Half Star */}
        {hasHalfStar && <StarHalf className="h-3.5 w-3.5 fill-current stroke-current" />}

        {/* Empty Stars */}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <Star key={`empty-${i}`} className="h-3.5 w-3.5 text-steel/30 stroke-current" />
        ))}
      </div>

      {showText && (
        <span className="font-mono text-xs text-steel pl-0.5">
          {rating.toFixed(1)}
          {count !== undefined && <span className="font-sans"> ({count})</span>}
        </span>
      )}
    </div>
  );
}
