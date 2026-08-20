import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Sliders,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Film,
  BrainCircuit,
  Settings2,
  LogIn,
  UserPlus
} from 'lucide-react';
import { Movie, RecommendationScore, UserProfile } from '../types.js';
import { fetchRecommendations } from '../lib/api.js';
import { MovieCard } from './MovieCard.js';
import { GenreTheme } from '../lib/genreThemes.js';

interface RecommendationsViewProps {
  currentUser: UserProfile | null;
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
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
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
  onOpenAuth,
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

  const isGuest = !currentUser || currentUser.id === 'guest';
  const effectiveUserId = currentUser?.id || 'guest';
  const collaborativeWeight = Number((1 - contentWeight).toFixed(2));

  const loadRecommendations = () => {
    setLoading(true);
    fetchRecommendations(effectiveUserId, {
      contentWeight,
      collaborativeWeight,
      limit: 36,
      filterWatched: isGuest ? false : filterWatched,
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
    effectiveUserId,
    contentWeight,
    filterWatched,
    selectedGenre,
    Object.keys(currentUser?.ratings || {}).length,
    (currentUser?.likes || []).length
  ]);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12 py-10 space-y-8">
      {/* Guest CTA Banner */}
      {isGuest && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/15 via-rose-500/15 to-violet-600/15 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-md">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-lg font-black text-white font-serif flex items-center justify-center md:justify-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Unlock Personalized Movie Recommendations</span>
            </h3>
            <p className="text-xs text-neutral-300 max-w-xl">
              Sign in or create an account to calibrate your custom content vector, rate films, and discover cinema tailored specifically to your taste.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onOpenAuth?.('signin')}
              className="px-4 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => onOpenAuth?.('signup')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-black text-xs font-bold hover:opacity-90 transition-all cursor-pointer shadow-lg"
            >
              Create Account
            </button>
          </div>
        </div>
      )}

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
            Top Recommendations {currentUser?.name ? `for ${currentUser.name}` : ''}
          </h2>
          <p className="text-sm text-neutral-400 mt-1">
            Grounded personalized selections tailored to your taste profile, favorites, and ratings
          </p>
        </div>

        {/* Engine Tuner & Reset Controls */}
        <div className="flex items-center gap-2">
          {!isGuest && (
            <button
              onClick={onOpenColdStart}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white border border-white/10 text-xs font-bold transition-all cursor-pointer"
              title="Re-run Taste Profile Onboarding"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Taste Onboarding</span>
            </button>
          )}

          <button
            onClick={() => setShowEngineTuner(!showEngineTuner)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              showEngineTuner
                ? 'bg-amber-400 text-black border-amber-300 font-black shadow-lg shadow-amber-400/20'
                : 'bg-white/5 hover:bg-white/10 text-neutral-200 border-white/10'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showEngineTuner ? 'Close Engine Tuner' : 'Tune Weights'}</span>
          </button>
        </div>
      </div>

      {/* Engine Tuner Panel (Expandable) */}
      {showEngineTuner && (
        <div className="p-6 rounded-3xl bg-neutral-900/90 border border-white/10 shadow-2xl space-y-6 backdrop-blur-xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <BrainCircuit className="w-5 h-5 text-amber-400" />
              <div>
                <h4 className="text-sm font-black text-white">Hybrid Recommendation Engine Weights</h4>
                <p className="text-[11px] text-neutral-400">
                  Control the balance between TF-IDF Content Analysis and SVD Collaborative Matrix Factorization
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setContentWeight(0.6);
                setFilterWatched(true);
                setSelectedGenre('All');
              }}
              className="text-xs font-bold text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Defaults</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Content vs Collaborative Slider */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-amber-400">
                  Content TF-IDF ({Math.round(contentWeight * 100)}%)
                </span>
                <span className="text-indigo-400">
                  Collaborative SVD ({Math.round(collaborativeWeight * 100)}%)
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={contentWeight}
                onChange={(e) => setContentWeight(parseFloat(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />

              <div className="flex justify-between text-[10px] text-neutral-500 font-semibold">
                <span>100% Plot/Keywords Similarity</span>
                <span>Balanced Blend (60/40)</span>
                <span>100% Peer Crowd Ratings</span>
              </div>
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[140px]">
                <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                  Filter by Genre
                </label>
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="w-full bg-neutral-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="All">All Genres (Global Model)</option>
                  <option value="Science Fiction">Science Fiction</option>
                  <option value="Action">Action</option>
                  <option value="Drama">Drama</option>
                  <option value="Thriller">Thriller</option>
                  <option value="Crime">Crime</option>
                  <option value="Adventure">Adventure</option>
                  <option value="Animation">Animation</option>
                  <option value="Comedy">Comedy</option>
                  <option value="Horror">Horror</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  id="filter-watched-toggle"
                  checked={filterWatched}
                  onChange={(e) => setFilterWatched(e.target.checked)}
                  className="w-4 h-4 rounded bg-neutral-950 border-white/20 text-amber-400 focus:ring-amber-400 cursor-pointer"
                />
                <label htmlFor="filter-watched-toggle" className="text-xs font-semibold text-neutral-300 cursor-pointer">
                  Hide Watched & Rated Movies
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cold Start Notice (If new user with minimal history) */}
      {isColdStart && !isGuest && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider">
                Cold-Start Optimization Mode Active
              </h4>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Because your profile is new, recommendations are prioritized via TF-IDF Content Vector matching (95%) and genre affinity until you rate more films.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenColdStart}
            className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-black text-xs font-black hover:bg-amber-300 transition-all shrink-0 cursor-pointer shadow-md"
          >
            Add Seeds
          </button>
        </div>
      )}

      {/* Recommendations Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="space-y-2 animate-pulse">
              <div className="aspect-[2/3] bg-neutral-800 rounded-2xl" />
              <div className="h-3 bg-neutral-800 rounded w-3/4" />
              <div className="h-2 bg-neutral-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
          <Film className="w-12 h-12 text-neutral-600 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">No recommendations matched your filters</h3>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              Try changing your genre filter or disabling the "Hide Watched" setting in the Engine Tuner.
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedGenre('All');
              setFilterWatched(false);
            }}
            className="px-4 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {recommendations.map((rec) => (
            <MovieCard
              key={rec.movie.id}
              movie={rec.movie}
              recommendation={rec}
              isWatchlisted={safeFavorites.includes(rec.movie.id)}
              isLiked={safeLikes.includes(rec.movie.id)}
              userRating={safeRatings[rec.movie.id]}
              onSelect={onSelectMovie}
              onToggleWatchlist={onToggleWatchlist}
              onToggleLike={onToggleLike}
              onRate={onRateMovie}
              onPlayTrailer={onPlayTrailer}
              onWhyThisMovie={onWhyThisMovie}
              activeTheme={activeTheme}
            />
          ))}
        </div>
      )}
    </div>
  );
};
