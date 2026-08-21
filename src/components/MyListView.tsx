import React, { useState } from 'react';
import {
  Bookmark,
  Heart,
  Star,
  History,
  Film,
  Compass,
  LogIn,
  UserPlus
} from 'lucide-react';
import { Movie, UserProfile } from '../types.js';
import { MovieCard } from './MovieCard.js';
import { GenreTheme } from '../lib/genreThemes.js';
import { useI18n } from '../lib/i18n.js';

interface MyListViewProps {
  currentUser: UserProfile | null;
  allMovies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  onToggleLike: (movie: Movie) => void;
  onRateMovie: (movie: Movie, rating: number) => void;
  onPlayTrailer: (movie: Movie) => void;
  onWhyThisMovie?: (movie: Movie) => void;
  onNavigateToDiscover: () => void;
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
  activeTheme?: GenreTheme;
}

export const MyListView: React.FC<MyListViewProps> = ({
  currentUser,
  allMovies,
  onSelectMovie,
  onToggleWatchlist,
  onToggleLike,
  onRateMovie,
  onPlayTrailer,
  onWhyThisMovie,
  onNavigateToDiscover,
  onOpenAuth,
  activeTheme
}) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'watchlist' | 'liked' | 'rated' | 'history'>('watchlist');

  // If user is not logged in
  const isGuest = !currentUser || currentUser.id === 'guest';

  // Map IDs to full movie objects
  const movieMap = new Map<string, Movie>(allMovies.map((m) => [m.id, m]));

  const safeFavorites = currentUser?.favorites || [];
  const safeLikes = currentUser?.likes || [];
  const safeRatings = currentUser?.ratings || {};
  const safeHistory = currentUser?.watchHistory || [];

  const watchlistMovies = safeFavorites
    .map((id) => movieMap.get(id))
    .filter((m): m is Movie => !!m);

  const likedMovies = safeLikes
    .map((id) => movieMap.get(id))
    .filter((m): m is Movie => !!m);

  const ratedEntries = Object.entries(safeRatings)
    .map(([id, rating]) => ({ movie: movieMap.get(id), rating }))
    .filter((entry): entry is { movie: Movie; rating: number } => !!entry.movie)
    .sort((a, b) => b.rating - a.rating);

  const historyMovies = safeHistory
    .map((id) => movieMap.get(id))
    .filter((m): m is Movie => !!m);

  if (isGuest) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-neutral-900 border border-white/10 flex items-center justify-center mx-auto text-amber-400 shadow-2xl">
          <Bookmark className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-white font-serif">
            {t.myList.guestTitle}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
            {t.myList.guestDesc}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onOpenAuth?.('signin')}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-extrabold text-xs shadow-xl hover:bg-neutral-200 transition-all cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{t.nav.signIn}</span>
          </button>
          <button
            onClick={() => onOpenAuth?.('signup')}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:opacity-90 text-black font-extrabold text-xs shadow-xl transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.nav.createAccount}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-serif">
          {t.myList.title}
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1">
          {t.myList.subtitle} ({currentUser?.name || currentUser?.username})
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('watchlist')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'watchlist'
              ? 'bg-white text-black shadow-lg shadow-white/10'
              : 'bg-neutral-900/80 text-neutral-400 hover:text-white border border-white/10'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>{t.myList.watchlistTab} ({watchlistMovies.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('liked')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'liked'
              ? 'bg-white text-black shadow-lg shadow-white/10'
              : 'bg-neutral-900/80 text-neutral-400 hover:text-white border border-white/10'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>{t.myList.likedTab} ({likedMovies.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('rated')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'rated'
              ? 'bg-white text-black shadow-lg shadow-white/10'
              : 'bg-neutral-900/80 text-neutral-400 hover:text-white border border-white/10'
          }`}
        >
          <Star className="w-3.5 h-3.5" />
          <span>{t.myList.ratedTab} ({ratedEntries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'bg-white text-black shadow-lg shadow-white/10'
              : 'bg-neutral-900/80 text-neutral-400 hover:text-white border border-white/10'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>{t.myList.historyTab} ({historyMovies.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'watchlist' && (
          <div>
            {watchlistMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                {watchlistMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    isWatchlisted={true}
                    isLiked={safeLikes.includes(movie.id)}
                    userRating={safeRatings[movie.id]}
                    onSelect={onSelectMovie}
                    onToggleWatchlist={onToggleWatchlist}
                    onToggleLike={onToggleLike}
                    onRate={onRateMovie}
                    onPlayTrailer={onPlayTrailer}
                    onWhyThisMovie={onWhyThisMovie}
                    activeTheme={activeTheme}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
                <Bookmark className="w-12 h-12 text-neutral-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">{t.myList.emptyWatchlist}</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    {t.myList.emptyWatchlistDesc}
                  </p>
                </div>
                <button
                  onClick={onNavigateToDiscover}
                  className="px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer shadow-lg"
                >
                  {t.myList.discoverBtn}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'liked' && (
          <div>
            {likedMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                {likedMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    isWatchlisted={safeFavorites.includes(movie.id)}
                    isLiked={true}
                    userRating={safeRatings[movie.id]}
                    onSelect={onSelectMovie}
                    onToggleWatchlist={onToggleWatchlist}
                    onToggleLike={onToggleLike}
                    onRate={onRateMovie}
                    onPlayTrailer={onPlayTrailer}
                    onWhyThisMovie={onWhyThisMovie}
                    activeTheme={activeTheme}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
                <Heart className="w-12 h-12 text-neutral-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">{t.myList.emptyLiked}</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    {t.myList.emptyLikedDesc}
                  </p>
                </div>
                <button
                  onClick={onNavigateToDiscover}
                  className="px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer shadow-lg"
                >
                  {t.myList.discoverBtn}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'rated' && (
          <div>
            {ratedEntries.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                {ratedEntries.map(({ movie, rating }) => (
                  <div key={movie.id} className="relative group">
                    <MovieCard
                      movie={movie}
                      isWatchlisted={safeFavorites.includes(movie.id)}
                      isLiked={safeLikes.includes(movie.id)}
                      userRating={rating}
                      onSelect={onSelectMovie}
                      onToggleWatchlist={onToggleWatchlist}
                      onToggleLike={onToggleLike}
                      onRate={onRateMovie}
                      onPlayTrailer={onPlayTrailer}
                      onWhyThisMovie={onWhyThisMovie}
                      activeTheme={activeTheme}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
                <Star className="w-12 h-12 text-neutral-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">{t.myList.emptyRated}</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    {t.myList.emptyRatedDesc}
                  </p>
                </div>
                <button
                  onClick={onNavigateToDiscover}
                  className="px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer shadow-lg"
                >
                  {t.myList.discoverBtn}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            {historyMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                {historyMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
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
                    activeTheme={activeTheme}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
                <History className="w-12 h-12 text-neutral-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">{t.myList.emptyHistory}</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    {t.myList.emptyHistoryDesc}
                  </p>
                </div>
                <button
                  onClick={onNavigateToDiscover}
                  className="px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer shadow-lg"
                >
                  {t.myList.discoverBtn}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
