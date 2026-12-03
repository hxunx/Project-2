export type SkinType = "Combination" | "Dry" | "Normal" | "Oily" | "Sensitive";

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  rating: number | null;
  ingredients: string[];
  skinTypes: SkinType[];
};

export type ProductCatalog = {
  source: {
    dataset: string;
    url: string;
    generatedAt: string;
    inputFile: string;
    initialRows: number;
    retainedRows: number;
    cleaningNotes: string[];
  };
  products: Product[];
};
