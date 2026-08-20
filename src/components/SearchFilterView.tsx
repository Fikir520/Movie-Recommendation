import React, { useState, useMemo } from 'react';
import { Search, Filter, SlidersHorizontal, Star, Calendar, Clock, Film, Sparkles, X } from 'lucide-react';
import { Movie, UserProfile } from '../types.js';
import { MovieCard } from './MovieCard.js';

interface SearchFilterViewProps {
  movies: Movie[];
  currentUser: UserProfile;
  onSelectMovie: (movie: Movie) => void;
  onToggleFavorite: (movieId: string, e: React.MouseEvent) => void;
  onToggleLike: (movieId: string, e: React.MouseEvent) => void;
  onRateMovie: (movieId: string, rating: number, e: React.MouseEvent) => void;
  onOpenWhyThisMovie: (movie: Movie, e: React.MouseEvent) => void;
  initialQuery?: string;
}

export const SearchFilterView: React.FC<SearchFilterViewProps> = ({
  movies,
  currentUser,
  onSelectMovie,
  onToggleFavorite,
  onToggleLike,
  onRateMovie,
  onOpenWhyThisMovie,
  initialQuery = ''
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'rating' | 'year' | 'title'>('rating');
  const [minRating, setMinRating] = useState<number>(0);
  const [minYear, setMinYear] = useState<number>(1990);

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    movies.forEach(m => m.genres.forEach(g => set.add(g)));
    return ['All', ...Array.from(set).sort()];
  }, [movies]);

  const filteredMovies = useMemo(() => {
    let list = [...movies];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(m =>
        m.title.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q) ||
        m.cast.some(c => c.toLowerCase().includes(q)) ||
        m.keywords.some(k => k.toLowerCase().includes(q)) ||
        m.genres.some(g => g.toLowerCase().includes(q)) ||
        m.description.toLowerCase().includes(q)
      );
    }

    if (selectedGenre !== 'All') {
      list = list.filter(m => m.genres.includes(selectedGenre));
    }

    if (minRating > 0) {
      list = list.filter(m => m.rating >= minRating);
    }

    if (minYear > 1990) {
      list = list.filter(m => m.releaseYear >= minYear);
    }

    if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'year') {
      list.sort((a, b) => b.releaseYear - a.releaseYear);
    } else if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }

    return list;
  }, [movies, searchQuery, selectedGenre, sortBy, minRating, minYear]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <Film className="w-5 h-5" />
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Explore Full Movie Catalog
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">
          Search across 40 curated cinema classics by title, director, cast, plot keywords, or filter by genres and ratings.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-[#111] p-4 rounded-2xl border border-white/10 space-y-4 shadow-xl">
        
        {/* Search Input and Sort selector */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="catalog-search-input"
              type="text"
              placeholder="Search by title, director (Nolan, Tarantino), actor, keyword (heist, spacetime)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-xl text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-gray-400 font-semibold whitespace-nowrap">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'rating' | 'year' | 'title')}
              className="bg-[#0a0a0a] border border-white/10 text-xs text-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500"
            >
              <option value="rating">Highest IMDb Rating</option>
              <option value="year">Newest Release Year</option>
              <option value="title">Alphabetical Title</option>
            </select>
          </div>
        </div>

        {/* Genre Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {allGenres.map((genre) => {
            const isSelected = selectedGenre === genre;
            return (
              <button
                key={genre}
                id={`explore-genre-${genre}`}
                onClick={() => setSelectedGenre(genre)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-950/50'
                    : 'bg-[#0a0a0a] text-gray-400 hover:text-gray-200 border border-white/5'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>

      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>Showing <strong className="text-white">{filteredMovies.length}</strong> movies</span>
        {searchQuery && (
          <span>Search filter applied: <strong className="text-indigo-400">"{searchQuery}"</strong></span>
        )}
      </div>

      {/* Movies Grid */}
      {filteredMovies.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-[#111] border border-white/5 space-y-3">
          <Film className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No movies found matching your query</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Try searching for a different director, keyword, or clear your genre filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredMovies.map((movie) => {
            const isFav = currentUser.favorites.includes(movie.id);
            const isLk = currentUser.likes.includes(movie.id);
            const uRating = currentUser.ratings[movie.id];

            return (
              <MovieCard
                key={movie.id}
                movie={movie}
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
