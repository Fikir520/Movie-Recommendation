import { Movie, TFIDFDocument } from '../types.js';

const STOPWORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can\'t', 'cannot', 'could',
  'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each', 'few', 'for',
  'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s',
  'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m',
  'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t',
  'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves',
  'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t', 'so', 'some',
  'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s', 'these',
  'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up',
  'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when',
  'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t', 'would',
  'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves', 'film', 'movie',
  'story', 'character', 'characters', 'world', 'life', 'set', 'tales', 'find', 'must', 'becomes', 'become', 'take', 'takes'
]);

export class TFIDFEngine {
  private vocabulary: Map<string, number> = new Map(); // term -> index
  private vocabList: string[] = [];
  private idfMap: Map<string, number> = new Map();
  private docVectors: Map<string, number[]> = new Map(); // movieId -> normalized vector
  private docMetadata: Map<string, TFIDFDocument> = new Map();
  private similarityMatrix: Map<string, Map<string, number>> = new Map();
  private initialized: boolean = false;

  constructor(private movies: Movie[]) {
    this.buildIndex();
  }

  public tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, ' ')
      .split(/[\s-]+/)
      .map(t => t.trim())
      .filter(t => t.length > 2 && !STOPWORDS.has(t));
  }

  /**
   * Combines all movie text attributes into a unified representation with feature weighting,
   * including genres, keywords, directors, cast, tags, country of origin, and language.
   */
  public extractMovieContent(movie: Movie): string {
    const titleRepeated = `${movie.title} `.repeat(3);
    const origTitle = movie.originalTitle ? `${movie.originalTitle} ` : '';
    const genresRepeated = (movie.genres || []).map(g => `${g} `.repeat(3)).join(' ');
    const keywordsRepeated = (movie.keywords || []).map(k => `${k} `.repeat(2)).join(' ');
    const directorRepeated = movie.director ? `${movie.director} `.repeat(3) : '';
    const castJoined = (movie.cast || []).join(' ');
    const tagsJoined = (movie.tags || []).map(t => `${t} `.repeat(2)).join(' ');
    const countryRepeated = movie.country ? `${movie.country} `.repeat(3) : '';
    const languageRepeated = movie.language ? `${movie.language} `.repeat(3) : '';
    const description = movie.description || '';

    return `${titleRepeated} ${origTitle} ${genresRepeated} ${countryRepeated} ${languageRepeated} ${keywordsRepeated} ${directorRepeated} ${castJoined} ${tagsJoined} ${description}`;
  }

  public buildIndex(): void {
    const rawDocs: { id: string; tokens: string[] }[] = [];
    const docFrequency: Map<string, number> = new Map();
    const totalDocs = this.movies.length;

    // 1. Tokenize all documents and track document frequencies
    for (const movie of this.movies) {
      const content = this.extractMovieContent(movie);
      const tokens = this.tokenize(content);
      rawDocs.push({ id: movie.id, tokens });

      const uniqueTokensInDoc = new Set(tokens);
      for (const token of uniqueTokensInDoc) {
        docFrequency.set(token, (docFrequency.get(token) || 0) + 1);
      }
    }

    // 2. Build vocabulary (filtered by min df >= 1)
    let vocabIndex = 0;
    this.vocabulary.clear();
    this.vocabList = [];
    this.idfMap.clear();

    for (const [term, df] of docFrequency.entries()) {
      // Smooth IDF formula: ln((1 + N) / (1 + df)) + 1
      const idf = Math.log((1 + totalDocs) / (1 + df)) + 1;
      this.idfMap.set(term, idf);
      this.vocabulary.set(term, vocabIndex);
      this.vocabList.push(term);
      vocabIndex++;
    }

    const vocabSize = this.vocabList.length;

    // 3. Compute TF-IDF vectors for each movie
    this.docVectors.clear();
    this.docMetadata.clear();

    for (const doc of rawDocs) {
      const tfMap: Record<string, number> = {};
      const totalTokens = doc.tokens.length || 1;

      for (const token of doc.tokens) {
        tfMap[token] = (tfMap[token] || 0) + 1;
      }

      const vector = new Array(vocabSize).fill(0);
      const termFrequencies: Record<string, number> = {};
      const keywordScores: { term: string; score: number }[] = [];

      for (const [token, count] of Object.entries(tfMap)) {
        const vIdx = this.vocabulary.get(token);
        if (vIdx !== undefined) {
          // Sublinear TF scaling: 1 + ln(count)
          const tf = 1 + Math.log(count);
          const idf = this.idfMap.get(token) || 1;
          const score = tf * idf;
          vector[vIdx] = score;
          termFrequencies[token] = count / totalTokens;
          keywordScores.push({ term: token, score });
        }
      }

      // L2 Normalize vector
      const norm = Math.sqrt(vector.reduce((acc, val) => acc + val * val, 0)) || 1;
      const normalizedVector = vector.map(v => v / norm);

      this.docVectors.set(doc.id, normalizedVector);

      keywordScores.sort((a, b) => b.score - a.score);
      this.docMetadata.set(doc.id, {
        id: doc.id,
        tokens: doc.tokens,
        termFrequencies,
        vector: normalizedVector,
        topKeywords: keywordScores.slice(0, 8)
      });
    }

    // 4. Precompute Pairwise Cosine Similarity Matrix
    this.precomputeSimilarities();
    this.initialized = true;
  }

  private precomputeSimilarities(): void {
    this.similarityMatrix.clear();
    const movieIds = this.movies.map(m => m.id);

    for (let i = 0; i < movieIds.length; i++) {
      const idA = movieIds[i];
      const vecA = this.docVectors.get(idA)!;
      if (!this.similarityMatrix.has(idA)) {
        this.similarityMatrix.set(idA, new Map());
      }

      for (let j = i; j < movieIds.length; j++) {
        const idB = movieIds[j];
        if (!this.similarityMatrix.has(idB)) {
          this.similarityMatrix.set(idB, new Map());
        }

        if (i === j) {
          this.similarityMatrix.get(idA)!.set(idB, 1.0);
          continue;
        }

        const vecB = this.docVectors.get(idB)!;
        const sim = this.dotProduct(vecA, vecB);
        this.similarityMatrix.get(idA)!.set(idB, sim);
        this.similarityMatrix.get(idB)!.set(idA, sim);
      }
    }
  }

  public dotProduct(vecA: number[], vecB: number[]): number {
    let dot = 0;
    for (let i = 0; i < vecA.length; i++) {
      if (vecA[i] !== 0 && vecB[i] !== 0) {
        dot += vecA[i] * vecB[i];
      }
    }
    return Math.max(0, Math.min(1, dot));
  }

  /**
   * Returns Cosine Similarity between two movies
   */
  public getMovieSimilarity(movieIdA: string, movieIdB: string): number {
    return this.similarityMatrix.get(movieIdA)?.get(movieIdB) ?? 0;
  }

  /**
   * Returns top N similar movies to a given movie
   */
  public getSimilarMovies(movieId: string, topN: number = 6): { movieId: string; movie: Movie; similarity: number }[] {
    const movieMap = new Map(this.movies.map(m => [m.id, m]));
    const targetMovie = movieMap.get(movieId);
    if (!targetMovie) return [];

    const similarities: { movieId: string; movie: Movie; similarity: number }[] = [];

    for (const other of this.movies) {
      if (other.id === movieId) continue;
      const sim = this.getMovieSimilarity(movieId, other.id);
      similarities.push({ movieId: other.id, movie: other, similarity: sim });
    }

    return similarities.sort((a, b) => b.similarity - a.similarity).slice(0, topN);
  }

  /**
   * Constructs a user profile TF-IDF vector based on preferred genres, countries, languages,
   * favorite movies, and rated titles.
   * Calculates cosine similarity between user vector and each candidate movie.
   */
  public calculateContentScores(
    userPreferences: {
      preferredGenres: string[];
      favoriteMovieIds: string[];
      ratings: Record<string, number>;
      likes: string[];
      country?: string;
      preferredCountries?: string[];
      preferredLanguages?: string[];
    }
  ): Map<string, { score: number; matchedGenres: string[]; matchedKeywords: string[]; similarMovies: { movieId: string; movieTitle: string; similarity: number }[] }> {
    const vocabSize = this.vocabList.length;
    const userVector = new Array(vocabSize).fill(0);
    const movieMap = new Map(this.movies.map(m => [m.id, m]));

    // 1. Incorporate preferred genres (high weight for cold-start / general taste)
    for (const genre of userPreferences.preferredGenres || []) {
      const genreTokens = this.tokenize(`${genre} `.repeat(3));
      for (const t of genreTokens) {
        const idx = this.vocabulary.get(t);
        if (idx !== undefined) {
          const idf = this.idfMap.get(t) || 1;
          userVector[idx] += 2.0 * idf;
        }
      }
    }

    // 2. Incorporate preferred countries (boost without locking)
    const targetCountries = [
      ...(userPreferences.country ? [userPreferences.country] : []),
      ...(userPreferences.preferredCountries || [])
    ];
    for (const c of targetCountries) {
      const cTokens = this.tokenize(`${c} `.repeat(2));
      for (const t of cTokens) {
        const idx = this.vocabulary.get(t);
        if (idx !== undefined) {
          const idf = this.idfMap.get(t) || 1;
          userVector[idx] += 1.5 * idf;
        }
      }
    }

    // 3. Incorporate preferred languages
    for (const l of userPreferences.preferredLanguages || []) {
      const lTokens = this.tokenize(`${l} `.repeat(2));
      for (const t of lTokens) {
        const idx = this.vocabulary.get(t);
        if (idx !== undefined) {
          const idf = this.idfMap.get(t) || 1;
          userVector[idx] += 1.2 * idf;
        }
      }
    }

    // 4. Incorporate explicit favorites & likes
    const likedSet = new Set([...(userPreferences.favoriteMovieIds || []), ...(userPreferences.likes || [])]);
    for (const mId of likedSet) {
      const mVec = this.docVectors.get(mId);
      if (mVec) {
        for (let i = 0; i < vocabSize; i++) {
          userVector[i] += mVec[i] * 3.0; // Strong signal
        }
      }
    }

    // 5. Incorporate ratings (positive ratings add positive weight, negative subtract/dampen)
    for (const [mId, rating] of Object.entries(userPreferences.ratings || {})) {
      const mVec = this.docVectors.get(mId);
      if (mVec) {
        // Center rating around 3.0 (e.g. 5 gives +2 weight, 1 gives -2 weight)
        const weight = (rating - 3.0);
        for (let i = 0; i < vocabSize; i++) {
          userVector[i] += mVec[i] * weight * 1.5;
        }
      }
    }

    // Ensure non-negative bounds
    for (let i = 0; i < vocabSize; i++) {
      if (userVector[i] < 0) userVector[i] = 0;
    }

    // L2 Normalize user profile vector
    const userNorm = Math.sqrt(userVector.reduce((acc, val) => acc + val * val, 0)) || 1;
    const normalizedUserVec = userVector.map(v => v / userNorm);

    const resultMap = new Map<string, {
      score: number;
      matchedGenres: string[];
      matchedKeywords: string[];
      similarMovies: { movieId: string; movieTitle: string; similarity: number }[];
    }>();

    // Compute similarity for all movies
    for (const movie of this.movies) {
      const mVec = this.docVectors.get(movie.id)!;
      let score = this.dotProduct(normalizedUserVec, mVec);

      // Genre overlap bonus
      const matchedGenres = (movie.genres || []).filter(g => (userPreferences.preferredGenres || []).includes(g));
      if (matchedGenres.length > 0) {
        score += (matchedGenres.length * 0.04);
      }

      // Country / Region affinity bonus (gentle boost)
      if (userPreferences.country && movie.country === userPreferences.country) {
        score += 0.05;
      }
      if ((userPreferences.preferredCountries || []).includes(movie.country)) {
        score += 0.03;
      }

      // Cap at 1.0
      score = Math.min(1.0, Math.max(0, score));

      // Calculate similar movies from user's history
      const similarMovies: { movieId: string; movieTitle: string; similarity: number }[] = [];
      const userPositiveMovies = new Set([
        ...(userPreferences.favoriteMovieIds || []),
        ...(userPreferences.likes || []),
        ...Object.entries(userPreferences.ratings || {}).filter(([_, r]) => r >= 3.5).map(([id]) => id)
      ]);

      for (const posMovieId of userPositiveMovies) {
        if (posMovieId === movie.id) continue;
        const posMovie = movieMap.get(posMovieId);
        if (posMovie) {
          const sim = this.getMovieSimilarity(posMovieId, movie.id);
          if (sim > 0.15) {
            similarMovies.push({
              movieId: posMovieId,
              movieTitle: posMovie.title,
              similarity: sim
            });
          }
        }
      }

      similarMovies.sort((a, b) => b.similarity - a.similarity);

      // Extract matched top keywords
      const docMeta = this.docMetadata.get(movie.id);
      const matchedKeywords = (docMeta?.topKeywords || [])
        .filter(k => {
          const vIdx = this.vocabulary.get(k.term);
          return vIdx !== undefined && userVector[vIdx] > 0;
        })
        .map(k => k.term)
        .slice(0, 5);

      resultMap.set(movie.id, {
        score,
        matchedGenres,
        matchedKeywords,
        similarMovies: similarMovies.slice(0, 3)
      });
    }

    return resultMap;
  }

  public getDocumentMetadata(movieId: string): TFIDFDocument | undefined {
    return this.docMetadata.get(movieId);
  }

  public getVocabulary(): { term: string; idf: number; index: number }[] {
    return this.vocabList.map(term => ({
      term,
      idf: this.idfMap.get(term) || 0,
      index: this.vocabulary.get(term) || 0
    }));
  }
}
