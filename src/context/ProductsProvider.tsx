import { useState, type ReactNode } from "react";

import { products as initialProducts } from "../data/products";
import type { Product } from "../types/product";
import { ProductsContext, type ProductInput } from "./productsContext";

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const getProduct = (id: string) => products.find((product) => product.product_id === id);

  const addProduct = (input: ProductInput) => {
    const newProduct: Product = {
      product_id: `local-${Date.now()}`,
      images: [input.thumbnail_url],
      created_at: new Date().toISOString().slice(0, 10),
      ...input,
    };
    setProducts((prev) => [newProduct, ...prev]);
  };

  const updateProduct = (id: string, input: ProductInput) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.product_id === id
          ? { ...product, ...input, images: [input.thumbnail_url] }
          : product
      )
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((product) => product.product_id !== id));
  };

  return (
    <ProductsContext.Provider value={{ products, getProduct, addProduct, updateProduct, deleteProduct }}>
      {children}
    </ProductsContext.Provider>
  );
}
