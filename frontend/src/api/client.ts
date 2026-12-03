import axios from 'axios';
import { tokenStorage } from '@/lib/token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
});

// Ajoute le token à chaque requête
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token expiré ou invalide sur une route protégée : retour à la connexion
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.config?.url ?? '';
    if (error.response?.status === 401 && !url.startsWith('/auth/')) {
      tokenStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

// Transforme une erreur Axios en message lisible (messages de validation de NestJS inclus)
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Serveur injoignable';
    const message = error.response.data?.message;
    if (Array.isArray(message)) return message.join(', ');
    if (typeof message === 'string') return message;
    if (error.response.status === 429) return 'Trop de tentatives, réessayez plus tard.';
  }
  return 'Une erreur est survenue';
}