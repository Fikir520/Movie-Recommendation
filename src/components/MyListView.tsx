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
      <div className="max-w-4xl mx-auto px-6 sm:px-12 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-neutral-900 border border-white/10 flex items-center justify-center mx-auto text-amber-400 shadow-2xl">
          <Bookmark className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-white font-serif">
            Your Personal Movie Library
          </h2>
          <p className="text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
            Sign in to track your saved watchlist, liked films, star ratings, and watch history synchronized across all your devices.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onOpenAuth?.('signin')}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-extrabold text-xs shadow-xl hover:bg-neutral-200 transition-all cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </button>
          <button
            onClick={() => onOpenAuth?.('signup')}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:opacity-90 text-black font-extrabold text-xs shadow-xl transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Free Account</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12 py-10 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-serif">
          My Library & Activity
        </h2>
        <p className="text-sm text-neutral-400 mt-1">
          Your saved watchlist, liked masterpieces, personal ratings, and viewing history for {currentUser?.name || currentUser?.username}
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
          <span>My List ({watchlistMovies.length})</span>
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
          <span>Liked Titles ({likedMovies.length})</span>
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
          <span>Ratings ({ratedEntries.length})</span>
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
          <span>Watch History ({historyMovies.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'watchlist' && (
          <div>
            {watchlistMovies.length === 0 ? (
              <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
                <Bookmark className="w-12 h-12 text-neutral-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">Your watchlist is currently empty</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    Explore trending movies and click the bookmark button on any movie card to save it here.
                  </p>
                </div>
                <button
                  onClick={onNavigateToDiscover}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Discover Movies</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
                {watchlistMovies.map((movie) => (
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
            )}
          </div>
        )}

        {activeTab === 'liked' && (
          <div>
            {likedMovies.length === 0 ? (
              <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
                <Heart className="w-12 h-12 text-neutral-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">No liked movies yet</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    Tap the heart icon on films you love to train your content-based AI profile.
                  </p>
                </div>
                <button
                  onClick={onNavigateToDiscover}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Explore Movies</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
                {likedMovies.map((movie) => (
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
            )}
          </div>
        )}

        {activeTab === 'rated' && (
          <div>
            {ratedEntries.length === 0 ? (
              <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
                <Star className="w-12 h-12 text-neutral-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">No rated movies yet</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    Rate movies 1 to 5 stars to calibrate your collaborative filtering matrix.
                  </p>
                </div>
                <button
                  onClick={onNavigateToDiscover}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Start Rating</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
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
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md border border-amber-400/40 text-amber-400 text-[10px] font-black flex items-center gap-1 z-20 pointer-events-none">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span>{rating} / 5</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            {historyMovies.length === 0 ? (
              <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/5 space-y-4">
                <History className="w-12 h-12 text-neutral-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">No viewing history recorded</h3>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    Movies you interact with and watch trailers for will be logged here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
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
            )}
          </div>
        )}
      </div>
    </div>
  );
};
