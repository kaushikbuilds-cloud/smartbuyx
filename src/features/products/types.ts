export type Product = {
  id: string;
  shop_id: string;
  name: string;
  description: string | null;
  price: number;
  images: { url: string }[];
  category: string | null;
  stock: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};
