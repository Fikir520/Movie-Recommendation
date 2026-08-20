import { Movie, UserProfile, RecommendationScore, EvaluationMetrics, PromptTemplate, PromptTestResult } from '../types.js';

export async function fetchMovies(params?: { genre?: string; sort?: string; limit?: number; q?: string }): Promise<Movie[]> {
  const query = new URLSearchParams();
  if (params?.genre) query.set('genre', params.genre);
  if (params?.sort) query.set('sort', params.sort);
  if (params?.limit) query.set('limit', params.limit.toString());
  if (params?.q) query.set('q', params.q);

  const res = await fetch(`/api/movies?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch movies');
  const data = await res.json();
  return data.movies;
}

export async function fetchMovieDetails(id: string): Promise<{ movie: Movie; tfidfKeywords: { term: string; score: number }[] }> {
  const res = await fetch(`/api/movies/${id}`);
  if (!res.ok) throw new Error('Failed to fetch movie details');
  return res.json();
}

export async function searchMovies(params: {
  q?: string;
  genre?: string;
  minYear?: number;
  maxYear?: number;
  minRating?: number;
}): Promise<Movie[]> {
  const query = new URLSearchParams();
  if (params.q) query.set('q', params.q);
  if (params.genre) query.set('genre', params.genre);
  if (params.minYear) query.set('minYear', params.minYear.toString());
  if (params.maxYear) query.set('maxYear', params.maxYear.toString());
  if (params.minRating) query.set('minRating', params.minRating.toString());

  const res = await fetch(`/api/movies/search?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to search movies');
  const data = await res.json();
  return data.results;
}

export async function fetchItemSimilar(movieId: string, limit: number = 6): Promise<{ movie: Movie; similarity: number; sharedKeywords: string[] }[]> {
  const res = await fetch(`/api/recommendations/item-similar/${movieId}?limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch similar movies');
  const data = await res.json();
  return data.recommendations;
}

export async function fetchUserProfiles(): Promise<UserProfile[]> {
  const res = await fetch('/api/user/profiles');
  if (!res.ok) throw new Error('Failed to fetch user profiles');
  const data = await res.json();
  return data.profiles;
}

export async function fetchUserProfile(userId: string): Promise<UserProfile> {
  const res = await fetch(`/api/user/profile/${userId}`);
  if (!res.ok) throw new Error('Failed to fetch user profile');
  const data = await res.json();
  return data.user;
}

export async function updateUserPreferences(payload: {
  userId: string;
  preferredGenres?: string[];
  selectedFavoriteMovieIds?: string[];
}): Promise<UserProfile> {
  const res = await fetch('/api/user/preferences', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to update preferences');
  const data = await res.json();
  return data.user;
}

export async function createUserProfile(payload: {
  username?: string;
  preferredGenres: string[];
  selectedFavoriteMovieIds: string[];
}): Promise<UserProfile> {
  const res = await fetch('/api/user/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to create user profile');
  const data = await res.json();
  return data.user;
}

export async function fetchRecommendations(
  userId: string,
  params?: {
    contentWeight?: number;
    collaborativeWeight?: number;
    limit?: number;
    filterWatched?: boolean;
    genre?: string;
  }
): Promise<{
  recommendations: RecommendationScore[];
  isColdStart: boolean;
  effectiveWeights: { contentWeight: number; collaborativeWeight: number };
}> {
  const query = new URLSearchParams();
  if (params?.contentWeight !== undefined) query.set('contentWeight', params.contentWeight.toString());
  if (params?.collaborativeWeight !== undefined) query.set('collaborativeWeight', params.collaborativeWeight.toString());
  if (params?.limit) query.set('limit', params.limit.toString());
  if (params?.filterWatched !== undefined) query.set('filterWatched', params.filterWatched.toString());
  if (params?.genre) query.set('genre', params.genre);

  const res = await fetch(`/api/recommendations/${userId}?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch recommendations');
  return res.json();
}

export async function submitRating(userId: string, movieId: string, rating: number): Promise<{ ratings: Record<string, number> }> {
  const res = await fetch('/api/ratings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, movieId, rating })
  });
  if (!res.ok) throw new Error('Failed to submit rating');
  return res.json();
}

export async function toggleFavorite(userId: string, movieId: string): Promise<{ isFavorited: boolean; favorites: string[] }> {
  const res = await fetch('/api/favorites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, movieId })
  });
  if (!res.ok) throw new Error('Failed to toggle favorite');
  return res.json();
}

export async function toggleLike(userId: string, movieId: string): Promise<{ isLiked: boolean; likes: string[] }> {
  const res = await fetch('/api/likes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, movieId })
  });
  if (!res.ok) throw new Error('Failed to toggle like');
  return res.json();
}

export async function fetchAIExplanation(payload: {
  userId: string;
  movieId: string;
  promptTemplateId?: string;
}): Promise<{
  explanation: string;
  source: 'gemini' | 'algorithmic_fallback';
  latencyMs: number;
  metrics: {
    contentScore: number;
    collaborativeScore: number;
    finalScore: number;
    matchPercentage: number;
    predictedRating: number;
    matchedGenres: string[];
    matchedKeywords: string[];
    similarMovies: { movieId: string; movieTitle: string; similarity: number }[];
  };
  promptDetails: {
    templateId: string;
    templateName: string;
    userPrompt: string;
    systemInstruction: string;
  };
}> {
  const res = await fetch('/api/recommendation/explanation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to generate AI explanation');
  return res.json();
}

export async function fetchPromptTemplates(): Promise<PromptTemplate[]> {
  const res = await fetch('/api/prompt-templates');
  if (!res.ok) throw new Error('Failed to fetch prompt templates');
  const data = await res.json();
  return data.templates;
}

export async function testPrompt(payload: {
  templateId?: string;
  customSystemInstruction?: string;
  customUserPrompt?: string;
  temperature?: number;
  testMovieId?: string;
  testUserId?: string;
}): Promise<PromptTestResult> {
  const res = await fetch('/api/prompt-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to test prompt');
  return res.json();
}

export async function fetchEvaluationMetrics(): Promise<EvaluationMetrics> {
  const res = await fetch('/api/evaluation');
  if (!res.ok) throw new Error('Failed to fetch evaluation metrics');
  const data = await res.json();
  return data.metrics;
}

export async function fetchEngineDiagnostics(): Promise<{
  rmse: number;
  vocabularySample: { term: string; idf: number; index: number }[];
  latentFactors: {
    userFactors: { userId: string; factors: number[] }[];
    movieFactors: { movieId: string; movieTitle: string; factors: number[] }[];
  };
  totalVocabSize: number;
  matrixShape: { users: number; movies: number; latentK: number };
}> {
  const res = await fetch('/api/engine/diagnostics');
  if (!res.ok) throw new Error('Failed to fetch engine diagnostics');
  return res.json();
}
