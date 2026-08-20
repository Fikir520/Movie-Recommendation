import React, { useState, useEffect } from 'react';
import { X, Star, Heart, ThumbsUp, Sparkles, Clock, Calendar, User, Film, Globe, Tag } from 'lucide-react';
import { Movie, UserProfile, RecommendationScore } from '../types.js';
import { fetchItemSimilar, fetchMovieDetails } from '../lib/api.js';

interface MovieDetailModalProps {
  movie: Movie;
  currentUser: UserProfile;
  recScore?: RecommendationScore;
  isFavorited: boolean;
  isLiked: boolean;
  userRating?: number;
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
  onToggleFavorite: (movieId: string) => void;
  onToggleLike: (movieId: string) => void;
  onRateMovie: (movieId: string, rating: number) => void;
  onOpenWhyThisMovie: (movie: Movie) => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  currentUser,
  recScore,
  isFavorited,
  isLiked,
  userRating,
  onClose,
  onSelectMovie,
  onToggleFavorite,
  onToggleLike,
  onRateMovie,
  onOpenWhyThisMovie
}) => {
  const [similarMovies, setSimilarMovies] = useState<{ movie: Movie; similarity: number; sharedKeywords: string[] }[]>([]);
  const [tfidfKeywords, setTfidfKeywords] = useState<{ term: string; score: number }[]>([]);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  useEffect(() => {
    fetchItemSimilar(movie.id, 6).then(setSimilarMovies).catch(console.error);
    fetchMovieDetails(movie.id).then(res => setTfidfKeywords(res.tfidfKeywords || [])).catch(console.error);
  }, [movie.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        id="movie-detail-modal"
        className="relative w-full max-w-4xl max-h-[92vh] bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        
        {/* Modal Backdrop Banner */}
        <div className="relative h-48 sm:h-64 w-full bg-[#050505] flex-shrink-0">
          <img
            src={movie.backdropUrl || movie.posterUrl}
            alt={movie.title}
            className="w-full h-full object-cover opacity-35"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/60 to-transparent" />
          
          {/* Close button */}
          <button
            id="close-movie-detail-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-300 hover:text-white bg-[#050505]/70 hover:bg-[#1a1a1a] border border-white/10 rounded-full backdrop-blur-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Banner Title snippet */}
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-xs font-bold font-mono bg-indigo-600/30 text-indigo-300 border border-indigo-500/40">
                  {movie.rating.toFixed(1)} ★ IMDb
                </span>
                <span className="text-xs text-gray-400 font-mono">{movie.releaseYear}</span>
                <span className="text-xs text-gray-400 font-mono">{movie.duration} min</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
                {movie.title}
              </h1>
            </div>

            {/* Why this movie button */}
            <button
              onClick={() => onOpenWhyThisMovie(movie)}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-950/50 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-white" />
              Why this movie?
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Main Info Section */}
          <div className="flex flex-col md:flex-row gap-6">
            {/* Poster */}
            <div className="w-36 sm:w-44 flex-shrink-0">
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className="w-full aspect-[2/3] object-cover rounded-xl shadow-xl border border-white/10"
                referrerPolicy="no-referrer"
              />

              {/* User Actions */}
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={() => onToggleFavorite(movie.id)}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isFavorited
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                      : 'bg-[#1a1a1a] border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-rose-400 text-rose-400' : ''}`} />
                  {isFavorited ? 'Saved' : 'Watchlist'}
                </button>

                <button
                  onClick={() => onToggleLike(movie.id)}
                  className={`p-2 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                    isLiked
                      ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300'
                      : 'bg-[#1a1a1a] border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                  title={isLiked ? 'Liked' : 'Like'}
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-indigo-400 text-indigo-400' : ''}`} />
                </button>
              </div>

              {/* User Rating Widget */}
              <div className="mt-3 p-2.5 rounded-xl bg-[#0a0a0a] border border-white/5 text-center">
                <p className="text-[11px] text-gray-400 font-medium mb-1.5">Your Rating</p>
                <div className="flex items-center justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const activeVal = hoverRating !== null ? hoverRating : (userRating || 0);
                    const isFilled = star <= activeVal;
                    return (
                      <button
                        key={star}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        onClick={() => onRateMovie(movie.id, star)}
                        className="p-1 hover:scale-125 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            isFilled
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-700'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                {userRating && (
                  <p className="text-[10px] text-yellow-400 font-semibold mt-1 font-mono">Rated {userRating} / 5 Stars</p>
                )}
              </div>
            </div>

            {/* Details Content */}
            <div className="flex-1 space-y-4">
              
              {/* Synopsis */}
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Synopsis</h3>
                <p className="text-gray-200 text-sm leading-relaxed mt-1">{movie.description}</p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div>
                  <h4 className="text-[11px] text-gray-500 uppercase tracking-wider">Director</h4>
                  <p className="text-xs font-semibold text-gray-200 mt-0.5">{movie.director}</p>
                </div>
                <div>
                  <h4 className="text-[11px] text-gray-500 uppercase tracking-wider">Language</h4>
                  <p className="text-xs font-semibold text-gray-200 mt-0.5">{movie.language}</p>
                </div>
              </div>

              {/* Cast */}
              <div>
                <h4 className="text-[11px] text-gray-500 uppercase tracking-wider">Cast</h4>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {movie.cast.map(actor => (
                    <span key={actor} className="px-2 py-0.5 rounded-md bg-[#1a1a1a] text-gray-300 text-xs border border-white/5">
                      {actor}
                    </span>
                  ))}
                </div>
              </div>

              {/* Genres & Keywords */}
              <div>
                <h4 className="text-[11px] text-gray-500 uppercase tracking-wider">Genres & Themes</h4>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {movie.genres.map(genre => (
                    <span key={genre} className="px-2 py-0.5 rounded-md bg-indigo-600/20 text-indigo-300 text-xs border border-indigo-500/30">
                      {genre}
                    </span>
                  ))}
                  {movie.keywords.map(kw => (
                    <span key={kw} className="px-2 py-0.5 rounded-md bg-[#1a1a1a] text-gray-400 text-xs border border-white/5">
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Top TF-IDF Weighted Keywords from Engine */}
              {tfidfKeywords.length > 0 && (
                <div className="p-3 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-1.5">
                  <span className="text-[11px] font-bold text-indigo-400 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    Top TF-IDF Engine Weighted Terms
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {tfidfKeywords.slice(0, 6).map(item => (
                      <span key={item.term} className="px-2 py-0.5 rounded bg-[#111] border border-white/5 text-[11px] text-gray-300 font-mono">
                        {item.term} <span className="text-gray-500 text-[10px]">({item.score})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Section 2: "Because You Liked / Item Similar" Carousel */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">
                  Because You Liked <span className="text-indigo-400">"{movie.title}"</span>
                </h3>
              </div>
              <span className="text-xs text-gray-500">TF-IDF Cosine Similarity</span>
            </div>

            {similarMovies.length === 0 ? (
              <div className="py-4 text-center text-xs text-gray-500">Calculating cosine similarity vectors...</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {similarMovies.map(({ movie: simMovie, similarity }) => (
                  <div
                    key={simMovie.id}
                    onClick={() => onSelectMovie(simMovie)}
                    className="group bg-[#0a0a0a] p-2 rounded-xl border border-white/5 hover:border-indigo-500/40 transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div className="aspect-[2/3] w-full rounded-lg overflow-hidden relative mb-2">
                      <img
                        src={simMovie.posterUrl}
                        alt={simMovie.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-1 right-1 px-1.5 py-0.2 rounded bg-black/90 text-[10px] font-bold font-mono text-indigo-400 border border-indigo-500/30 backdrop-blur-sm">
                        {Math.round(similarity * 100)}% Sim
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-200 line-clamp-1 group-hover:text-indigo-400">
                        {simMovie.title}
                      </p>
                      <p className="text-[10px] text-gray-500 font-mono">{simMovie.releaseYear}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
