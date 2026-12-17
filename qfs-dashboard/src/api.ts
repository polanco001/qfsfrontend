const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

if (!rawBase) {
  throw new Error('VITE_API_BASE_URL is not set. Add it to your .env file.');
}

export const API_URL = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;
export const SERVER_URL = API_URL.replace(/\/api$/, '');
export const SOCKET_URL = SERVER_URL;
