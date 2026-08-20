import { Movie, UserRating, UserProfile } from '../types.js';

export interface MatrixFactorizationParams {
  latentFactors: number; // K
  learningRate: number;  // gamma
  regularization: number; // lambda
  epochs: number;
}

export class MatrixFactorizationEngine {
  private userIndexMap: Map<string, number> = new Map();
  private indexUserMap: Map<number, string> = new Map();
  private movieIndexMap: Map<string, number> = new Map();
  private indexMovieMap: Map<number, string> = new Map();

  private numUsers: number = 0;
  private numMovies: number = 0;
  private K: number = 8; // Latent factors

  // Model parameters
  private globalMean: number = 3.5;
  private userBiases: number[] = [];
  private movieBiases: number[] = [];
  private P: number[][] = []; // User latent factors (numUsers x K)
  private Q: number[][] = []; // Movie latent factors (numMovies x K)

  private allRatings: { uIdx: number; mIdx: number; rating: number }[] = [];
  private trained: boolean = false;
  private lastTrainingRMSE: number = 0;

  constructor(
    private movies: Movie[],
    private users: UserProfile[],
    private additionalRatings: UserRating[] = [],
    private params: MatrixFactorizationParams = {
      latentFactors: 8,
      learningRate: 0.02,
      regularization: 0.05,
      epochs: 60
    }
  ) {
    this.K = params.latentFactors;
    this.initializeAndTrain();
  }

  private initializeAndTrain(): void {
    // 1. Map all movies
    this.movieIndexMap.clear();
    this.indexMovieMap.clear();
    this.movies.forEach((m, idx) => {
      this.movieIndexMap.set(m.id, idx);
      this.indexMovieMap.set(idx, m.id);
    });
    this.numMovies = this.movies.length;

    // 2. Map all users
    this.userIndexMap.clear();
    this.indexUserMap.clear();
    const userSet = new Set<string>();

    this.users.forEach(u => userSet.add(u.id));
    this.additionalRatings.forEach(r => userSet.add(r.userId));

    let uIdx = 0;
    for (const userId of userSet) {
      this.userIndexMap.set(userId, uIdx);
      this.indexUserMap.set(uIdx, userId);
      uIdx++;
    }
    this.numUsers = userSet.size;

    // 3. Compile all explicit and implicit rating pairs
    this.allRatings = [];
    let sumRatings = 0;

    // A. Add user profile ratings
    for (const user of this.users) {
      const uIndex = this.userIndexMap.get(user.id);
      if (uIndex === undefined) continue;

      const safeRatings = user.ratings || {};
      const safeFavorites = user.favorites || [];
      const safeLikes = user.likes || [];

      for (const [movieId, rating] of Object.entries(safeRatings)) {
        const mIndex = this.movieIndexMap.get(movieId);
        if (mIndex !== undefined) {
          this.allRatings.push({ uIdx: uIndex, mIdx: mIndex, rating });
          sumRatings += rating;
        }
      }

      // Implicit positive signal from favorites and likes (e.g. 4.8 / 4.5 if not already rated)
      for (const favId of safeFavorites) {
        if (safeRatings[favId] === undefined) {
          const mIndex = this.movieIndexMap.get(favId);
          if (mIndex !== undefined) {
            this.allRatings.push({ uIdx: uIndex, mIdx: mIndex, rating: 4.8 });
            sumRatings += 4.8;
          }
        }
      }

      for (const likeId of safeLikes) {
        if (safeRatings[likeId] === undefined && !safeFavorites.includes(likeId)) {
          const mIndex = this.movieIndexMap.get(likeId);
          if (mIndex !== undefined) {
            this.allRatings.push({ uIdx: uIndex, mIdx: mIndex, rating: 4.3 });
            sumRatings += 4.3;
          }
        }
      }
    }

    // B. Add additional background ratings
    for (const r of this.additionalRatings) {
      const uIndex = this.userIndexMap.get(r.userId);
      const mIndex = this.movieIndexMap.get(r.movieId);
      if (uIndex !== undefined && mIndex !== undefined) {
        this.allRatings.push({ uIdx: uIndex, mIdx: mIndex, rating: r.rating });
        sumRatings += r.rating;
      }
    }

    this.globalMean = this.allRatings.length > 0 ? sumRatings / this.allRatings.length : 3.8;

    // 4. Initialize Biases and Latent Factor Matrices with small random numbers
    this.userBiases = new Array(this.numUsers).fill(0);
    this.movieBiases = new Array(this.numMovies).fill(0);

    this.P = [];
    for (let u = 0; u < this.numUsers; u++) {
      const row: number[] = [];
      for (let k = 0; k < this.K; k++) {
        row.push((Math.random() - 0.5) * 0.1);
      }
      this.P.push(row);
    }

    this.Q = [];
    for (let i = 0; i < this.numMovies; i++) {
      const row: number[] = [];
      for (let k = 0; k < this.K; k++) {
        row.push((Math.random() - 0.5) * 0.1);
      }
      this.Q.push(row);
    }

    // 5. Train via Stochastic Gradient Descent (SGD)
    this.trainSGD();
    this.trained = true;
  }

  private trainSGD(): void {
    const { learningRate, regularization, epochs } = this.params;

    for (let epoch = 0; epoch < epochs; epoch++) {
      // Shuffle training pairs for better gradient descent convergence
      const shuffled = [...this.allRatings].sort(() => Math.random() - 0.5);

      for (const { uIdx, mIdx, rating } of shuffled) {
        // Calculate prediction: r_hat = mu + b_u + b_i + P_u . Q_i
        let dot = 0;
        for (let k = 0; k < this.K; k++) {
          dot += this.P[uIdx][k] * this.Q[mIdx][k];
        }
        const pred = this.globalMean + this.userBiases[uIdx] + this.movieBiases[mIdx] + dot;
        const err = rating - pred;

        // Update biases
        this.userBiases[uIdx] += learningRate * (err - regularization * this.userBiases[uIdx]);
        this.movieBiases[mIdx] += learningRate * (err - regularization * this.movieBiases[mIdx]);

        // Update latent factors
        for (let k = 0; k < this.K; k++) {
          const p_uk = this.P[uIdx][k];
          const q_ik = this.Q[mIdx][k];

          this.P[uIdx][k] += learningRate * (err * q_ik - regularization * p_uk);
          this.Q[mIdx][k] += learningRate * (err * p_uk - regularization * q_ik);
        }
      }
    }

    // Calculate training RMSE
    let sqErr = 0;
    for (const { uIdx, mIdx, rating } of this.allRatings) {
      const pred = this.predictRawRatingByIndex(uIdx, mIdx);
      sqErr += Math.pow(rating - pred, 2);
    }
    this.lastTrainingRMSE = Math.sqrt(sqErr / (this.allRatings.length || 1));
  }

  private predictRawRatingByIndex(uIdx: number, mIdx: number): number {
    let dot = 0;
    for (let k = 0; k < this.K; k++) {
      dot += this.P[uIdx][k] * this.Q[mIdx][k];
    }
    const pred = this.globalMean + this.userBiases[uIdx] + this.movieBiases[mIdx] + dot;
    return Math.max(1.0, Math.min(5.0, pred));
  }

  /**
   * Predicts rating on a 1-5 scale for a user and movie
   */
  public predictRating(userId: string, movieId: string): number {
    const uIdx = this.userIndexMap.get(userId);
    const mIdx = this.movieIndexMap.get(movieId);

    if (mIdx === undefined) return 3.5;

    if (uIdx === undefined) {
      // Unseen user: return global mean + item bias
      return Math.max(1.0, Math.min(5.0, this.globalMean + (this.movieBiases[mIdx] || 0)));
    }

    return this.predictRawRatingByIndex(uIdx, mIdx);
  }

  /**
   * Calculates Collaborative Score (normalized 0 to 1) for all movies for a given user profile.
   * Also dynamically folds in / fine-tunes for active session updates.
   */
  public calculateCollaborativeScores(
    userProfile: UserProfile
  ): Map<string, { collaborativeScore: number; predictedRating: number; userBias: number; movieBias: number }> {
    let uIdx = this.userIndexMap.get(userProfile.id);

    // If active user is new or updated, register / fine-tune their latent vector P_u
    if (uIdx === undefined) {
      uIdx = this.numUsers;
      this.userIndexMap.set(userProfile.id, uIdx);
      this.indexUserMap.set(uIdx, userProfile.id);
      this.numUsers++;
      this.userBiases.push(0);

      const newRow: number[] = [];
      for (let k = 0; k < this.K; k++) {
        newRow.push((Math.random() - 0.5) * 0.1);
      }
      this.P.push(newRow);
    }

    // Online fine-tuning for this user given their current ratings
    this.fineTuneUserVector(uIdx, userProfile);

    const resultMap = new Map<string, {
      collaborativeScore: number;
      predictedRating: number;
      userBias: number;
      movieBias: number;
    }>();

    for (const movie of this.movies) {
      const mIdx = this.movieIndexMap.get(movie.id);
      if (mIdx === undefined) continue;

      const pred = this.predictRawRatingByIndex(uIdx, mIdx);

      // Normalize 1..5 star prediction to 0..1 score
      // Score = (pred - 1.0) / 4.0
      const score = Math.max(0, Math.min(1.0, (pred - 1.0) / 4.0));

      resultMap.set(movie.id, {
        collaborativeScore: score,
        predictedRating: Number(pred.toFixed(2)),
        userBias: Number(this.userBiases[uIdx].toFixed(3)),
        movieBias: Number(this.movieBiases[mIdx].toFixed(3))
      });
    }

    return resultMap;
  }

  /**
   * Online SGD step to update user's latent factor vector based on recent interactions
   */
  private fineTuneUserVector(uIdx: number, userProfile: UserProfile): void {
    const userRatings: { mIdx: number; rating: number }[] = [];

    const safeRatings = userProfile.ratings || {};
    const safeFavorites = userProfile.favorites || [];
    const safeLikes = userProfile.likes || [];

    for (const [movieId, rating] of Object.entries(safeRatings)) {
      const mIdx = this.movieIndexMap.get(movieId);
      if (mIdx !== undefined) {
        userRatings.push({ mIdx, rating });
      }
    }

    for (const favId of safeFavorites) {
      if (safeRatings[favId] === undefined) {
        const mIdx = this.movieIndexMap.get(favId);
        if (mIdx !== undefined) {
          userRatings.push({ mIdx, rating: 4.8 });
        }
      }
    }

    for (const likeId of safeLikes) {
      if (safeRatings[likeId] === undefined && !safeFavorites.includes(likeId)) {
        const mIdx = this.movieIndexMap.get(likeId);
        if (mIdx !== undefined) {
          userRatings.push({ mIdx, rating: 4.3 });
        }
      }
    }

    if (userRatings.length === 0) return;

    const lr = 0.05;
    const reg = 0.05;
    const steps = 40;

    for (let step = 0; step < steps; step++) {
      for (const { mIdx, rating } of userRatings) {
        let dot = 0;
        for (let k = 0; k < this.K; k++) {
          dot += this.P[uIdx][k] * this.Q[mIdx][k];
        }
        const pred = this.globalMean + this.userBiases[uIdx] + this.movieBiases[mIdx] + dot;
        const err = rating - pred;

        this.userBiases[uIdx] += lr * (err - reg * this.userBiases[uIdx]);

        for (let k = 0; k < this.K; k++) {
          this.P[uIdx][k] += lr * (err * this.Q[mIdx][k] - reg * this.P[uIdx][k]);
        }
      }
    }
  }

  public getTrainingRMSE(): number {
    return Number(this.lastTrainingRMSE.toFixed(4));
  }

  public getLatentFactors(): {
    userFactors: { userId: string; factors: number[] }[];
    movieFactors: { movieId: string; movieTitle: string; factors: number[] }[];
  } {
    const movieMap = new Map(this.movies.map(m => [m.id, m]));
    const userFactors = Array.from(this.userIndexMap.entries()).map(([userId, uIdx]) => ({
      userId,
      factors: this.P[uIdx] ? this.P[uIdx].map(v => Number(v.toFixed(3))) : []
    }));

    const movieFactors = Array.from(this.movieIndexMap.entries()).map(([movieId, mIdx]) => ({
      movieId,
      movieTitle: movieMap.get(movieId)?.title || movieId,
      factors: this.Q[mIdx] ? this.Q[mIdx].map(v => Number(v.toFixed(3))) : []
    }));

    return { userFactors, movieFactors };
  }
}
