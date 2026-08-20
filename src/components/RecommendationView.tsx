import React, { useState } from 'react';
import { Sparkles, Sliders, Filter, EyeOff, AlertCircle, RefreshCw, Layers, Database, ArrowRight, Star } from 'lucide-react';
import { Movie, RecommendationScore, UserProfile } from '../types.js';
import { MovieCard } from './MovieCard.js';

interface RecommendationViewProps {
  recommendations: RecommendationScore[];
  isColdStart: boolean;
  effectiveWeights: { contentWeight: number; collaborativeWeight: number };
  currentUser: UserProfile;
  allMovies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onToggleFavorite: (movieId: string, e: React.MouseEvent) => void;
  onToggleLike: (movieId: string, e: React.MouseEvent) => void;
  onRateMovie: (movieId: string, rating: number, e: React.MouseEvent) => void;
  onOpenWhyThisMovie: (movie: Movie, e: React.MouseEvent) => void;
  onOpenPreferences: () => void;
  onUpdateWeights: (contentW: number, collabW: number) => void;
  filterWatched: boolean;
  setFilterWatched: (val: boolean) => void;
  selectedGenre: string;
  setSelectedGenre: (g: string) => void;
  genres: string[];
}

export const RecommendationView: React.FC<RecommendationViewProps> = ({
  recommendations,
  isColdStart,
  effectiveWeights,
  currentUser,
  allMovies,
  onSelectMovie,
  onToggleFavorite,
  onToggleLike,
  onRateMovie,
  onOpenWhyThisMovie,
  onOpenPreferences,
  onUpdateWeights,
  filterWatched,
  setFilterWatched,
  selectedGenre,
  setSelectedGenre,
  genres
}) => {
  const [contentWeight, setContentWeight] = useState(effectiveWeights.contentWeight || 0.6);
  const [collabWeight, setCollabWeight] = useState(effectiveWeights.collaborativeWeight || 0.4);
  const [showAdvancedTuning, setShowAdvancedTuning] = useState(false);

  const ratedCount = Object.keys(currentUser.ratings).length;

  const handleSliderChange = (newContentW: number) => {
    setContentWeight(newContentW);
    const newCollabW = Number((1.0 - newContentW).toFixed(2));
    setCollabWeight(newCollabW);
    onUpdateWeights(newContentW, newCollabW);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Personalized Recommendations
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Hybrid algorithmic matching for <span className="text-white font-semibold">{currentUser.username}</span> based on TF-IDF profile vectors and Matrix Factorization latent clusters.
          </p>
        </div>

        {/* Action button to open tuning or preferences */}
        <div className="flex items-center gap-2">
          <button
            id="rec-tune-weights-btn"
            onClick={() => setShowAdvancedTuning(!showAdvancedTuning)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer ${
              showAdvancedTuning
                ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300'
                : 'bg-[#111] border-white/10 text-gray-300 hover:bg-[#1a1a1a]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            {showAdvancedTuning ? 'Hide Tuning' : 'Tune Algorithm Weights'}
          </button>

          <button
            id="rec-edit-prefs-btn"
            onClick={onOpenPreferences}
            className="px-3.5 py-2 rounded-xl bg-[#111] hover:bg-[#1a1a1a] border border-white/10 text-xs font-semibold text-gray-300 transition-colors cursor-pointer"
          >
            Edit Genres & Onboarding
          </button>
        </div>
      </div>

      {/* Cold Start Guidance Banner */}
      {isColdStart && (
        <div 
          id="cold-start-banner"
          className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-[#111] border border-indigo-500/30 space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  Cold-Start Adaptation Active
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 font-mono">
                    Content Dominant (95%)
                  </span>
                </h3>
                <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                  You have rated <span className="text-indigo-400 font-bold">{ratedCount}</span> movies. The system is currently relying on pure Content-Based Filtering (TF-IDF & Cosine Similarity) from your selected preferred genres ({currentUser.preferredGenres.join(', ')}).
                </p>
                <p className="text-xs text-indigo-300/90 font-medium mt-1">
                  💡 Rate at least 3 movies below to unlock full Matrix Factorization collaborative filtering!
                </p>
              </div>
            </div>

            <button
              onClick={onOpenPreferences}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex-shrink-0 cursor-pointer shadow-lg shadow-indigo-950/50"
            >
              Pick Favorites <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Advanced Algorithm Weight Tuner Drawer */}
      {showAdvancedTuning && (
        <div 
          id="advanced-tuning-panel"
          className="p-5 rounded-2xl bg-[#111] border border-white/10 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              Hybrid Weight Balancing
            </h3>
            <span className="text-xs text-gray-400 font-mono">
              w_content: <strong className="text-indigo-400">{contentWeight.toFixed(2)}</strong> | w_collab: <strong className="text-purple-400">{collabWeight.toFixed(2)}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-indigo-300 font-semibold flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-indigo-400" />
                  Content-Based Weight (TF-IDF & Genres)
                </span>
                <span className="text-indigo-400 font-mono font-bold">{Math.round(contentWeight * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={contentWeight}
                onChange={(e) => handleSliderChange(parseFloat(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <p className="text-[11px] text-gray-400">
                Prioritizes matching exact genre tags, directors, and plot keywords you like.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-purple-300 font-semibold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                  Collaborative Weight (Matrix Factorization)
                </span>
                <span className="text-purple-400 font-mono font-bold">{Math.round(collabWeight * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={collabWeight}
                onChange={(e) => handleSliderChange(Number((1.0 - parseFloat(e.target.value)).toFixed(2)))}
                className="w-full accent-purple-500"
              />
              <p className="text-[11px] text-gray-400">
                Discovers surprising titles favored by users with similar latent taste factors.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter Toolbar: Genre Selector & Watched Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] p-3 rounded-xl border border-white/5">
        
        {/* Genre filter tags */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-2xl py-0.5">
          <span className="text-xs text-gray-400 flex items-center gap-1 mr-1 flex-shrink-0">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {['All', ...genres].map((g) => {
            const isSelected = selectedGenre === g;
            return (
              <button
                key={g}
                id={`rec-genre-${g}`}
                onClick={() => setSelectedGenre(g)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white font-bold shadow-sm'
                    : 'bg-[#1a1a1a] text-gray-400 hover:text-gray-200 hover:bg-white/10'
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>

        {/* Filter Watched checkbox */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filterWatched}
              onChange={(e) => setFilterWatched(e.target.checked)}
              className="rounded bg-[#1a1a1a] border-white/10 text-indigo-600 focus:ring-indigo-500"
            />
            <EyeOff className="w-3.5 h-3.5 text-gray-400" />
            Hide Watched / Rated
          </label>
        </div>

      </div>

      {/* Recommendations Cards Grid */}
      {recommendations.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-[#111] border border-white/5 space-y-3">
          <Sparkles className="w-8 h-8 text-gray-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No recommendations match current filters</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Try unchecking "Hide Watched" or selecting "All" genres to see more recommendation matches.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {recommendations.map((rec) => {
            const isFav = currentUser.favorites.includes(rec.movieId);
            const isLk = currentUser.likes.includes(rec.movieId);
            const uRating = currentUser.ratings[rec.movieId];

            return (
              <MovieCard
                key={rec.movieId}
                movie={rec.movie}
                recScore={rec}
                isFavorited={isFav}
                isLiked={isLk}
                userRating={uRating}
                onSelectMovie={onSelectMovie}
                onToggleFavorite={onToggleFavorite}
                onToggleLike={onToggleLike}
                onRateMovie={onRateMovie}
                onOpenWhyThisMovie={onOpenWhyThisMovie}
              />
            );
          })}
        </div>
      )}

    </div>
  );
};
