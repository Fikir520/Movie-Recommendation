import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Plus,
  Check,
  Heart,
  Star,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronUp,
  Tag,
  Users,
  Clock,
  Calendar,
  Globe,
  Film
} from 'lucide-react';
import { Movie, UserProfile } from '../types.js';
import { fetchAIExplanation, fetchItemSimilar } from '../lib/api.js';
import { getGenreTheme } from '../lib/genreThemes.js';

interface MovieDetailModalProps {
  movie: Movie | null;
  currentUser: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onToggleWatchlist: (movie: Movie) => void;
  onToggleLike: (movie: Movie) => void;
  onRateMovie: (movie: Movie, rating: number) => void;
  onPlayTrailer: (movie: Movie) => void;
  onSelectMovie: (movie: Movie) => void;
  onSelectGenre?: (genre: string) => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  currentUser,
  isOpen,
  onClose,
  onToggleWatchlist,
  onToggleLike,
  onRateMovie,
  onPlayTrailer,
  onSelectMovie,
  onSelectGenre
}) => {
  const [similarMovies, setSimilarMovies] = useState<{ movie: Movie; similarity: number; sharedKeywords: string[] }[]>([]);
  const [aiExplanation, setAiExplanation] = useState<{
    explanation: string;
    source: 'gemini' | 'algorithmic_fallback';
    metrics: {
      contentScore: number;
      collaborativeScore: number;
      finalScore: number;
      matchPercentage: number;
      predictedRating: number;
      matchedGenres: string[];
      matchedKeywords: string[];
    };
  } | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [backdropError, setBackdropError] = useState(false);

  useEffect(() => {
    if (movie && isOpen) {
      setBackdropError(false);
      // Fetch Item-to-Item similar movies
      fetchItemSimilar(movie.id, 6)
        .then(res => setSimilarMovies(res))
        .catch(err => console.error('Failed to fetch similar movies:', err));

      // Fetch AI explanation
      setLoadingAi(true);
      fetchAIExplanation({
        userId: currentUser.id,
        movieId: movie.id
      })
        .then(res => {
          setAiExplanation(res);
          setLoadingAi(false);
        })
        .catch(err => {
          console.error('Failed to fetch AI explanation:', err);
          setLoadingAi(false);
        });
    } else {
      setSimilarMovies([]);
      setAiExplanation(null);
      setShowTechnicalDetails(false);
    }
  }, [movie?.id, currentUser.id, isOpen]);

  if (!isOpen || !movie) return null;

  const isWatchlisted = (currentUser?.favorites || []).includes(movie.id);
  const isLiked = (currentUser?.likes || []).includes(movie.id);
  const currentRating = currentUser?.ratings ? currentUser.ratings[movie.id] || 0 : 0;
  const primaryGenre = movie.genres?.[0] || 'Drama';
  const theme = getGenreTheme(primaryGenre);

  return (
    <div
      id="movie-detail-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="movie-detail-modal-content"
        className="relative w-full max-w-4xl bg-neutral-900 border border-white/15 rounded-3xl overflow-hidden shadow-2xl my-6 text-neutral-100 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        style={{
          boxShadow: `0 25px 60px -15px ${theme.accentGlow}`
        }}
      >
        {/* Close Button */}
        <button
          id="close-movie-detail-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-black/70 hover:bg-black text-neutral-300 hover:text-white border border-white/20 backdrop-blur-md transition-all hover:scale-105 cursor-pointer shadow-lg"
          title="Close details"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Backdrop Section */}
        <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-black">
          {!backdropError && movie.backdropUrl ? (
            <img
              src={movie.backdropUrl}
              alt={movie.title}
              onError={() => setBackdropError(true)}
              className="w-full h-full object-cover object-top opacity-70 scale-105"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-neutral-950 via-neutral-900 to-black" />
          )}

          {/* Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-900 via-neutral-900/60 to-transparent" />

          {/* Quick Actions & Title in Header */}
          <div className="absolute bottom-6 left-6 sm:left-10 right-6 sm:right-10 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                {aiExplanation?.metrics?.matchPercentage ? (
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 backdrop-blur-md">
                    {aiExplanation.metrics.matchPercentage}% Match For You
                  </span>
                ) : null}

                <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 backdrop-blur-md">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {movie.rating.toFixed(1)} / 10
                </span>

                <span className="text-xs font-medium text-neutral-300 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-md">
                  {movie.releaseYear}
                </span>

                {movie.duration > 0 && (
                  <span className="text-xs font-medium text-neutral-300 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-md">
                    {movie.duration}m
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight font-serif drop-shadow-lg">
                {movie.title}
              </h2>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-2.5">
              <button
                id="modal-play-trailer-btn"
                onClick={() => onPlayTrailer(movie)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-black font-extrabold text-sm hover:bg-neutral-200 transition-all shadow-xl hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Trailer</span>
              </button>

              <button
                id="modal-watchlist-btn"
                onClick={() => onToggleWatchlist(movie)}
                className={`p-3 rounded-xl border transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md ${
                  isWatchlisted
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-950/40'
                    : 'bg-black/60 border-white/20 text-neutral-200 hover:border-white hover:text-white'
                }`}
                title={isWatchlisted ? 'In My List' : 'Add to My List'}
              >
                {isWatchlisted ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </button>

              <button
                id="modal-like-btn"
                onClick={() => onToggleLike(movie)}
                className={`p-3 rounded-xl border transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md ${
                  isLiked
                    ? 'bg-red-500/30 border-red-500 text-red-400 shadow-lg shadow-red-950/40'
                    : 'bg-black/60 border-white/20 text-neutral-200 hover:text-red-400 hover:border-red-400'
                }`}
                title={isLiked ? 'Liked' : 'Like'}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-10 space-y-8">
          {/* Main Grid: Details + Rating */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left 2 Cols: Synopsis, Genres, Director, Cast */}
            <div className="md:col-span-2 space-y-5">
              {/* Synopsis */}
              <div>
                <h4 className="text-xs uppercase tracking-wider font-bold text-neutral-400 mb-2">
                  Storyline
                </h4>
                <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                  {movie.description}
                </p>
              </div>

              {/* Cast & Crew Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10 text-sm">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                    Director
                  </span>
                  <span className="font-semibold text-white">{movie.director}</span>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                    Starring
                  </span>
                  <span className="text-neutral-300">{(movie.cast || []).join(', ')}</span>
                </div>
              </div>

              {/* Genres & Tags */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-neutral-400 mr-1 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Genres:
                  </span>
                  {(movie.genres || []).map((g) => (
                    <button
                      key={g}
                      onClick={() => {
                        onSelectGenre?.(g);
                        onClose();
                      }}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-neutral-200 border border-white/10 transition-colors cursor-pointer"
                    >
                      {g}
                    </button>
                  ))}
                </div>

                {movie.tags && movie.tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-neutral-400 mr-2">Vibes:</span>
                    {movie.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-neutral-800 text-neutral-300 border border-white/5"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right 1 Col: User Rating Box & Quick Stats */}
            <div className="space-y-4 bg-neutral-950/80 p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
              <div>
                <h4 className="text-xs uppercase tracking-wider font-bold text-neutral-400 mb-2">
                  Your Personal Rating
                </h4>
                <div className="flex items-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => onRateMovie(movie, star)}
                      className="p-1 text-neutral-500 hover:text-amber-400 transition-colors cursor-pointer"
                      title={`Rate ${star} Stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          (hoverRating !== null ? hoverRating >= star : currentRating >= star)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-neutral-700'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-xs text-neutral-400">
                  {currentRating > 0
                    ? `You rated this ${currentRating} / 5 stars`
                    : 'Click stars to rate and tune recommendations'}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs text-neutral-400">
                <div className="flex justify-between">
                  <span>Language</span>
                  <span className="text-white font-semibold">{movie.language}</span>
                </div>
                <div className="flex justify-between">
                  <span>TMDB Votes</span>
                  <span className="text-white font-semibold">{movie.voteCount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Popularity Score</span>
                  <span className="text-white font-semibold">{movie.popularity.toFixed(1)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Grounded Explanation Banner */}
          <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 p-6 rounded-2xl border border-white/15 relative overflow-hidden">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-white/10 text-amber-400 border border-white/10 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    Why CineMatch Recommends This
                    {aiExplanation?.source === 'gemini' && (
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Gemini Grounded
                      </span>
                    )}
                  </h4>
                </div>

                {loadingAi ? (
                  <div className="flex items-center gap-2 text-xs text-neutral-400 py-2">
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing your affinity vectors...</span>
                  </div>
                ) : aiExplanation ? (
                  <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
                    {aiExplanation.explanation}
                  </p>
                ) : (
                  <p className="text-xs text-neutral-400">
                    Strongly matches your interest in {(movie.genres || []).join(', ')} and shares high content similarity with titles in your library.
                  </p>
                )}

                {/* Matched Themes */}
                {aiExplanation?.metrics?.matchedKeywords && aiExplanation.metrics.matchedKeywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-neutral-400">Matched themes:</span>
                    {aiExplanation.metrics.matchedKeywords.slice(0, 4).map((kw) => (
                      <span key={kw} className="px-2 py-0.5 rounded bg-white/10 text-neutral-200 text-[11px] font-medium">
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Collapsible Technical Breakdown for Curious Users */}
            <div className="mt-4 pt-3 border-t border-white/10">
              <button
                onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
                className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors font-medium cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{showTechnicalDetails ? 'Hide' : 'View'} Algorithmic Score Breakdown</span>
                {showTechnicalDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showTechnicalDetails && aiExplanation && (
                <div className="mt-3 p-4 rounded-xl bg-black/60 border border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center animate-in fade-in duration-200">
                  <div>
                    <span className="text-[10px] uppercase text-neutral-400 block mb-0.5">TF-IDF Similarity</span>
                    <span className="text-sm font-bold text-emerald-400">
                      {(aiExplanation.metrics.contentScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-neutral-400 block mb-0.5">Collaborative SVD</span>
                    <span className="text-sm font-bold text-indigo-400">
                      {(aiExplanation.metrics.collaborativeScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-neutral-400 block mb-0.5">Predicted Rating</span>
                    <span className="text-sm font-bold text-amber-400">
                      {aiExplanation.metrics.predictedRating.toFixed(1)} / 5.0
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-neutral-400 block mb-0.5">Hybrid Match</span>
                    <span className="text-sm font-bold text-white">
                      {(aiExplanation.metrics.finalScore * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* More Like This Row */}
          {similarMovies.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold text-white flex items-center gap-2 font-serif">
                  <Film className="w-4 h-4 text-neutral-400" />
                  More Like {movie.title}
                </h4>
                <span className="text-xs text-neutral-400">
                  Calculated via TF-IDF Cosine Similarity
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {similarMovies.map(({ movie: simMovie, similarity }) => (
                  <div
                    key={simMovie.id}
                    onClick={() => onSelectMovie(simMovie)}
                    className="group/sim cursor-pointer rounded-xl overflow-hidden bg-neutral-950 border border-white/10 hover:border-white/40 transition-all transform hover:-translate-y-1.5 shadow-lg"
                  >
                    <div className="aspect-[2/3] relative w-full overflow-hidden bg-neutral-800">
                      {simMovie.posterUrl ? (
                        <img
                          src={simMovie.posterUrl}
                          alt={simMovie.title}
                          className="w-full h-full object-cover group-hover/sim:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="p-2 text-xs text-neutral-300 font-bold">{simMovie.title}</div>
                      )}
                      <div className="absolute top-1.5 right-1.5 bg-black/80 backdrop-blur-sm px-2 py-0.5 rounded-md text-[10px] font-black text-emerald-400 border border-emerald-500/30">
                        {Math.round(similarity * 100)}% Match
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-bold text-white truncate">{simMovie.title}</div>
                      <div className="text-[10px] text-neutral-400 flex items-center justify-between mt-1">
                        <span>{simMovie.releaseYear}</span>
                        <span className="text-amber-400 font-bold">★ {simMovie.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
