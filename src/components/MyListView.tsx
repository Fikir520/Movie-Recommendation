import React, { useState } from 'react';
import {
  Bookmark,
  Heart,
  Star,
  History,
  Film,
  Compass
} from 'lucide-react';
import { Movie, UserProfile } from '../types.js';
import { MovieCard } from './MovieCard.js';
import { GenreTheme } from '../lib/genreThemes.js';

interface MyListViewProps {
  currentUser: UserProfile;
  allMovies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  onToggleLike: (movie: Movie) => void;
  onRateMovie: (movie: Movie, rating: number) => void;
  onPlayTrailer: (movie: Movie) => void;
  onWhyThisMovie?: (movie: Movie) => void;
  onNavigateToDiscover: () => void;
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
  activeTheme
}) => {
  const [activeTab, setActiveTab] = useState<'watchlist' | 'liked' | 'rated' | 'history'>('watchlist');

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

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12 py-10 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-serif">
          My Library & Activity
        </h2>
        <p className="text-sm text-neutral-400 mt-1">
          Your saved watchlist, liked masterpieces, personal ratings, and viewing history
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
      {activeTab === 'watchlist' && (
        <div>
          {watchlistMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
              {watchlistMovies.map((movie) => (
                <div key={movie.id} className="flex justify-center">
                  <MovieCard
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
                    size="md"
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Bookmark className="w-12 h-12 text-neutral-600" />}
              title="Your My List is Empty"
              description="Save movies you want to watch later by clicking the + button on any movie card or hero banner."
              buttonText="Discover Movies"
              onAction={onNavigateToDiscover}
            />
          )}
        </div>
      )}

      {activeTab === 'liked' && (
        <div>
          {likedMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
              {likedMovies.map((movie) => (
                <div key={movie.id} className="flex justify-center">
                  <MovieCard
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
                    size="md"
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Heart className="w-12 h-12 text-neutral-600" />}
              title="No Liked Movies Yet"
              description="Click the heart icon on any movie to bookmark your favorite films and refine your recommendations."
              buttonText="Explore Catalog"
              onAction={onNavigateToDiscover}
            />
          )}
        </div>
      )}

      {activeTab === 'rated' && (
        <div>
          {ratedEntries.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
              {ratedEntries.map(({ movie, rating }) => (
                <div key={movie.id} className="flex justify-center">
                  <MovieCard
                    movie={movie}
                    userRating={rating}
                    isWatchlisted={safeFavorites.includes(movie.id)}
                    isLiked={safeLikes.includes(movie.id)}
                    onSelect={onSelectMovie}
                    onToggleWatchlist={onToggleWatchlist}
                    onToggleLike={onToggleLike}
                    onRate={onRateMovie}
                    onPlayTrailer={onPlayTrailer}
                    onWhyThisMovie={onWhyThisMovie}
                    activeTheme={activeTheme}
                    size="md"
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Star className="w-12 h-12 text-neutral-600" />}
              title="No Ratings Submitted"
              description="Rate movies you have watched from 1 to 5 stars to train your personalized collaborative filtering engine."
              buttonText="Start Rating Movies"
              onAction={onNavigateToDiscover}
            />
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          {historyMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
              {historyMovies.map((movie) => (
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
                    activeTheme={activeTheme}
                    size="md"
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<History className="w-12 h-12 text-neutral-600" />}
              title="No Watch History"
              description="Movies you watch trailers for or explore in detail will automatically appear here."
              buttonText="Browse Catalog"
              onAction={onNavigateToDiscover}
            />
          )}
        </div>
      )}
    </div>
  );
};

const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText: string;
  onAction: () => void;
}> = ({ icon, title, description, buttonText, onAction }) => (
  <div className="p-12 text-center rounded-3xl bg-neutral-900/40 border border-white/5 space-y-4 max-w-md mx-auto my-8">
    <div className="flex justify-center">{icon}</div>
    <h3 className="text-lg font-bold text-white">{title}</h3>
    <p className="text-xs text-neutral-400 leading-relaxed">{description}</p>
    <button
      onClick={onAction}
      className="px-6 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition-all cursor-pointer"
    >
      {buttonText}
    </button>
  </div>
);
