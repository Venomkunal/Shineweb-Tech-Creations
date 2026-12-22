export const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');
export const TOKEN_KEY = 'shineweb_admin_token';
export const USER_KEY = 'shineweb_admin_user';
export type AdminUser = { id: string; name: string; email: string; role: 'admin' | 'editor' };
export async function apiRequest<T = any>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(init.headers || {}) }, cache: 'no-store' });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || `Request failed (${response.status})`);
  return result as T;
}
