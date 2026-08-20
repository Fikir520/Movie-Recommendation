import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Sliders,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Film,
  BrainCircuit,
  Settings2
} from 'lucide-react';
import { Movie, RecommendationScore, UserProfile } from '../types.js';
import { fetchRecommendations } from '../lib/api.js';
import { MovieCard } from './MovieCard.js';
import { GenreTheme } from '../lib/genreThemes.js';

interface RecommendationsViewProps {
  currentUser: UserProfile;
  userFavorites: string[];
  userLikes: string[];
  userRatings: Record<string, number>;
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  onToggleLike: (movie: Movie) => void;
  onRateMovie: (movie: Movie, rating: number) => void;
  onPlayTrailer: (movie: Movie) => void;
  onWhyThisMovie?: (movie: Movie) => void;
  onOpenColdStart: () => void;
  activeTheme?: GenreTheme;
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  currentUser,
  userFavorites = [],
  userLikes = [],
  userRatings = {},
  onSelectMovie,
  onToggleWatchlist,
  onToggleLike,
  onRateMovie,
  onPlayTrailer,
  onWhyThisMovie,
  onOpenColdStart,
  activeTheme
}) => {
  const safeFavorites = userFavorites || currentUser?.favorites || [];
  const safeLikes = userLikes || currentUser?.likes || [];
  const safeRatings = userRatings || currentUser?.ratings || {};
  const [recommendations, setRecommendations] = useState<RecommendationScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [contentWeight, setContentWeight] = useState(0.6);
  const [filterWatched, setFilterWatched] = useState(true);
  const [isColdStart, setIsColdStart] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [showEngineTuner, setShowEngineTuner] = useState(false);

  const collaborativeWeight = Number((1 - contentWeight).toFixed(2));

  const loadRecommendations = () => {
    setLoading(true);
    fetchRecommendations(currentUser.id, {
      contentWeight,
      collaborativeWeight,
      limit: 36,
      filterWatched,
      genre: selectedGenre !== 'All' ? selectedGenre : undefined
    })
      .then((res) => {
        setRecommendations(res.recommendations);
        setIsColdStart(res.isColdStart);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch recommendations:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadRecommendations();
  }, [
    currentUser.id,
    contentWeight,
    filterWatched,
    selectedGenre,
    Object.keys(currentUser?.ratings || {}).length,
    (currentUser?.likes || []).length
  ]);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12 py-10 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1 rounded-md bg-white/10 text-white border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </span>
            <span className="text-xs uppercase font-bold text-neutral-300 tracking-wider">
              Curated Match Stream
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-serif">
            Top Recommendations for {currentUser?.username || 'You'}
          </h2>
          <p className="text-sm text-neutral-400 mt-1">
            Grounded personalized selections tailored to your taste profile, favorites, and ratings
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            id="toggle-engine-tuner-btn"
            onClick={() => setShowEngineTuner(!showEngineTuner)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              showEngineTuner
                ? 'bg-white text-black border-white shadow-lg'
                : 'bg-neutral-900/80 border-white/10 text-neutral-300 hover:text-white backdrop-blur-md'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Algorithm Tuner</span>
          </button>

          <button
            id="refresh-recs-btn"
            onClick={loadRecommendations}
            className="p-2.5 rounded-xl bg-neutral-900/80 border border-white/10 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer backdrop-blur-md"
            title="Refresh Recommendations"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cold Start Notice if New User */}
      {isColdStart && (
        <div className="p-6 rounded-2xl bg-neutral-900/90 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 backdrop-blur-md">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Cold-Start Profile Active</h4>
              <p className="text-xs text-neutral-300 mt-0.5 max-w-xl">
                Recommendations are guided by your genre selections. Rate 3+ movies to unlock collaborative Matrix Factorization!
              </p>
            </div>
          </div>
          <button
            onClick={onOpenColdStart}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shrink-0 cursor-pointer"
          >
            Re-Tune Preferences
          </button>
        </div>
      )}

      {/* Interactive Engine Tuner Panel */}
      {showEngineTuner && (
        <div className="p-6 rounded-3xl bg-neutral-900/90 border border-white/15 space-y-6 animate-in fade-in duration-200 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-neutral-300" />
              <h4 className="font-bold text-white text-sm font-serif">
                Hybrid Recommendation Weight Simulator
              </h4>
            </div>
            <span className="text-xs text-neutral-400">
              Balance content similarity (plot/keywords/genres) vs latent matrix factorization
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Weight Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-400">
                  Content-Based (TF-IDF): {(contentWeight * 100).toFixed(0)}%
                </span>
                <span className="text-indigo-400">
                  Collaborative (SVD/MF): {(collaborativeWeight * 100).toFixed(0)}%
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={contentWeight}
                onChange={(e) => setContentWeight(parseFloat(e.target.value))}
                className="w-full accent-white cursor-pointer h-2 bg-neutral-800 rounded-lg"
              />

              <div className="flex justify-between text-[11px] text-neutral-400">
                <span>100% Plot & Genre Similarity</span>
                <span>50/50 Balanced Hybrid</span>
                <span>100% Collaborative Behavior</span>
              </div>
            </div>

            {/* Filter Switches */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block mb-2">
                  Genre Filter
                </label>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="w-full bg-neutral-950 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                >
                  <option value="All">All Recommended Genres</option>
                  {(currentUser?.preferredGenres || []).map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider block mb-2">
                  Watched History
                </label>
                <button
                  onClick={() => setFilterWatched(!filterWatched)}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold border transition-all text-left flex items-center justify-between cursor-pointer ${
                    filterWatched
                      ? 'bg-white/10 border-white/20 text-white'
                      : 'bg-neutral-950 border-white/10 text-neutral-400'
                  }`}
                >
                  <span>{filterWatched ? 'Hide Watched' : 'Show All'}</span>
                  {filterWatched && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommendations Feed */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-neutral-400">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-300">
            Calculating hybrid recommendations...
          </p>
        </div>
      ) : recommendations.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
            {recommendations.map((rec) => (
              <div key={rec.movieId} className="flex justify-center relative">
                <MovieCard
                  movie={rec.movie}
                  matchScore={rec.finalScore}
                  isWatchlisted={safeFavorites.includes(rec.movieId)}
                  isLiked={safeLikes.includes(rec.movieId)}
                  userRating={safeRatings[rec.movieId]}
                  onSelect={onSelectMovie}
                  onToggleWatchlist={onToggleWatchlist}
                  onToggleLike={onToggleLike}
                  onRate={onRateMovie}
                  onPlayTrailer={onPlayTrailer}
                  onWhyThisMovie={onWhyThisMovie}
                  activeTheme={activeTheme}
                  size="md"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-12 text-center rounded-3xl bg-neutral-900/50 border border-white/5 space-y-4">
          <Film className="w-12 h-12 text-neutral-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Recommendations Found</h3>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            You may have watched all recommended titles in this specific genre filter. Try changing the genre filter or resetting your preferences.
          </p>
        </div>
      )}
    </div>
  );
};
