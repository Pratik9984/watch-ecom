export interface CategoryDefinition {
  id: string;
  name: string;
  slug: string;
  order: number;
}

export const CATEGORIES: CategoryDefinition[] = [
  { id: "classic", name: "Classic", slug: "classic", order: 1 },
  { id: "chronograph", name: "Chronograph", slug: "chronograph", order: 2 },
  { id: "automatic", name: "Automatic", slug: "automatic", order: 3 },
  { id: "minimalist", name: "Minimalist", slug: "minimalist", order: 4 },
  { id: "diver", name: "Diver", slug: "diver", order: 5 },
] as const;

export const CATEGORY_MAP = new Map(
  CATEGORIES.map((cat) => [cat.slug, cat])
);
