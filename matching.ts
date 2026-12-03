import type { Product, SkinType } from "@/lib/types";

export type Filters = {
  search: string;
  category: string;
  skinType: "All" | SkinType;
  include: string[];
  avoid: string[];
  maxPrice: number;
  sort: "rating" | "price-asc" | "price-desc" | "ingredients";
};

export function normalize(text: string): string {
  return text.toLowerCase().normalize("NFKC").replace(/\s+/g, " ").trim();
}

// Compare complete ingredient names, also recognizing an explicit parenthesized
// alias such as "fragrance (parfum)". Never use substring checks (e.g.,
// "glycerin" must not match "ethylhexylglycerin").
export function matchesIngredient(ingredient: string, wanted: string): boolean {
  const token = normalize(ingredient);
  const needle = normalize(wanted);
  if (!needle) return false;
  if (token === needle) return true;
  const primary = token.replace(/\s*\([^)]*\)/g, "").trim();
  if (primary === needle) return true;
  const aliases = [...token.matchAll(/\(([^)]*)\)/g)].map((m) => normalize(m[1]));
  return aliases.includes(needle);
}

export function hasIngredient(product: Product, ingredient: string): boolean {
  return product.ingredients.some((item) => matchesIngredient(item, ingredient));
}

export function applyFilters(products: Product[], filters: Filters): Product[] {
  const q = normalize(filters.search);
  const list = products.filter((p) => {
    if (q && !normalize(`${p.name} ${p.brand}`).includes(q)) return false;
    if (filters.category !== "All" && p.category !== filters.category) return false;
    if (filters.skinType !== "All" && !p.skinTypes.includes(filters.skinType)) return false;
    if (p.price > filters.maxPrice) return false;
    if (!filters.include.every((v) => hasIngredient(p, v))) return false;
    if (filters.avoid.some((v) => hasIngredient(p, v))) return false;
    return true;
  });
  return list.sort((a, b) => {
    if (filters.sort === "price-asc") return a.price - b.price || a.name.localeCompare(b.name);
    if (filters.sort === "price-desc") return b.price - a.price || a.name.localeCompare(b.name);
    if (filters.sort === "ingredients") return b.ingredients.length - a.ingredients.length || a.name.localeCompare(b.name);
    return (b.rating ?? -1) - (a.rating ?? -1) || a.price - b.price;
  });
}

export function ingredientComparison(a: Product, b: Product) {
  const left = new Set(a.ingredients.map(normalize));
  const right = new Set(b.ingredients.map(normalize));
  const common = [...left].filter((s) => right.has(s)).sort();
  const onlyA = [...left].filter((s) => !right.has(s)).sort();
  const onlyB = [...right].filter((s) => !left.has(s)).sort();
  const union = new Set([...left, ...right]).size;
  return { common, onlyA, onlyB, similarity: union ? common.length / union : 0 };
}

export function cheaperAlternatives(reference: Product, products: Product[], limit = 3) {
  return products
    .filter((p) => p.category === reference.category && p.id !== reference.id && p.price < reference.price)
    .map((p) => ({ product: p, ...ingredientComparison(reference, p) }))
    .sort((a, b) => b.similarity - a.similarity || a.product.price - b.product.price)
    .slice(0, limit);
}

export function getIngredientFrequency(products: Product[], n = 10): { ingredient: string; count: number }[] {
  const count = new Map<string, number>();
  products.forEach((p) => new Set(p.ingredients.map(normalize)).forEach((v) => count.set(v, (count.get(v) ?? 0) + 1)));
  return [...count.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([ingredient, value]) => ({ ingredient, count: value }));
}
