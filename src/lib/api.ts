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
  category: string | null;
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
  category: string | null;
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

export interface OrderItem {
  name: string;
  price: number;
  qty: number;
  subtotal: number;
  thumbnail_url: string;
}

export interface ShippingInfo {
  email: string;
  full_name: string;
  phone_number: string;
  shipping_address: string;
  city: string;
  postal_code: string;
}

export type PaymentStatus = "pending" | "paid" | "failed";

export interface GetOrderResponse {
  order_id: string;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  order_summary: {
    items: OrderItem[];
    shipping_info: ShippingInfo;
  };
}

export async function getOrder(orderId: string): Promise<GetOrderResponse> {
  const res = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
    credentials: "include",
  });

  if (res.status === 404) {
    throw new ApiError(404, "Pesanan tidak ditemukan");
  }
  if (res.status === 403) {
    throw new ApiError(403, "Anda tidak memiliki akses ke pesanan ini");
  }
  if (!res.ok) {
    throw new ApiError(res.status, `Failed to fetch order (status ${res.status})`);
  }

  return res.json();
}

export interface AdminProduct {
  product_id: string;
  name: string;
  price: number;
  description: string;
  stock_qty: number;
  image_url: string | null;
  category: string | null;
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
  const res = await fetch(`${API_BASE_URL}/admin/products`, {
    credentials: "include",
  });

  if (res.status === 401) {
    throw new ApiError(401, "Sesi Anda sudah berakhir. Silakan login ulang.");
  }
  if (res.status === 403) {
    throw new ApiError(403, "Anda tidak memiliki akses ke halaman produk admin.");
  }
  if (!res.ok) {
    throw new ApiError(res.status, `Failed to fetch admin products (status ${res.status})`);
  }

  return res.json();
}

export interface AdminProductWritePayload {
  name: string;
  price: number;
  description: string;
  stock_qty: number;
  image_url: string | null;
  category: string | null;
}

async function handleAdminProductWriteResponse(res: Response): Promise<AdminProduct> {
  if (res.status === 401) {
    throw new ApiError(401, "Sesi Anda sudah berakhir. Silakan login ulang.");
  }
  if (res.status === 403) {
    throw new ApiError(403, "Anda tidak memiliki akses untuk mengubah produk.");
  }
  if (res.status === 404) {
    throw new ApiError(404, "Produk tidak ditemukan.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.message ?? `Failed to save product (status ${res.status})`);
  }
  return res.json();
}

export async function createAdminProduct(payload: AdminProductWritePayload): Promise<AdminProduct> {
  const res = await fetch(`${API_BASE_URL}/admin/products`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleAdminProductWriteResponse(res);
}

export async function updateAdminProduct(
  productId: string,
  payload: AdminProductWritePayload
): Promise<AdminProduct> {
  const res = await fetch(`${API_BASE_URL}/admin/products/${productId}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleAdminProductWriteResponse(res);
}

export async function deleteAdminProduct(productId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/admin/products/${productId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (res.status === 401) {
    throw new ApiError(401, "Sesi Anda sudah berakhir. Silakan login ulang.");
  }
  if (res.status === 403) {
    throw new ApiError(403, "Anda tidak memiliki akses untuk menghapus produk.");
  }
  if (res.status === 404) {
    throw new ApiError(404, "Produk tidak ditemukan.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.message ?? `Failed to delete product (status ${res.status})`);
  }
}

// Enum sesuai backend (domain/order/model.go) — beda dari nilai lama di
// src/types/adminOrder.ts (mock, pakai pending|processing|completed).
export type FulfillmentStatus = "pending" | "diproses" | "selesai";

export interface AdminOrderListItem {
  order_id: string;
  customer_name: string;
  total: number;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  created_at: string;
}

export async function getAdminOrders(): Promise<AdminOrderListItem[]> {
  const res = await fetch(`${API_BASE_URL}/admin/orders`, {
    credentials: "include",
  });

  if (res.status === 401) {
    throw new ApiError(401, "Sesi Anda sudah berakhir. Silakan login ulang.");
  }
  if (res.status === 403) {
    throw new ApiError(403, "Anda tidak memiliki akses ke halaman order admin.");
  }
  if (!res.ok) {
    throw new ApiError(res.status, `Failed to fetch admin orders (status ${res.status})`);
  }

  return res.json();
}

export async function updateOrderFulfillmentStatus(
  orderId: string,
  status: FulfillmentStatus
): Promise<AdminOrderListItem> {
  const res = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fulfillment_status: status }),
  });

  if (res.status === 401) {
    throw new ApiError(401, "Sesi Anda sudah berakhir. Silakan login ulang.");
  }
  if (res.status === 403) {
    throw new ApiError(403, "Anda tidak memiliki akses untuk mengubah status order.");
  }
  if (res.status === 404) {
    throw new ApiError(404, "Order tidak ditemukan — mungkin sudah dihapus di sesi lain.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.message ?? `Failed to update order status (status ${res.status})`);
  }

  return res.json();
}
