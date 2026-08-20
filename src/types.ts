export interface Movie {
  id: string;
  tmdbId?: number;
  title: string;
  originalTitle?: string;
  genres: string[];
  description: string;
  keywords: string[];
  director: string;
  cast: string[];
  releaseYear: number;
  rating: number; // Average rating (e.g. 8.7 or 4.8)
  voteCount: number;
  popularity?: number;
  posterUrl: string;
  backdropUrl: string;
  duration: number; // in minutes
  language: string;
  country: string;
  region?: string;
  tags: string[];
  trailerYoutubeKey?: string;
}

export interface UserRating {
  userId: string;
  movieId: string;
  rating: number; // 1 to 5
  timestamp: number;
}

export interface UserInteraction {
  userId: string;
  movieId: string;
  type: 'view' | 'like' | 'favorite' | 'rate' | 'watch';
  timestamp: number;
  rating?: number;
}

export interface UserProfile {
  id: string;
  name?: string;
  username: string;
  email: string;
  passwordHash?: string;
  preferredGenres: string[];
  selectedFavoriteMovieIds: string[];
  ratings: Record<string, number>; // movieId -> rating (1-5)
  favorites: string[]; // movieIds
  likes: string[]; // movieIds
  watchHistory: string[]; // movieIds
  language?: string; // 'en' | 'am' | 'ar' | etc.
  country?: string; // 'Ethiopia' | 'United States' | 'South Korea' etc.
  preferredLanguages?: string[];
  preferredCountries?: string[];
  themeMode?: 'dark' | 'cinematic' | 'amoled';
  recommendationPersonalization?: boolean;
  historyTracking?: boolean;
  isNewUser?: boolean;
  createdAt?: string;
}

export interface AuthSession {
  user: UserProfile;
  token: string;
}

export interface SignUpData {
  name: string;
  email: string;
  password: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface ForgotPasswordData {
  email: string;
  newPassword?: string;
}

export interface RecommendationScore {
  movieId: string;
  movie: Movie;
  contentScore: number; // 0 to 1
  collaborativeScore: number; // 0 to 1
  finalScore: number; // 0 to 1
  predictedRating?: number; // 1 to 5 scale
  matchPercentage: number; // 0 to 100%
  matchedGenres: string[];
  matchedKeywords: string[];
  similarToUserMovies: {
    movieId: string;
    movieTitle: string;
    similarity: number;
  }[];
  explanation?: string;
  isColdStart?: boolean;
}

export interface RecommendationWeights {
  contentWeight: number; // e.g. 0.6
  collaborativeWeight: number; // e.g. 0.4
  minSimilarityThreshold: number; // e.g. 0.1
  latentFactors: number; // e.g. 8
  explorationRate: number; // e.g. 0.1 (bonus for high-rated diverse items)
}

export interface MetricAtK {
  at3: number;
  at5: number;
  at10: number;
}

export interface EvaluationMetrics {
  rmse: number;
  mae: number;
  precisionAtK: MetricAtK & {
    list?: {
      k: number;
      precision: number;
      recall: number;
      f1Score: number;
    }[];
  };
  recallAtK: MetricAtK;
  mapAtK: MetricAtK;
  ndcgAtK: MetricAtK;
  coveragePercentage: number;
  catalogCoveragePercent: number;
  intraListDiversity: number;
  serendipityIndex: number;
  totalMovies: number;
  totalUsers: number;
  totalRatings: number;
  testUsersCount: number;
  testRatingsCount: number;
  avgLatencyMs: number;
  meanAlgorithmLatencyMs: number;
  contentOnlyPrecision: number;
  collabOnlyPrecision: number;
  hybridPrecision: number;
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  userPromptTemplate: string;
  temperature: number;
}

export interface PromptTestResult {
  promptId: string;
  promptName: string;
  generatedText: string;
  latencyMs: number;
  modelUsed: string;
  rubricScores: {
    accuracy: number; // 1-5
    relevance: number; // 1-5
    consistency: number; // 1-5
    clarity: number; // 1-5
    hallucinationRisk: 'Low' | 'Medium' | 'High';
    usefulness: number; // 1-5
  };
  critique: string;
}

export interface TFIDFDocument {
  id: string;
  tokens: string[];
  termFrequencies: Record<string, number>;
  vector: number[];
  topKeywords: { term: string; score: number }[];
}
