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
  Film,
  Languages
} from 'lucide-react';
import { Movie, UserProfile } from '../types.js';
import { fetchAIExplanation, fetchItemSimilar } from '../lib/api.js';
import { getGenreTheme } from '../lib/genreThemes.js';
import { useI18n } from '../lib/i18n.js';
import { COUNTRIES } from '../data/movies.js';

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
  const { t, isRTL } = useI18n();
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
        .then((res) => setSimilarMovies(res))
        .catch((err) => console.error('Failed to fetch similar movies:', err));

      // Fetch AI explanation
      setLoadingAi(true);
      fetchAIExplanation({
        userId: currentUser.id,
        movieId: movie.id
      })
        .then((res) => {
          setAiExplanation(res);
          setLoadingAi(false);
        })
        .catch((err) => {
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

  const countryInfo = COUNTRIES.find((c) => c.name.toLowerCase() === (movie.country || '').toLowerCase());
  const flag = countryInfo ? countryInfo.flag : '🌍';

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
          className={`absolute top-4 z-30 p-2.5 rounded-full bg-black/70 hover:bg-black text-neutral-300 hover:text-white border border-white/20 backdrop-blur-md transition-all hover:scale-105 cursor-pointer shadow-lg ${
            isRTL ? 'left-4' : 'right-4'
          }`}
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
                    {aiExplanation.metrics.matchPercentage}% {t.movieDetail.matchScore}
                  </span>
                ) : null}

                <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 backdrop-blur-md">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {movie.rating.toFixed(1)} / 10
                </span>

                <span className="text-xs font-medium text-neutral-300 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-md">
                  {movie.releaseYear}
                </span>

                {movie.country && (
                  <span className="text-xs font-bold text-neutral-200 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-md flex items-center gap-1.5">
                    <span>{flag}</span>
                    <span>{movie.country}</span>
                  </span>
                )}

                {movie.duration > 0 && (
                  <span className="text-xs font-medium text-neutral-300 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-md">
                    {movie.duration} {t.common.mins}
                  </span>
                )}
              </div>

              <div className="space-y-0.5">
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight font-serif drop-shadow-lg">
                  {movie.title}
                </h2>
                {movie.originalTitle && movie.originalTitle !== movie.title && (
                  <div className="text-sm sm:text-base font-serif text-amber-300/90 font-medium">
                    {t.movieDetail.originalTitle}: {movie.originalTitle}
                  </div>
                )}
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-2.5">
              <button
                id="modal-play-trailer-btn"
                onClick={() => onPlayTrailer(movie)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-black font-extrabold text-sm hover:bg-neutral-200 transition-all shadow-xl hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.movieDetail.playTrailer}</span>
              </button>

              <button
                id="modal-watchlist-btn"
                onClick={() => onToggleWatchlist(movie)}
                className={`p-3 rounded-xl border transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md ${
                  isWatchlisted
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-950/40'
                    : 'bg-black/60 border-white/20 text-neutral-200 hover:border-white hover:text-white'
                }`}
                title={isWatchlisted ? t.movieDetail.inWatchlist : t.movieDetail.addWatchlist}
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
                title={isLiked ? t.movieDetail.liked : t.movieDetail.like}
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
            {/* Left 2 Cols: Synopsis, Genres, Director, Cast, Country, Language */}
            <div className="md:col-span-2 space-y-5">
              {/* Synopsis */}
              <div>
                <h4 className="text-xs uppercase tracking-wider font-bold text-neutral-400 mb-2">
                  {t.movieDetail.synopsis}
                </h4>
                <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
                  {movie.description}
                </p>
              </div>

              {/* Cast & Crew Info with Country and Language */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10 text-sm">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                    {t.movieDetail.director}
                  </span>
                  <span className="font-semibold text-white">{movie.director}</span>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                    {t.movieDetail.country}
                  </span>
                  <span className="font-semibold text-white flex items-center gap-1">
                    <span>{flag}</span>
                    <span>{movie.country || 'International'}</span>
                  </span>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                    {t.movieDetail.language}
                  </span>
                  <span className="font-semibold text-white">{movie.language || 'English'}</span>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                    {t.movieDetail.releaseYear}
                  </span>
                  <span className="font-semibold text-white">{movie.releaseYear}</span>
                </div>
              </div>

              {/* Starring */}
              <div className="pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                  {t.movieDetail.cast}
                </span>
                <span className="text-neutral-300 text-sm">{(movie.cast || []).join(', ')}</span>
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

            {/* Right Col: Star Rating Box & AI Recommendation Logic */}
            <div className="space-y-6">
              {/* User Rating Box */}
              <div className="p-6 rounded-2xl bg-neutral-950/80 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span>{t.movieDetail.rateMovie}</span>
                  </h4>
                  {currentRating > 0 && (
                    <span className="text-xs font-extrabold text-amber-400">
                      {currentRating} / 5
                    </span>
                  )}
                </div>

                {/* Interactive 5-Star Row */}
                <div className="flex items-center justify-center gap-2 py-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const isFilled = (hoverRating !== null ? hoverRating : currentRating) >= star;
                    return (
                      <button
                        key={star}
                        id={`rate-star-${star}`}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        onClick={() => onRateMovie(movie, star)}
                        className="p-1 text-2xl transition-transform hover:scale-125 active:scale-95 focus:outline-none cursor-pointer"
                        title={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            isFilled
                              ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                              : 'text-neutral-600 hover:text-neutral-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="text-[11px] text-neutral-500 text-center leading-snug">
                  {currentRating > 0
                    ? 'Your rating refines your matrix factorization weights.'
                    : 'Rate to calibrate personalized hybrid recommendations.'}
                </div>
              </div>

              {/* Algorithmic & AI Recommendation Reason */}
              <div className="p-5 rounded-2xl bg-neutral-950/80 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.movieDetail.whyThisMovie}</span>
                  </div>
                  {aiExplanation && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 font-mono border border-indigo-800/50">
                      Hybrid Engine
                    </span>
                  )}
                </div>

                {loadingAi ? (
                  <div className="space-y-2 py-2">
                    <div className="h-3 bg-neutral-800 rounded animate-pulse w-full" />
                    <div className="h-3 bg-neutral-800 rounded animate-pulse w-4/5" />
                  </div>
                ) : aiExplanation ? (
                  <div className="space-y-2">
                    <p className="text-xs text-neutral-300 leading-relaxed italic">
                      "{aiExplanation.explanation}"
                    </p>

                    <button
                      onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold pt-1 cursor-pointer"
                    >
                      <span>{showTechnicalDetails ? 'Hide Diagnostics' : 'Inspect Engine Diagnostics'}</span>
                      {showTechnicalDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    {showTechnicalDetails && (
                      <div className="p-3 rounded-xl bg-black/60 border border-white/5 space-y-2 text-[11px] text-neutral-400 font-mono animate-in fade-in">
                        <div className="flex justify-between">
                          <span>TF-IDF Content:</span>
                          <span className="text-emerald-400 font-bold">
                            {(aiExplanation.metrics.contentScore * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>SVD Collaborative:</span>
                          <span className="text-indigo-400 font-bold">
                            {(aiExplanation.metrics.collaborativeScore * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Predicted Rating:</span>
                          <span className="text-amber-400 font-bold">
                            {aiExplanation.metrics.predictedRating.toFixed(1)} / 5.0
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-neutral-500 italic">
                    Calculated using cosine similarity across genre vectors, country affinities, and rating matrix factorization.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Similar Movies Section */}
          {similarMovies.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-white/10">
              <h4 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>{t.movieDetail.similarMovies}</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {similarMovies.map(({ movie: sim, similarity }) => (
                  <button
                    key={sim.id}
                    onClick={() => onSelectMovie(sim)}
                    className="group relative rounded-xl overflow-hidden bg-neutral-950 border border-white/10 hover:border-amber-400/50 transition-all text-left cursor-pointer transform hover:-translate-y-1"
                  >
                    <div className="aspect-[2/3] w-full overflow-hidden bg-neutral-800">
                      <img
                        src={sim.posterUrl}
                        alt={sim.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-2 space-y-1">
                      <div className="text-xs font-bold text-white truncate">{sim.title}</div>
                      <div className="flex items-center justify-between text-[10px] text-neutral-400">
                        <span>{sim.releaseYear}</span>
                        <span className="text-emerald-400 font-mono">
                          {Math.round(similarity * 100)}% Sim
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
