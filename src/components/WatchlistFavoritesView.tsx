import React, { useState } from 'react';
import { Heart, ThumbsUp, Star, Film, Eye, Sparkles, Trash2 } from 'lucide-react';
import { Movie, UserProfile } from '../types.js';
import { MovieCard } from './MovieCard.js';

interface WatchlistFavoritesViewProps {
  currentUser: UserProfile;
  allMovies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onToggleFavorite: (movieId: string, e: React.MouseEvent) => void;
  onToggleLike: (movieId: string, e: React.MouseEvent) => void;
  onRateMovie: (movieId: string, rating: number, e: React.MouseEvent) => void;
  onOpenWhyThisMovie: (movie: Movie, e: React.MouseEvent) => void;
}

export const WatchlistFavoritesView: React.FC<WatchlistFavoritesViewProps> = ({
  currentUser,
  allMovies,
  onSelectMovie,
  onToggleFavorite,
  onToggleLike,
  onRateMovie,
  onOpenWhyThisMovie
}) => {
  const [subTab, setSubTab] = useState<'favorites' | 'likes' | 'rated' | 'history'>('favorites');

  const movieMap = new Map(allMovies.map(m => [m.id, m]));

  const favoriteMovies = currentUser.favorites.map(id => movieMap.get(id)).filter(Boolean) as Movie[];
  const likedMovies = currentUser.likes.map(id => movieMap.get(id)).filter(Boolean) as Movie[];
  const ratedMovies = Object.keys(currentUser.ratings).map(id => movieMap.get(id)).filter(Boolean) as Movie[];
  const historyMovies = currentUser.watchHistory.map(id => movieMap.get(id)).filter(Boolean) as Movie[];

  let activeList: Movie[] = [];
  if (subTab === 'favorites') activeList = favoriteMovies;
  else if (subTab === 'likes') activeList = likedMovies;
  else if (subTab === 'rated') activeList = ratedMovies;
  else activeList = historyMovies;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Heart className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              My Watchlist & Interactions
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Explicit & implicit feedback data used to train your Matrix Factorization latent factor vector.
          </p>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-1.5 bg-[#0a0a0a] p-1.5 rounded-xl border border-white/10 self-start sm:self-auto">
          <button
            onClick={() => setSubTab('favorites')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'favorites' ? 'bg-indigo-600 text-white shadow-sm font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            Watchlist ({favoriteMovies.length})
          </button>
          <button
            onClick={() => setSubTab('likes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'likes' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            Likes ({likedMovies.length})
          </button>
          <button
            onClick={() => setSubTab('rated')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'rated' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            Ratings ({ratedMovies.length})
          </button>
          <button
            onClick={() => setSubTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              subTab === 'history' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            History ({historyMovies.length})
          </button>
        </div>
      </div>

      {/* Movie List Grid */}
      {activeList.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-[#0a0a0a] border border-white/5 space-y-3">
          <Film className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No movies in this collection yet</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Browse movies or recommendations and click the heart, like, or star rating icons to add items to your profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {activeList.map((movie) => {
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
