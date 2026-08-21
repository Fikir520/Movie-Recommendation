import { Movie, RecommendationScore, RecommendationWeights, UserProfile } from '../types.js';
import { TFIDFEngine } from './tfidf.js';
import { MatrixFactorizationEngine } from './collaborative.js';

export class HybridRecommendationEngine {
  private defaultWeights: RecommendationWeights = {
    contentWeight: 0.6,
    collaborativeWeight: 0.4,
    minSimilarityThreshold: 0.05,
    latentFactors: 8,
    explorationRate: 0.05
  };

  constructor(
    private movies: Movie[],
    private tfidfEngine: TFIDFEngine,
    private mfEngine: MatrixFactorizationEngine
  ) {}

  /**
   * Generates hybrid recommendations for a given user profile, factoring in multicultural
   * country and language signals alongside genres, ratings, and SVD collaborative matrices.
   */
  public recommend(
    userProfile: UserProfile,
    options?: {
      weights?: Partial<RecommendationWeights>;
      limit?: number;
      filterWatched?: boolean;
      genreFilter?: string;
    }
  ): RecommendationScore[] {
    const weights: RecommendationWeights = {
      ...this.defaultWeights,
      ...(options?.weights || {})
    };

    const limit = options?.limit ?? 12;
    const filterWatched = options?.filterWatched ?? true;
    const genreFilter = options?.genreFilter;

    // Determine Cold Start state
    const totalInteractions = Object.keys(userProfile.ratings || {}).length + (userProfile.likes || []).length + (userProfile.favorites || []).length;
    const isColdStart = totalInteractions <= 1;

    // Adjust effective weights for cold start
    let effectiveContentWeight = weights.contentWeight;
    let effectiveCollabWeight = weights.collaborativeWeight;

    if (isColdStart) {
      // For cold start users, rely predominantly on content, country focus & preferred genres
      effectiveContentWeight = 0.95;
      effectiveCollabWeight = 0.05;
    } else if (totalInteractions < 4) {
      // Smooth transitional blend
      effectiveContentWeight = 0.75;
      effectiveCollabWeight = 0.25;
    }

    // Normalize weights to sum to 1
    const weightSum = effectiveContentWeight + effectiveCollabWeight;
    effectiveContentWeight /= weightSum;
    effectiveCollabWeight /= weightSum;

    // 1. Calculate Content Scores via TF-IDF & Cosine Similarity with International Signals
    const contentResults = this.tfidfEngine.calculateContentScores({
      preferredGenres: userProfile.preferredGenres || [],
      favoriteMovieIds: userProfile.selectedFavoriteMovieIds || [],
      ratings: userProfile.ratings || {},
      likes: userProfile.likes || [],
      country: userProfile.country,
      preferredCountries: userProfile.preferredCountries || [],
      preferredLanguages: userProfile.preferredLanguages || []
    });

    // 2. Calculate Collaborative Scores via Matrix Factorization
    const collabResults = this.mfEngine.calculateCollaborativeScores(userProfile);

    // Set of movies already consumed or rated negatively (<= 2 stars)
    const watchedSet = new Set([
      ...(userProfile.watchHistory || []),
      ...Object.keys(userProfile.ratings || {})
    ]);

    const results: RecommendationScore[] = [];

    for (const movie of this.movies) {
      // Optional Genre filter
      if (genreFilter && !(movie.genres || []).includes(genreFilter)) {
        continue;
      }

      // Filter watched movies unless specified otherwise
      if (filterWatched && watchedSet.has(movie.id)) {
        continue;
      }

      const cData = contentResults.get(movie.id) || {
        score: 0.1,
        matchedGenres: [],
        matchedKeywords: [],
        similarMovies: []
      };

      const mfData = collabResults.get(movie.id) || {
        collaborativeScore: 0.5,
        predictedRating: 3.5,
        userBias: 0,
        movieBias: 0
      };

      const contentScore = Number(cData.score.toFixed(4));
      const collaborativeScore = Number(mfData.collaborativeScore.toFixed(4));

      // Formula: Final Score = w_content * Content Score + w_collab * Collaborative Score
      let finalScore = (effectiveContentWeight * contentScore) + (effectiveCollabWeight * collaborativeScore);

      // Minor exploration bonus based on overall movie quality
      finalScore += ((movie.rating || 7.0) / 10.0) * weights.explorationRate;

      // Gentle boost if movie matches user's preferred country / language
      if (userProfile.country && movie.country === userProfile.country) {
        finalScore += 0.04;
      }

      // Bound between 0 and 1
      finalScore = Math.max(0.01, Math.min(0.99, finalScore));

      // Match percentage for UI display (e.g. 96% Match)
      const matchPercentage = Math.round(finalScore * 100);

      // Generate concise algorithmic explanation baseline with regional awareness
      let explanation = '';
      if (userProfile.country && movie.country === userProfile.country && cData.matchedGenres.length > 0) {
        explanation = `Featured ${movie.country} cinema highlight aligning with your interest in ${cData.matchedGenres.slice(0, 2).join(' & ')}.`;
      } else if (cData.similarMovies.length > 0 && cData.matchedGenres.length > 0) {
        explanation = `Matches your interest in ${cData.matchedGenres.slice(0, 2).join(' & ')} and shares themes with "${cData.similarMovies[0].movieTitle}".`;
      } else if (cData.matchedGenres.length > 0) {
        explanation = `Aligned with your preferred genres (${cData.matchedGenres.join(', ')}) with strong collaborative rating affinity.`;
      } else if (cData.similarMovies.length > 0) {
        explanation = `Highly similar in style and narrative tone to "${cData.similarMovies[0].movieTitle}".`;
      } else {
        explanation = `Recommended based on similar viewer taste profiles and global critical acclaim.`;
      }

      results.push({
        movieId: movie.id,
        movie,
        contentScore,
        collaborativeScore,
        finalScore: Number(finalScore.toFixed(4)),
        predictedRating: mfData.predictedRating,
        matchPercentage,
        matchedGenres: cData.matchedGenres,
        matchedKeywords: cData.matchedKeywords,
        similarToUserMovies: cData.similarMovies,
        explanation,
        isColdStart
      });
    }

    // Sort by Final Score descending
    results.sort((a, b) => b.finalScore - a.finalScore);

    return results.slice(0, limit);
  }

  /**
   * "Because You Watched / Liked X" recommendation
   */
  public recommendSimilarTo(movieId: string, limit: number = 6): { movie: Movie; similarity: number; sharedKeywords: string[] }[] {
    const rawSimilar = this.tfidfEngine.getSimilarMovies(movieId, limit * 2);
    const baseDoc = this.tfidfEngine.getDocumentMetadata(movieId);
    const baseKeywords = new Set((baseDoc?.topKeywords || []).map(k => k.term));

    return rawSimilar.slice(0, limit).map(item => {
      const otherDoc = this.tfidfEngine.getDocumentMetadata(item.movieId);
      const otherKeywords = (otherDoc?.topKeywords || []).map(k => k.term);
      const sharedKeywords = otherKeywords.filter(k => baseKeywords.has(k));

      return {
        movie: item.movie,
        similarity: Number(item.similarity.toFixed(3)),
        sharedKeywords
      };
    });
  }
}
