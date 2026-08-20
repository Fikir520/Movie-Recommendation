import React, { useState } from 'react';
import { Play, Plus, Check, Heart, Info, Sparkles, Star, ChevronLeft, ChevronRight, Volume2, Film } from 'lucide-react';
import { Movie } from '../types.js';
import { GenreTheme, DEFAULT_CINEMATCH_THEME } from '../lib/genreThemes.js';

interface HeroBannerProps {
  movie: Movie;
  allFeaturedMovies?: Movie[];
  onSelectFeaturedIndex?: (index: number) => void;
  featuredIndex?: number;
  matchScore?: number;
  isWatchlisted: boolean;
  isLiked: boolean;
  onSelect: (movie: Movie) => void;
  onPlayTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  onToggleLike: (movie: Movie) => void;
  explanationSnippet?: string;
  theme?: GenreTheme;
  onSelectGenre?: (genre: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  movie,
  allFeaturedMovies = [],
  onSelectFeaturedIndex,
  featuredIndex = 0,
  matchScore,
  isWatchlisted,
  isLiked,
  onSelect,
  onPlayTrailer,
  onToggleWatchlist,
  onToggleLike,
  explanationSnippet,
  theme = DEFAULT_CINEMATCH_THEME,
  onSelectGenre
}) => {
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  const matchPercent = matchScore ? Math.round(matchScore * 100) : 96;

  return (
    <div className="relative w-full min-h-[560px] sm:min-h-[640px] lg:min-h-[720px] overflow-hidden select-none flex flex-col justify-end">
      {/* Background Image Container */}
      <div className="absolute inset-0 z-0">
        {!backdropFailed && movie.backdropUrl ? (
          <img
            src={movie.backdropUrl}
            alt={movie.title}
            onError={() => setBackdropFailed(true)}
            className="w-full h-full object-cover object-center scale-105 transition-all duration-1000 transform-gpu"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-neutral-950 via-neutral-900 to-black" />
        )}

        {/* Layered Cinematic Gradient Masks */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/80 to-transparent w-full md:w-3/4" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#09090b]/90 via-[#09090b]/40 to-transparent" />
        
        {/* Dynamic Genre Ambient Tint */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none transition-all duration-1000"
          style={{
            background: `radial-gradient(circle at 20% 50%, ${theme.primaryColor}, transparent 60%)`
          }}
        />
      </div>

      {/* Hero Content Grid */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-12 pb-14 sm:pb-20 pt-28">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          
          {/* Main Info Column */}
          <div className="max-w-2xl space-y-4">
            
            {/* Top Match Badge & Metadata Chips */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Algorithmic Match Score Pill */}
              <div 
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wide shadow-lg backdrop-blur-md border"
                style={{
                  backgroundColor: matchPercent >= 85 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(139, 92, 246, 0.2)',
                  color: matchPercent >= 85 ? '#34d399' : '#c084fc',
                  borderColor: matchPercent >= 85 ? 'rgba(16, 185, 129, 0.4)' : 'rgba(139, 92, 246, 0.4)'
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{matchPercent}% Match For You</span>
              </div>

              {/* TMDB Rating */}
              <div className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 backdrop-blur-md">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{movie.rating.toFixed(1)}</span>
                <span className="text-[10px] text-neutral-400 font-normal">/ 10</span>
              </div>

              {/* Release Year */}
              <span className="text-xs font-semibold text-neutral-300 bg-white/10 px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-md">
                {movie.releaseYear}
              </span>

              {/* Duration */}
              {movie.duration > 0 && (
                <span className="text-xs font-medium text-neutral-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5 backdrop-blur-md">
                  {movie.duration}m
                </span>
              )}

              {/* Director Tag */}
              {movie.director && (
                <span className="hidden sm:inline-flex text-xs text-neutral-400 bg-white/5 px-2.5 py-1 rounded-full border border-white/5 backdrop-blur-md">
                  Dir. {movie.director}
                </span>
              )}
            </div>

            {/* Movie Title */}
            <h1 
              id="hero-movie-title"
              className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.05] drop-shadow-2xl font-serif"
            >
              {movie.title}
            </h1>

            {/* Genres Row */}
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold">
              {(movie.genres || []).map((genre) => (
                <button
                  key={genre}
                  onClick={() => onSelectGenre?.(genre)}
                  className="px-2.5 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-neutral-200 hover:text-white border border-white/10 transition-all cursor-pointer backdrop-blur-sm"
                >
                  {genre}
                </button>
              ))}
            </div>

            {/* Plot Synopsis */}
            <p className="text-neutral-300 text-sm sm:text-base line-clamp-3 leading-relaxed max-w-xl text-shadow">
              {movie.description}
            </p>

            {/* Grounded Recommendation Reason Snippet */}
            {explanationSnippet && (
              <div 
                className="p-3 rounded-xl backdrop-blur-md border flex items-start gap-2.5 max-w-xl text-xs"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.45)',
                  borderColor: 'rgba(255, 255, 255, 0.12)'
                }}
              >
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-neutral-300 leading-relaxed">
                  <span className="font-bold text-white">Why CineMatch recommends: </span>
                  {explanationSnippet}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {/* Watch Trailer Button */}
              <button
                id="hero-play-trailer-btn"
                onClick={() => onPlayTrailer(movie)}
                className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white text-black font-extrabold text-sm hover:bg-neutral-200 transition-all shadow-2xl hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Trailer</span>
              </button>

              {/* Add to My List Button */}
              <button
                id="hero-watchlist-btn"
                onClick={() => onToggleWatchlist(movie)}
                className={`flex items-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm backdrop-blur-md border transition-all cursor-pointer ${
                  isWatchlisted
                    ? 'bg-emerald-600/90 border-emerald-500 text-white shadow-lg shadow-emerald-950/40'
                    : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                }`}
              >
                {isWatchlisted ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>In My List</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Add to My List</span>
                  </>
                )}
              </button>

              {/* Like Button */}
              <button
                id="hero-like-btn"
                onClick={() => onToggleLike(movie)}
                className={`p-3.5 rounded-xl backdrop-blur-md border transition-all cursor-pointer ${
                  isLiked
                    ? 'bg-red-500/25 border-red-500 text-red-400 shadow-lg shadow-red-950/40'
                    : 'bg-white/10 hover:bg-white/20 border-white/20 text-white hover:text-red-400'
                }`}
                title={isLiked ? 'Liked' : 'Like this movie'}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </button>

              {/* More Details Button */}
              <button
                id="hero-more-info-btn"
                onClick={() => onSelect(movie)}
                className="flex items-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm bg-neutral-900/80 hover:bg-neutral-800 text-neutral-200 hover:text-white border border-white/15 backdrop-blur-md transition-all cursor-pointer"
              >
                <Info className="w-4 h-4" />
                <span>More Details</span>
              </button>
            </div>
          </div>

          {/* Optional Right Column: Interactive Poster Card & Carousel Switcher */}
          <div className="hidden lg:flex flex-col items-center gap-4 shrink-0">
            {/* Real Poster Thumbnail */}
            {!posterFailed && movie.posterUrl && (
              <div 
                onClick={() => onSelect(movie)}
                className="relative w-44 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border border-white/15 cursor-pointer transform hover:scale-105 hover:-translate-y-1 transition-all duration-300 group"
              >
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  onError={() => setPosterFailed(true)}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-xs font-bold text-white px-3 py-1.5 rounded-lg bg-black/70 border border-white/20 backdrop-blur-sm">
                    View Details
                  </span>
                </div>
              </div>
            )}

            {/* Featured Carousel Indicators */}
            {allFeaturedMovies.length > 1 && onSelectFeaturedIndex && (
              <div className="flex items-center gap-2 p-1.5 rounded-full bg-black/50 border border-white/10 backdrop-blur-md">
                <button
                  id="hero-prev-btn"
                  onClick={() =>
                    onSelectFeaturedIndex(
                      (featuredIndex - 1 + allFeaturedMovies.length) % allFeaturedMovies.length
                    )
                  }
                  className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="Previous featured film"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1.5 px-1">
                  {allFeaturedMovies.slice(0, 5).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => onSelectFeaturedIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === featuredIndex
                          ? 'w-6 bg-white'
                          : 'w-1.5 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>

                <button
                  id="hero-next-btn"
                  onClick={() =>
                    onSelectFeaturedIndex((featuredIndex + 1) % allFeaturedMovies.length)
                  }
                  className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="Next featured film"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
