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