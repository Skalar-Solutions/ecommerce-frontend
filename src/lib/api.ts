const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export type UserRole = "customer" | "owner";

export interface AuthMeResponse {
  email: string;
  role: UserRole;
}

export async function getAuthMe(): Promise<AuthMeResponse | null> {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    credentials: "include",
  });

  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error(`GET /auth/me failed with status ${res.status}`);
  }

  return res.json();
}

export async function logoutRequest(): Promise<void> {
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}

export function getGoogleLoginUrl(redirectPath?: string): string {
  const url = new URL(`${API_BASE_URL}/auth/google/login`);
  if (redirectPath) {
    url.searchParams.set("redirect", redirectPath);
  }
  return url.toString();
}

export interface CreateOrderItem {
  product_id: string;
  qty: number;
}

export interface CreateOrderPayload {
  items: CreateOrderItem[];
  full_name: string;
  phone_number: string;
  shipping_address: string;
  city: string;
  postal_code: string;
}

export interface CreateOrderResponse {
  order_id: string;
  invoice_url: string;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function createOrder(payload: CreateOrderPayload): Promise<CreateOrderResponse> {
  const res = await fetch(`${API_BASE_URL}/orders`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.message ?? `Failed to create order (status ${res.status})`);
  }

  return res.json();
}

export interface ProductListItem {
  product_id: string;
  thumbnail_url: string;
  name: string;
  price: number;
  stock_qty: number;
}

export type ProductSortOption = "newest" | "oldest" | "price_asc" | "price_desc";

export async function getProducts(query?: string, sort?: ProductSortOption): Promise<ProductListItem[]> {
  const url = new URL(`${API_BASE_URL}/products`);
  if (query) url.searchParams.set("q", query);
  if (sort) url.searchParams.set("sort", sort);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new ApiError(res.status, `Failed to fetch products (status ${res.status})`);
  }
  return res.json();
}

export interface ProductDetailResponse {
  product_id: string;
  images: string[];
  name: string;
  price: number;
  description: string;
  stock_qty: number;
}

export async function getProduct(id: string): Promise<ProductDetailResponse> {
  const res = await fetch(`${API_BASE_URL}/products/${id}`);
  if (res.status === 404) {
    throw new ApiError(404, "Produk tidak ditemukan");
  }
  if (!res.ok) {
    throw new ApiError(res.status, `Failed to fetch product (status ${res.status})`);
  }
  return res.json();
}