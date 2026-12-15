import { apiFetch } from "@/lib/api/client";
import type { Me, Prefs, User } from "@/lib/api/types";

export function fetchProfile(): Promise<Me> {
  return apiFetch<Me>("/me");
}

export function updateName(displayName: string): Promise<User> {
  return apiFetch<User>("/me", { method: "PATCH", body: { display_name: displayName } });
}

export function updatePrefs(patch: Partial<Prefs>): Promise<Prefs> {
  return apiFetch<Prefs>("/me/prefs", { method: "PATCH", body: patch });
}

export function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  return apiFetch<void>("/me/password", {
    method: "POST",
    body: { current_password: currentPassword, new_password: newPassword },
  });
}
