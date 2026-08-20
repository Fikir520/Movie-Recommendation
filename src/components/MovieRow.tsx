import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Movie, RecommendationScore } from '../types.js';
import { MovieCard } from './MovieCard.js';
import { GenreTheme } from '../lib/genreThemes.js';

interface MovieRowProps {
  title: string;
  subtitle?: string;
  badge?: string;
  movies: (Movie | RecommendationScore)[];
  userFavorites: string[];
  userLikes: string[];
  userRatings: Record<string, number>;
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  onToggleLike: (movie: Movie) => void;
  onRateMovie: (movie: Movie, rating: number) => void;
  onPlayTrailer: (movie: Movie) => void;
  onWhyThisMovie?: (movie: Movie) => void;
  activeTheme?: GenreTheme;
}

export const MovieRow: React.FC<MovieRowProps> = ({
  title,
  subtitle,
  badge,
  movies,
  userFavorites = [],
  userLikes = [],
  userRatings = {},
  onSelectMovie,
  onToggleWatchlist,
  onToggleLike,
  onRateMovie,
  onPlayTrailer,
  onWhyThisMovie,
  activeTheme
}) => {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const scrollAmount = rowRef.current.clientWidth * 0.75;
      rowRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (!movies || movies.length === 0) return null;

  const safeFavorites = userFavorites || [];
  const safeLikes = userLikes || [];
  const safeRatings = userRatings || {};

  return (
    <section className="relative py-4 group/row">
      {/* Header */}
      <div className="flex items-end justify-between px-6 sm:px-12 mb-3.5">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight font-serif">
              {title}
            </h3>
            {badge && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/10 text-white border border-white/15 backdrop-blur-md">
                <Sparkles className="w-3 h-3 text-amber-400" />
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              {subtitle}
            </p>
          )}
        </div>

        {/* Scroll Controls */}
        <div className="hidden sm:flex items-center gap-2 opacity-0 group-hover/row:opacity-100 transition-opacity duration-200">
          <button
            onClick={() => scroll('left')}
            className="p-2.5 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/15 transition-all shadow-xl hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md"
            title="Scroll Left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2.5 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/15 transition-all shadow-xl hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md"
            title="Scroll Right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Movie Cards Container with Side Fades */}
      <div className="relative">
        <div
          ref={rowRef}
          className="flex items-center gap-4.5 overflow-x-auto px-6 sm:px-12 pb-5 pt-1.5 no-scrollbar scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {movies.map((item) => {
            const isRec = 'movie' in item;
            const movie = isRec ? item.movie : item;
            const matchScore = isRec ? item.finalScore : undefined;

            if (!movie) return null;

            return (
              <MovieCard
                key={movie.id}
                movie={movie}
                matchScore={matchScore}
                isWatchlisted={safeFavorites.includes(movie.id)}
                isLiked={safeLikes.includes(movie.id)}
                userRating={safeRatings[movie.id]}
                onSelect={onSelectMovie}
                onToggleWatchlist={onToggleWatchlist}
                onToggleLike={onToggleLike}
                onRate={onRateMovie}
                onPlayTrailer={onPlayTrailer}
                onWhyThisMovie={onWhyThisMovie}
                activeTheme={activeTheme}
                size="md"
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
