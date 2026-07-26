import { createContext } from "react";

import type { Product } from "../types/product";

export interface ProductInput {
  name: string;
  price: number;
  category: string;
  description: string;
  stock_qty: number;
  thumbnail_url: string;
}

export interface ProductsContextValue {
  products: Product[];
  getProduct: (id: string) => Product | undefined;
  addProduct: (input: ProductInput) => void;
  updateProduct: (id: string, input: ProductInput) => void;
  deleteProduct: (id: string) => void;
}

export const ProductsContext = createContext<ProductsContextValue | undefined>(undefined);
