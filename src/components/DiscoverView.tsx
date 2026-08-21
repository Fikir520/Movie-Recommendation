import React, { useState, useMemo, useEffect } from 'react';
import { Search, SlidersHorizontal, RotateCcw, Sparkles, Star, Film, X, Globe, Compass, Filter } from 'lucide-react';
import { Movie } from '../types.js';
import { ALL_GENRES, COUNTRIES, ALL_LANGUAGES } from '../data/movies.js';
import { MovieCard } from './MovieCard.js';
import { GenreTheme, getGenreTheme, GENRE_THEMES } from '../lib/genreThemes.js';
import { useI18n } from '../lib/i18n.js';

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
  initialCountry?: string | null;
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
  initialCountry = null,
  activeTheme
}) => {
  const { t, isRTL } = useI18n();

  const safeFavorites = userFavorites || [];
  const safeLikes = userLikes || [];
  const safeRatings = userRatings || {};

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedCountry, setSelectedCountry] = useState<string>(initialCountry || 'all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'rating' | 'year' | 'title'>('popularity');
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedDecade, setSelectedDecade] = useState<string>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  useEffect(() => {
    if (initialCountry) {
      setSelectedCountry(initialCountry);
    }
  }, [initialCountry]);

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

        // Country filter
        if (selectedCountry !== 'all' && movie.country?.toLowerCase() !== selectedCountry.toLowerCase()) {
          return false;
        }

        // Language filter
        if (selectedLanguage !== 'all' && movie.language?.toLowerCase() !== selectedLanguage.toLowerCase()) {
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

        // Search query filter (title, original title, director, cast, keywords, tags, country, language)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = (movie.title || '').toLowerCase().includes(q);
          const matchOrig = (movie.originalTitle || '').toLowerCase().includes(q);
          const matchDirector = (movie.director || '').toLowerCase().includes(q);
          const matchCast = (movie.cast || []).some((c) => (c || '').toLowerCase().includes(q));
          const matchKeywords = (movie.keywords || []).some((k) => (k || '').toLowerCase().includes(q));
          const matchGenres = (movie.genres || []).some((g) => (g || '').toLowerCase().includes(q));
          const matchTags = (movie.tags || []).some((t) => (t || '').toLowerCase().includes(q));
          const matchCountry = (movie.country || '').toLowerCase().includes(q);
          const matchLanguage = (movie.language || '').toLowerCase().includes(q);

          if (!matchTitle && !matchOrig && !matchDirector && !matchCast && !matchKeywords && !matchGenres && !matchTags && !matchCountry && !matchLanguage) {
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
  }, [allMovies, selectedGenre, selectedCountry, selectedLanguage, minRating, selectedDecade, searchQuery, sortBy]);

  const resetFilters = () => {
    onSelectGenre(null);
    setSelectedCountry('all');
    setSelectedLanguage('all');
    setSearchQuery('');
    setMinRating(0);
    setSelectedDecade('all');
    setSortBy('popularity');
  };

  const isFiltering =
    !!selectedGenre ||
    selectedCountry !== 'all' ||
    selectedLanguage !== 'all' ||
    !!searchQuery.trim() ||
    minRating > 0 ||
    selectedDecade !== 'all';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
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
                    {filteredMovies.length} {t.discover.resultsFound}
                  </span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-white font-serif">
                  {selectedGenre}
                </h2>
                <p className="text-sm text-neutral-300 max-w-2xl mt-1 leading-relaxed">
                  {currentGenreTheme.description}
                </p>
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
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-widest mb-1">
                <Globe className="w-3.5 h-3.5" />
                <span>{t.discover.title}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-serif">
                {t.discover.title}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl leading-relaxed">
                {t.discover.subtitle}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Country Spotlight Quick-Filter Pills */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-neutral-400">
          <span className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>BROWSE BY COUNTRY & REGION</span>
          </span>
          {selectedCountry !== 'all' && (
            <button
              onClick={() => setSelectedCountry('all')}
              className="text-amber-400 hover:underline cursor-pointer"
            >
              Reset Country
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
          <button
            onClick={() => setSelectedCountry('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedCountry === 'all'
                ? 'bg-white text-black shadow-lg shadow-white/10'
                : 'bg-neutral-900/80 text-neutral-300 hover:text-white hover:bg-neutral-800 border border-white/10'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t.discover.allCountries}</span>
          </button>

          {COUNTRIES.map((country) => {
            const isSelected = selectedCountry.toLowerCase() === country.name.toLowerCase();
            return (
              <button
                key={country.code}
                id={`country-pill-${country.code}`}
                onClick={() => setSelectedCountry(isSelected ? 'all' : country.name)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-black font-black shadow-lg shadow-amber-500/20 scale-105'
                    : 'bg-neutral-900/80 text-neutral-300 hover:text-white hover:bg-neutral-800 border border-white/10'
                }`}
              >
                <span className="text-sm">{country.flag}</span>
                <span>{country.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Genre Pills with Live Atmosphere Triggers */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-neutral-400">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>SELECT GENRE</span>
          </span>
          {selectedGenre && (
            <button
              onClick={() => onSelectGenre(null)}
              className="text-neutral-400 hover:text-white underline cursor-pointer"
            >
              Reset Genre
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
          <button
            onClick={() => onSelectGenre(null)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedGenre === null
                ? 'bg-white text-black shadow-lg shadow-white/10'
                : 'bg-neutral-900/80 text-neutral-300 hover:text-white hover:bg-neutral-800 border border-white/10'
            }`}
          >
            {t.discover.allGenres}
          </button>

          {ALL_GENRES.map((genre) => {
            const isSelected = selectedGenre === genre;
            const theme = GENRE_THEMES[genre];
            const pillColor = theme ? theme.primaryColor : '#8b5cf6';

            return (
              <button
                key={genre}
                onClick={() => onSelectGenre(isSelected ? null : genre)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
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

      {/* Main Search & Multi-Filter Control Bar */}
      <div className="p-4 bg-neutral-900/85 border border-white/10 rounded-2xl backdrop-blur-md space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 ${isRTL ? 'right-3.5' : 'left-3.5'}`} />
            <input
              id="discover-search-input"
              type="text"
              placeholder={t.discover.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full bg-neutral-950/90 border border-white/10 rounded-xl py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400/60 transition-all ${
                isRTL ? 'pr-10 pl-8' : 'pl-10 pr-8'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`absolute top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white p-1 ${isRTL ? 'left-3' : 'right-3'}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Country Selector Dropdown */}
          <div className="flex items-center gap-2">
            <select
              id="discover-country-select"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="bg-neutral-950/90 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-amber-400/60 cursor-pointer"
            >
              <option value="all">{t.discover.allCountries}</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>

            {/* Language Selector Dropdown */}
            <select
              id="discover-language-select"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-neutral-950/90 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-amber-400/60 cursor-pointer"
            >
              <option value="all">{t.discover.allLanguages}</option>
              {ALL_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>

            {/* Sort Dropdown */}
            <select
              id="discover-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-neutral-950/90 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-amber-400/60 cursor-pointer hidden sm:block"
            >
              <option value="popularity">Popularity</option>
              <option value="rating">Rating (Highest)</option>
              <option value="year">Release Year</option>
              <option value="title">Title (A-Z)</option>
            </select>

            {/* Filter Drawer Toggle */}
            <button
              id="toggle-advanced-filters-btn"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                showAdvancedFilters || minRating > 0 || selectedDecade !== 'all'
                  ? 'bg-white text-black border-white'
                  : 'bg-neutral-950/90 border-white/10 text-neutral-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">More Filters</span>
              {(minRating > 0 || selectedDecade !== 'all') && (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              )}
            </button>

            {/* Reset button */}
            {isFiltering && (
              <button
                onClick={resetFilters}
                className="p-2.5 rounded-xl bg-neutral-950/90 border border-white/10 text-neutral-400 hover:text-white transition-all cursor-pointer"
                title={t.discover.clearFilters}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Summary Tags */}
        {isFiltering && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-neutral-400 text-[11px] font-semibold">Active:</span>
            {selectedCountry !== 'all' && (
              <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1">
                <span>Country: {selectedCountry}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCountry('all')} />
              </span>
            )}
            {selectedLanguage !== 'all' && (
              <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold flex items-center gap-1">
                <span>Language: {selectedLanguage}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedLanguage('all')} />
              </span>
            )}
            {selectedGenre && (
              <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1">
                <span>Genre: {selectedGenre}</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => onSelectGenre(null)} />
              </span>
            )}
            {minRating > 0 && (
              <span className="px-2.5 py-0.5 rounded-lg bg-white/10 text-neutral-200 text-xs font-semibold flex items-center gap-1">
                <span>Rating: {minRating}★+</span>
                <X className="w-3 h-3 cursor-pointer" onClick={() => setMinRating(0)} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Advanced Filter Drawer */}
      {showAdvancedFilters && (
        <div className="p-5 bg-neutral-900/95 border border-white/10 rounded-2xl backdrop-blur-md grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Min Rating Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
              <span>{t.discover.ratingLabel}</span>
              <span className="text-amber-400 font-black">
                {minRating > 0 ? `${minRating.toFixed(1)}★+` : t.discover.allRatings}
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
              {t.discover.yearLabel}
            </label>
            <select
              value={selectedDecade}
              onChange={(e) => setSelectedDecade(e.target.value)}
              className="w-full bg-neutral-950 border border-white/10 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-amber-400"
            >
              <option value="all">{t.discover.allYears}</option>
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
              {t.discover.resultsFound}: <span className="font-bold text-white text-sm">{filteredMovies.length}</span> of {allMovies.length}
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={resetFilters}
                className="text-xs text-amber-400 hover:underline cursor-pointer"
              >
                {t.discover.clearFilters}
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
            <h3 className="text-lg font-bold text-white">{t.discover.noResults}</h3>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              {t.discover.noResultsDesc}
            </p>
            <button
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer shadow-lg"
            >
              {t.discover.clearFilters}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
