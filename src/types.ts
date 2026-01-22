export type ApiProductRating = {
  rate: number;
  count: number;
};
export type ApiProduct = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: ApiProductRating;
};

export type ProductDraft = {
  title: string;
  price: string;
  category: string;
  description: string;
  image?: string;
};
