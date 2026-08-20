import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, RotateCcw, Sparkles, Star, Film, X } from 'lucide-react';
import { Movie } from '../types.js';
import { ALL_GENRES } from '../data/movies.js';
import { MovieCard } from './MovieCard.js';
import { GenreTheme, getGenreTheme, GENRE_THEMES } from '../lib/genreThemes.js';

interface DiscoverViewProps {
  allMovies: Movie[];
  userFavorites: string[];
  userLikes: string[];
  userRatings: Record<string, number>;
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  onToggleLike: (movie: Movie) => void;
  onRateMovie: (movie: Movie, rating: number) => void;
  onPlayTrailer: (movie: Movie) => void;
  onWhyThisMovie?: (movie: Movie) => void;
  initialSearchQuery?: string;
  selectedGenre: string | null;
  onSelectGenre: (genre: string | null) => void;
  activeTheme?: GenreTheme;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  allMovies = [],
  userFavorites = [],
  userLikes = [],
  userRatings = {},
  onSelectMovie,
  onToggleWatchlist,
  onToggleLike,
  onRateMovie,
  onPlayTrailer,
  onWhyThisMovie,
  initialSearchQuery = '',
  selectedGenre,
  onSelectGenre,
  activeTheme
}) => {
  const safeFavorites = userFavorites || [];
  const safeLikes = userLikes || [];
  const safeRatings = userRatings || {};
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [sortBy, setSortBy] = useState<'popularity' | 'rating' | 'year' | 'title'>('popularity');
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedDecade, setSelectedDecade] = useState<string>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Active theme corresponding to the selected genre
  const currentGenreTheme = selectedGenre ? getGenreTheme(selectedGenre) : activeTheme;

  // Filter and sort movies
  const filteredMovies = useMemo(() => {
    return (allMovies || [])
      .filter((movie) => {
        // Genre filter
        if (selectedGenre && !(movie.genres || []).includes(selectedGenre)) {
          return false;
        }
        // Min Rating filter
        if (minRating > 0 && (movie.rating || 0) < minRating) {
          return false;
        }
        // Decade filter
        if (selectedDecade !== 'all') {
          const decadeStart = parseInt(selectedDecade, 10);
          if (movie.releaseYear < decadeStart || movie.releaseYear >= decadeStart + 10) {
            return false;
          }
        }
        // Search query filter (title, director, cast, keywords, tags)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = (movie.title || '').toLowerCase().includes(q);
          const matchDirector = (movie.director || '').toLowerCase().includes(q);
          const matchCast = (movie.cast || []).some((c) => (c || '').toLowerCase().includes(q));
          const matchKeywords = (movie.keywords || []).some((k) => (k || '').toLowerCase().includes(q));
          const matchGenres = (movie.genres || []).some((g) => (g || '').toLowerCase().includes(q));
          const matchTags = (movie.tags || []).some((t) => (t || '').toLowerCase().includes(q));
          if (!matchTitle && !matchDirector && !matchCast && !matchKeywords && !matchGenres && !matchTags) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popularity') return (b.popularity || 0) - (a.popularity || 0);
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'year') return (b.releaseYear || 0) - (a.releaseYear || 0);
        if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
        return 0;
      });
  }, [allMovies, selectedGenre, minRating, selectedDecade, searchQuery, sortBy]);

  const resetFilters = () => {
    onSelectGenre(null);
    setSearchQuery('');
    setMinRating(0);
    setSelectedDecade('all');
    setSortBy('popularity');
  };

  const isFiltering = !!selectedGenre || !!searchQuery.trim() || minRating > 0 || selectedDecade !== 'all';

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12 py-10 space-y-8">
      {/* Top Banner / Atmospheric Header */}
      <div className="space-y-4">
        {selectedGenre && currentGenreTheme ? (
          <div 
            className="p-6 sm:p-8 rounded-3xl backdrop-blur-xl border transition-all duration-500 relative overflow-hidden"
            style={{
              borderColor: currentGenreTheme.primaryColor + '40',
              backgroundColor: 'rgba(10, 10, 15, 0.65)',
              boxShadow: `0 20px 40px -15px ${currentGenreTheme.accentGlow}`
            }}
          >
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span 
                    className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider"
                    style={{
                      backgroundColor: currentGenreTheme.primaryColor + '25',
                      color: currentGenreTheme.primaryColor
                    }}
                  >
                    Active Genre Atmosphere
                  </span>
                  <span className="text-xs text-neutral-400">
                    {filteredMovies.length} movies found
                  </span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-white font-serif">
                  {selectedGenre}
                </h2>
                <p className="text-sm text-neutral-300 max-w-2xl mt-1 leading-relaxed">
                  {currentGenreTheme.description}
                </p>
                {currentGenreTheme.heroQuote && (
                  <p className="text-xs italic text-neutral-400 mt-2 font-serif">
                    "{currentGenreTheme.heroQuote}"
                  </p>
                )}
              </div>

              <button
                onClick={() => onSelectGenre(null)}
                className="self-start sm:self-center flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-neutral-200 text-xs font-bold transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Genre</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">
                <Film className="w-3.5 h-3.5 text-neutral-400" />
                <span>Cinematic Discovery</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-serif">
                Explore the Catalog
              </h2>
              <p className="text-sm text-neutral-400 mt-1">
                Browse our collection of {allMovies.length} cinematic titles spanning 18 genres
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Genre Pills with Live Atmosphere Triggers */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-neutral-400">
          <span>SELECT GENRE ATMOSPHERE</span>
          {selectedGenre && (
            <button
              onClick={() => onSelectGenre(null)}
              className="text-neutral-400 hover:text-white underline cursor-pointer"
            >
              Reset to All
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
          <button
            onClick={() => onSelectGenre(null)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedGenre === null
                ? 'bg-white text-black shadow-lg shadow-white/10 scale-105'
                : 'bg-neutral-900/80 text-neutral-300 hover:text-white hover:bg-neutral-800 border border-white/10'
            }`}
          >
            All Genres
          </button>

          {ALL_GENRES.map((genre) => {
            const isSelected = selectedGenre === genre;
            const theme = GENRE_THEMES[genre];
            const pillColor = theme ? theme.primaryColor : '#8b5cf6';

            return (
              <button
                key={genre}
                onClick={() => onSelectGenre(isSelected ? null : genre)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'text-white shadow-lg scale-105 border'
                    : 'bg-neutral-900/80 text-neutral-300 hover:text-white hover:bg-neutral-800 border border-white/10'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: pillColor,
                        borderColor: pillColor,
                        boxShadow: `0 4px 20px ${pillColor}60`
                      }
                    : undefined
                }
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: pillColor }}
                />
                <span>{genre}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 bg-neutral-900/80 border border-white/10 rounded-2xl backdrop-blur-md">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            id="discover-search-input"
            type="text"
            placeholder="Search by title, director, actors, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-950/80 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/30 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2">
          <select
            id="discover-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-neutral-950/80 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-white/30 cursor-pointer"
          >
            <option value="popularity">Sort by Popularity</option>
            <option value="rating">Sort by Rating (Highest)</option>
            <option value="year">Sort by Release Year</option>
            <option value="title">Sort by Title (A-Z)</option>
          </select>

          {/* Filter Toggle */}
          <button
            id="toggle-advanced-filters-btn"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              showAdvancedFilters || minRating > 0 || selectedDecade !== 'all'
                ? 'bg-white text-black border-white'
                : 'bg-neutral-950/80 border-white/10 text-neutral-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {(minRating > 0 || selectedDecade !== 'all') && (
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>

          {/* Reset button */}
          {isFiltering && (
            <button
              onClick={resetFilters}
              className="p-2.5 rounded-xl bg-neutral-950/80 border border-white/10 text-neutral-400 hover:text-white transition-all cursor-pointer"
              title="Reset all filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filter Drawer */}
      {showAdvancedFilters && (
        <div className="p-5 bg-neutral-900/90 border border-white/10 rounded-2xl backdrop-blur-md grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Min Rating Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
              <span>Minimum TMDB Rating</span>
              <span className="text-amber-400 font-black">
                {minRating > 0 ? `${minRating.toFixed(1)}★+` : 'All Ratings'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="9"
              step="0.5"
              value={minRating}
              onChange={(e) => setMinRating(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-neutral-500">
              <span>Any</span>
              <span>7.0★</span>
              <span>8.0★</span>
              <span>8.5★+</span>
            </div>
          </div>

          {/* Decade Filter */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-neutral-300">
              Release Era / Decade
            </label>
            <select
              value={selectedDecade}
              onChange={(e) => setSelectedDecade(e.target.value)}
              className="w-full bg-neutral-950 border border-white/10 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-white/30"
            >
              <option value="all">All Eras (1970 - 2026)</option>
              <option value="2020">2020s (Modern Era)</option>
              <option value="2010">2010s</option>
              <option value="2000">2000s</option>
              <option value="1990">1990s</option>
              <option value="1980">1980s</option>
              <option value="1970">1970s & Classics</option>
            </select>
          </div>

          {/* Filter Status Summary */}
          <div className="flex flex-col justify-between">
            <div className="text-xs text-neutral-400">
              Showing <span className="font-bold text-white">{filteredMovies.length}</span> of {allMovies.length} movies
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={resetFilters}
                className="text-xs text-neutral-400 hover:text-white underline cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Movies Grid */}
      <div>
        {filteredMovies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
            {filteredMovies.map((movie) => (
              <div key={movie.id} className="flex justify-center">
                <MovieCard
                  movie={movie}
                  isWatchlisted={safeFavorites.includes(movie.id)}
                  isLiked={safeLikes.includes(movie.id)}
                  userRating={safeRatings[movie.id]}
                  onSelect={onSelectMovie}
                  onToggleWatchlist={onToggleWatchlist}
                  onToggleLike={onToggleLike}
                  onRate={onRateMovie}
                  onPlayTrailer={onPlayTrailer}
                  onWhyThisMovie={onWhyThisMovie}
                  activeTheme={currentGenreTheme}
                  size="md"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-4 bg-neutral-900/40 rounded-3xl border border-white/5 p-8">
            <Film className="w-12 h-12 text-neutral-600 mx-auto" />
            <h3 className="text-lg font-bold text-white">No movies match your criteria</h3>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              Try adjusting your search query, minimum rating, or genre filter to explore other cinematic titles.
            </p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
