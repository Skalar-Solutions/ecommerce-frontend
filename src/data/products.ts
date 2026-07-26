import type { Product } from "../types/product";

export type SortOption = "newest" | "oldest" | "price_asc" | "price_desc";

export const products: Product[] = [
  {
    product_id: "1",
    thumbnail_url: "https://picsum.photos/seed/1/400/400",
    images: [
      "https://picsum.photos/seed/1/600/600",
      "https://picsum.photos/seed/1a/600/600",
      "https://picsum.photos/seed/1b/600/600",
    ],
    name: "Kaos Polos Katun",
    price: 89000,
    description: "Kaos katun combed 24s, adem dipakai harian, tersedia berbagai ukuran.",
    stock_qty: 12,
    created_at: "2026-07-12",
    category: "Apparel",
  },
  {
    product_id: "2",
    thumbnail_url: "https://picsum.photos/seed/2/400/400",
    images: ["https://picsum.photos/seed/2/600/600", "https://picsum.photos/seed/2a/600/600"],
    name: "Celana Chino Slim Fit",
    price: 219000,
    description: "Chino slim fit bahan stretch, nyaman dipakai kerja maupun santai.",
    stock_qty: 5,
    created_at: "2026-07-11",
    category: "Apparel",
  },
  {
    product_id: "3",
    thumbnail_url: "https://picsum.photos/seed/3/400/400",
    images: ["https://picsum.photos/seed/3/600/600"],
    name: "Sepatu Sneakers Putih",
    price: 349000,
    description: "Sneakers putih clean, cocok buat outfit apapun.",
    stock_qty: 0,
    created_at: "2026-07-10",
    category: "Footwear",
  },
  {
    product_id: "4",
    thumbnail_url: "https://picsum.photos/seed/4/400/400",
    images: ["https://picsum.photos/seed/4/600/600"],
    name: "Tas Ransel Kanvas",
    price: 275000,
    description: "Ransel kanvas tebal, muat laptop 14 inci.",
    stock_qty: 8,
    created_at: "2026-07-09",
    category: "Accessories",
  },
  {
    product_id: "5",
    thumbnail_url: "https://picsum.photos/seed/5/400/400",
    images: ["https://picsum.photos/seed/5/600/600"],
    name: "Jaket Bomber",
    price: 399000,
    description: "Jaket bomber water-resistant, cocok buat cuaca dingin.",
    stock_qty: 3,
    created_at: "2026-07-08",
    category: "Apparel",
  },
  {
    product_id: "6",
    thumbnail_url: "https://picsum.photos/seed/6/400/400",
    images: ["https://picsum.photos/seed/6/600/600"],
    name: "Topi Baseball",
    price: 65000,
    description: "Topi baseball adjustable, bahan katun twill.",
    stock_qty: 20,
    created_at: "2026-07-07",
    category: "Accessories",
  },
  {
    product_id: "7",
    thumbnail_url: "https://picsum.photos/seed/7/400/400",
    images: ["https://picsum.photos/seed/7/600/600"],
    name: "Kemeja Flanel",
    price: 159000,
    description: "Kemeja flanel motif kotak, bahan tebal nyaman.",
    stock_qty: 7,
    created_at: "2026-07-06",
    category: "Apparel",
  },
  {
    product_id: "8",
    thumbnail_url: "https://picsum.photos/seed/8/400/400",
    images: ["https://picsum.photos/seed/8/600/600"],
    name: "Dompet Kulit",
    price: 129000,
    description: "Dompet kulit asli, slot kartu banyak, tipis di kantong.",
    stock_qty: 15,
    created_at: "2026-07-05",
    category: "Accessories",
  },
  {
    product_id: "9",
    thumbnail_url: "https://picsum.photos/seed/9/400/400",
    images: ["https://picsum.photos/seed/9/600/600"],
    name: "Jam Tangan Analog",
    price: 459000,
    description: "Jam tangan analog tahan air, tali kulit genuine.",
    stock_qty: 4,
    created_at: "2026-07-04",
    category: "Accessories",
  },
  {
    product_id: "10",
    thumbnail_url: "https://picsum.photos/seed/10/400/400",
    images: ["https://picsum.photos/seed/10/600/600"],
    name: "Kacamata Hitam",
    price: 99000,
    description: "Kacamata hitam UV protection, frame ringan.",
    stock_qty: 9,
    created_at: "2026-07-03",
    category: "Accessories",
  },
  {
    product_id: "11",
    thumbnail_url: "https://picsum.photos/seed/11/400/400",
    images: ["https://picsum.photos/seed/11/600/600"],
    name: "Sandal Slide",
    price: 79000,
    description: "Sandal slide empuk, sol anti-slip.",
    stock_qty: 18,
    created_at: "2026-07-02",
    category: "Footwear",
  },
  {
    product_id: "12",
    thumbnail_url: "https://picsum.photos/seed/12/400/400",
    images: ["https://picsum.photos/seed/12/600/600"],
    name: "Ikat Pinggang Kulit",
    price: 109000,
    description: "Ikat pinggang kulit asli, gesper stainless.",
    stock_qty: 10,
    created_at: "2026-07-01",
    category: "Accessories",
  },
];

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.product_id === id);
}

// Placeholder "query layer" — sekarang filter/sort client-side di atas mock data,
// nanti diganti fetch(`/products?q=${query}&sort=${sortBy}`) tanpa ubah signature-nya.
export function filterAndSortProducts(query: string, sortBy: SortOption): Product[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = normalizedQuery
    ? products.filter(
        (product) =>
          product.name.toLowerCase().includes(normalizedQuery) ||
          product.description.toLowerCase().includes(normalizedQuery)
      )
    : products;

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.created_at.localeCompare(a.created_at);
      case "oldest":
        return a.created_at.localeCompare(b.created_at);
      case "price_asc":
        return a.price - b.price;
      case "price_desc":
        return b.price - a.price;
      default:
        return 0;
    }
  });
}