export interface Product {
  product_id: string;
  thumbnail_url: string;
  images: string[];
  name: string;
  price: number;
  description: string;
  stock_qty: number;
  created_at: string;
  category: string;
}