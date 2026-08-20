import React, { useState } from 'react';
import { Star, Heart, ThumbsUp, Sparkles, Info, Clock, Check } from 'lucide-react';
import { Movie, RecommendationScore } from '../types.js';

interface MovieCardProps {
  movie: Movie;
  recScore?: RecommendationScore;
  isFavorited?: boolean;
  isLiked?: boolean;
  userRating?: number;
  onSelectMovie: (movie: Movie) => void;
  onToggleFavorite: (movieId: string, e: React.MouseEvent) => void;
  onToggleLike: (movieId: string, e: React.MouseEvent) => void;
  onRateMovie: (movieId: string, rating: number, e: React.MouseEvent) => void;
  onOpenWhyThisMovie?: (movie: Movie, e: React.MouseEvent) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  recScore,
  isFavorited = false,
  isLiked = false,
  userRating,
  onSelectMovie,
  onToggleFavorite,
  onToggleLike,
  onRateMovie,
  onOpenWhyThisMovie
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [imgError, setImgError] = useState(false);

  const matchPct = recScore ? recScore.matchPercentage : Math.round((movie.rating / 5) * 100);

  const getMatchColor = (pct: number) => {
    if (pct >= 85) return 'bg-indigo-600 text-white font-bold font-mono shadow-sm';
    if (pct >= 70) return 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 font-mono';
    return 'bg-[#1a1a1a] text-gray-300 border border-white/10 font-mono';
  };

  return (
    <div
      id={`movie-card-${movie.id}`}
      onClick={() => onSelectMovie(movie)}
      className="group relative bg-[#111] hover:bg-[#161616] rounded-xl overflow-hidden border border-white/5 hover:border-white/20 transition-all duration-200 hover:shadow-2xl hover:shadow-black/80 flex flex-col cursor-pointer"
    >
      {/* Poster Image Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#050505]">
        <img
          src={imgError ? 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80' : movie.posterUrl}
          alt={movie.title}
          onError={() => setImgError(true)}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent opacity-85 group-hover:opacity-60 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 pointer-events-none">
          {/* Match Score Badge */}
          {recScore ? (
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md backdrop-blur-md ${getMatchColor(matchPct)}`}>
              {matchPct}% Match
            </span>
          ) : (
            <span className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-black/70 backdrop-blur-md text-yellow-400 border border-white/10 flex items-center gap-1">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              {movie.rating.toFixed(1)}
            </span>
          )}

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-1 pointer-events-auto">
            <button
              id={`fav-btn-${movie.id}`}
              title={isFavorited ? 'Remove from Watchlist' : 'Add to Watchlist'}
              onClick={(e) => onToggleFavorite(movie.id, e)}
              className={`p-1.5 rounded-full backdrop-blur-md transition-all ${
                isFavorited
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-950/60 scale-105'
                  : 'bg-black/70 text-gray-300 hover:text-white hover:bg-black/90 border border-white/10'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
            </button>
            <button
              id={`like-btn-${movie.id}`}
              title={isLiked ? 'Liked' : 'Like'}
              onClick={(e) => onToggleLike(movie.id, e)}
              className={`p-1.5 rounded-full backdrop-blur-md transition-all ${
                isLiked
                  ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-950/60 scale-105'
                  : 'bg-black/70 text-gray-300 hover:text-white hover:bg-black/90 border border-white/10'
              }`}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Floating "Why this movie?" trigger */}
        {onOpenWhyThisMovie && (
          <button
            id={`why-btn-${movie.id}`}
            onClick={(e) => onOpenWhyThisMovie(movie, e)}
            className="absolute bottom-2.5 left-2.5 right-2.5 py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-150 transform translate-y-1 group-hover:translate-y-0 shadow-lg shadow-indigo-950/60"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            Why this movie?
          </button>
        )}
      </div>

      {/* Card Content & Info */}
      <div className="p-3 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-start justify-between gap-1">
            <h3 className="font-semibold text-xs text-white line-clamp-1 group-hover:text-indigo-400 transition-colors">
              {movie.title}
            </h3>
            <span className="text-[10px] text-gray-400 font-mono flex-shrink-0">{movie.releaseYear}</span>
          </div>

          {/* Genres Chips */}
          <div className="flex flex-wrap gap-1 mt-1.5">
            {movie.genres.slice(0, 2).map((g) => (
              <span
                key={g}
                className="px-1.5 py-0.5 text-[9px] font-medium rounded bg-[#1a1a1a] text-gray-300 border border-white/5"
              >
                {g}
              </span>
            ))}
            {movie.genres.length > 2 && (
              <span className="text-[9px] text-gray-500 self-center">+{movie.genres.length - 2}</span>
            )}
          </div>
        </div>

        {/* Algorithmic / Recommendation snippet if provided */}
        {recScore?.explanation && (
          <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed bg-[#0a0a0a] p-1.5 rounded border border-white/5">
            {recScore.explanation}
          </p>
        )}

        {/* Bottom Interactive Rating & Duration */}
        <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
          {/* 5-Star Interactive Rating Widget */}
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const activeVal = hoverRating !== null ? hoverRating : (userRating || 0);
              const isFilled = star <= activeVal;
              return (
                <button
                  key={star}
                  id={`rate-${movie.id}-star-${star}`}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  onClick={(e) => onRateMovie(movie.id, star, e)}
                  title={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  className="p-0.5 text-gray-700 hover:scale-125 transition-transform"
                >
                  <Star
                    className={`w-3 h-3 ${
                      isFilled
                        ? userRating && hoverRating === null
                          ? 'text-yellow-500 fill-yellow-500'
                          : 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-700'
                    }`}
                  />
                </button>
              );
            })}
            {userRating ? (
              <span className="text-[10px] font-bold text-yellow-400 font-mono ml-1">{userRating}★</span>
            ) : (
              <span className="text-[10px] text-gray-500 ml-1">Rate</span>
            )}
          </div>

          {/* Director or Duration */}
          <div className="text-[10px] text-gray-500 flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3 text-gray-600" />
            {movie.duration}m
          </div>
        </div>
      </div>
    </div>
  );
};
