export interface User {
  id: number;
  email: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CatalogSong {
  appleCatalogId: string | number;
  title: string;
  artistName: string;
  genre: string;
  releaseDate: string;
  artworkUrl: string;
  durationMs: number;
  trackCount?: number;
}

export interface SavedSong {
  id: number;
  userId?: number;
  appleCatalogId: string | number;
  title: string;
  artistName: string;
  genre: string;
  releaseDate: string;
  artworkUrl: string;
  durationMs: number;
  trackCount?: number;
  userRating: number;
  userNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SaveSongPayload {
  appleCatalogId: string | number;
  title: string;
  artistName: string;
  genre: string;
  releaseDate: string;
  artworkUrl: string;
  durationMs: number;
  userRating: number;
  userNotes?: string;
}

export interface UpdateSongPayload {
  userRating: number;
  userNotes?: string;
}

export interface Recommendation {
  title: string;
  artistName: string;
  genre: string;
  rationale: string;
}

export interface RecommendationsResponse {
  recommendations: Recommendation[];
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `HTTP error ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData && (errorData.message || errorData.error)) {
        errorMessage = errorData.message || errorData.error;
      }
    } catch {
      // Ignore JSON parse errors for non-JSON error responses
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const api = {
  // Auth
  register: (email: string, password: string): Promise<AuthResponse> => {
    return fetchApi<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  login: (email: string, password: string): Promise<AuthResponse> => {
    return fetchApi<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  // Catalog
  searchCatalog: (query: string): Promise<CatalogSong[]> => {
    return fetchApi<CatalogSong[]>(`/api/catalog/search?query=${encodeURIComponent(query)}`);
  },

  // Library
  getLibrary: (): Promise<SavedSong[]> => {
    return fetchApi<SavedSong[]>('/api/library');
  },

  saveSong: (payload: SaveSongPayload): Promise<SavedSong> => {
    return fetchApi<SavedSong>('/api/library', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateSong: (id: number, payload: UpdateSongPayload): Promise<SavedSong> => {
    return fetchApi<SavedSong>(`/api/library/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteSong: (id: number): Promise<void> => {
    return fetchApi<void>(`/api/library/${id}`, {
      method: 'DELETE',
    });
  },

  // Recommendations
  getRecommendations: (): Promise<RecommendationsResponse> => {
    return fetchApi<RecommendationsResponse>('/api/recommendations');
  },
};
