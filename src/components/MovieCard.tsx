import React, { useState } from 'react';
import { Star, Plus, Check, Heart, Play, Info, Sparkles } from 'lucide-react';
import { Movie } from '../types.js';
import { GenreTheme, getGenreTheme } from '../lib/genreThemes.js';

interface MovieCardProps {
  movie: Movie;
  matchScore?: number; // 0 to 1
  isWatchlisted?: boolean;
  isLiked?: boolean;
  userRating?: number;
  onSelect: (movie: Movie) => void;
  onToggleWatchlist?: (movie: Movie) => void;
  onToggleLike?: (movie: Movie) => void;
  onRate?: (movie: Movie, rating: number) => void;
  onPlayTrailer?: (movie: Movie) => void;
  onWhyThisMovie?: (movie: Movie) => void;
  priority?: boolean;
  size?: 'sm' | 'md' | 'lg';
  activeTheme?: GenreTheme;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  matchScore,
  isWatchlisted = false,
  isLiked = false,
  userRating,
  onSelect,
  onToggleWatchlist,
  onToggleLike,
  onRate,
  onPlayTrailer,
  onWhyThisMovie,
  size = 'md',
  activeTheme
}) => {
  const [imageError, setImageError] = useState(false);

  const matchPercent = matchScore !== undefined && matchScore > 0 ? Math.round(matchScore * 100) : null;
  const primaryGenre = movie.genres?.[0] || 'Drama';
  const movieTheme = activeTheme || getGenreTheme(primaryGenre);

  const cardSizes = {
    sm: 'w-[155px] sm:w-[175px] aspect-[2/3]',
    md: 'w-[185px] sm:w-[215px] aspect-[2/3]',
    lg: 'w-[225px] sm:w-[255px] aspect-[2/3]'
  };

  // Fallback poster with elegant dark styling
  const fallbackPoster = (
    <div className="w-full h-full bg-gradient-to-br from-neutral-800 via-neutral-900 to-black flex flex-col justify-end p-4 border border-white/5">
      <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
        {primaryGenre}
      </div>
      <div className="text-sm font-black text-white line-clamp-2 leading-tight">
        {movie.title}
      </div>
      <div className="text-xs text-neutral-400 mt-2 flex items-center justify-between">
        <span>{movie.releaseYear}</span>
        <span className="flex items-center gap-1 text-amber-400 font-bold">
          <Star className="w-3 h-3 fill-current" />
          {(movie.rating || 0).toFixed(1)}
        </span>
      </div>
    </div>
  );

  return (
    <div
      id={`movie-card-${movie.id}`}
      className={`group relative flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 transform-gpu hover:-translate-y-2 hover:shadow-2xl bg-neutral-900 border border-white/10 ${movieTheme.cardBorderAccent} ${cardSizes[size]}`}
      onClick={() => onSelect(movie)}
      style={{
        boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.5)'
      }}
    >
      {/* Poster Image Container */}
      <div className="relative w-full h-full">
        {!imageError && movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={movie.title}
            loading="lazy"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
        ) : (
          fallbackPoster
        )}

        {/* Top Badges (Match Score / TMDB Rating / User Star) */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-10">
          {matchPercent !== null ? (
            <div
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-tight shadow-lg backdrop-blur-md border ${
                matchPercent >= 85
                  ? 'bg-emerald-600/90 text-white border-emerald-400/30'
                  : matchPercent >= 70
                  ? 'bg-indigo-600/90 text-white border-indigo-400/30'
                  : 'bg-neutral-800/90 text-neutral-200 border-white/15'
              }`}
            >
              {matchPercent}% Match
            </div>
          ) : (
            <div className="flex items-center gap-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-full text-[11px] font-bold text-amber-400 border border-white/10 shadow-md">
              <Star className="w-3 h-3 fill-current" />
              <span>{(movie.rating || 0).toFixed(1)}</span>
            </div>
          )}

          {userRating && (
            <div className="flex items-center gap-1 bg-amber-500 text-black px-2 py-0.5 rounded-full text-[10px] font-black shadow-md">
              <Star className="w-2.5 h-2.5 fill-current" />
              <span>{userRating}★</span>
            </div>
          )}
        </div>

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3.5 z-20">
          <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            {/* Title & Metadata */}
            <h4 className="font-extrabold text-white text-sm leading-snug line-clamp-1 mb-1">
              {movie.title}
            </h4>

            <div className="flex items-center gap-2 text-[11px] text-neutral-300 mb-3">
              <span>{movie.releaseYear}</span>
              <span>•</span>
              <span>{movie.duration}m</span>
              <span>•</span>
              <span className="text-neutral-300 font-medium truncate max-w-[70px]">
                {primaryGenre}
              </span>
            </div>

            {/* Interactive Action Bar */}
            <div
              className="flex items-center justify-between gap-1 pt-2 border-t border-white/15"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-1.5">
                {/* Play Trailer */}
                <button
                  id={`play-trailer-card-${movie.id}`}
                  onClick={() => onPlayTrailer?.(movie)}
                  className="p-2 rounded-full bg-white text-black hover:bg-neutral-200 transition-all shadow-md hover:scale-110 active:scale-95 cursor-pointer"
                  title="Watch Trailer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>

                {/* Watchlist toggle */}
                <button
                  id={`watchlist-card-${movie.id}`}
                  onClick={() => onToggleWatchlist?.(movie)}
                  className={`p-2 rounded-full border transition-all hover:scale-110 active:scale-95 cursor-pointer ${
                    isWatchlisted
                      ? 'bg-emerald-600 border-emerald-500 text-white shadow-md'
                      : 'bg-black/60 border-white/20 text-neutral-200 hover:border-white hover:text-white'
                  }`}
                  title={isWatchlisted ? 'Remove from My List' : 'Add to My List'}
                >
                  {isWatchlisted ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </button>

                {/* Like toggle */}
                <button
                  id={`like-card-${movie.id}`}
                  onClick={() => onToggleLike?.(movie)}
                  className={`p-2 rounded-full border transition-all hover:scale-110 active:scale-95 cursor-pointer ${
                    isLiked
                      ? 'bg-red-500/30 border-red-500 text-red-400 shadow-md'
                      : 'bg-black/60 border-white/20 text-neutral-200 hover:border-red-400 hover:text-red-400'
                  }`}
                  title={isLiked ? 'Liked' : 'Like Movie'}
                >
                  <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="flex items-center gap-1">
                {/* Why This Movie Recommendation trigger */}
                {onWhyThisMovie && (
                  <button
                    id={`why-movie-card-${movie.id}`}
                    onClick={() => onWhyThisMovie(movie)}
                    className="p-2 rounded-full bg-black/60 border border-white/20 text-amber-300 hover:text-amber-200 hover:border-amber-400/50 transition-all hover:scale-110 cursor-pointer"
                    title="Why CineMatch recommended this"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* View Details modal */}
                <button
                  id={`info-card-${movie.id}`}
                  onClick={() => onSelect(movie)}
                  className="p-2 rounded-full bg-black/60 border border-white/20 text-neutral-300 hover:text-white hover:border-white transition-all hover:scale-110 cursor-pointer"
                  title="View Full Details"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
