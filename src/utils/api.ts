const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return rawApiBase ? `${rawApiBase}${cleanPath}` : cleanPath;
}

export const API_FETCH_CREDENTIALS: RequestCredentials = rawApiBase ? 'include' : 'same-origin';
