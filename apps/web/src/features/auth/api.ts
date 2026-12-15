import { apiFetch } from "@/lib/api/client";
import type { AuthResponse, Me } from "@/lib/api/types";

export function loginRequest(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
}

export function registerRequest(
  displayName: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: { display_name: displayName, email, password },
    auth: false,
  });
}

export function logoutRequest(): Promise<void> {
  return apiFetch<void>("/auth/logout", { method: "POST", auth: false });
}

export function fetchMe(): Promise<Me> {
  return apiFetch<Me>("/me");
}
