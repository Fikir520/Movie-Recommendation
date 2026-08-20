import React, { useState } from 'react';
import { Sparkles, Play, Heart, Star, Info, ShieldCheck, Film, ThumbsUp } from 'lucide-react';
import { Movie, RecommendationScore } from '../types.js';

interface HeroSectionProps {
  featuredMovie: Movie;
  topRecommendation?: RecommendationScore;
  onOpenDetails: (movie: Movie) => void;
  onOpenWhyThisMovie: (movie: Movie) => void;
  onNavigateRecommendations: () => void;
  isFavorited: boolean;
  onToggleFavorite: (movieId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredMovie,
  topRecommendation,
  onOpenDetails,
  onOpenWhyThisMovie,
  onNavigateRecommendations,
  isFavorited,
  onToggleFavorite
}) => {
  const [bgLoaded, setBgLoaded] = useState(false);

  const displayMovie = topRecommendation ? topRecommendation.movie : featuredMovie;
  const matchPct = topRecommendation ? topRecommendation.matchPercentage : 98;

  return (
    <section className="relative w-full min-h-[480px] lg:min-h-[540px] flex items-center overflow-hidden border-b border-white/10 bg-[#050505]">
      
      {/* Background Backdrop with Dynamic Vignette */}
      <div className="absolute inset-0 z-0">
        <img
          src={displayMovie.backdropUrl || displayMovie.posterUrl}
          alt={displayMovie.title}
          onLoad={() => setBgLoaded(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-1000 ${
            bgLoaded ? 'opacity-30 scale-100' : 'opacity-10 scale-105'
          }`}
          referrerPolicy="no-referrer"
        />
        {/* Layered Gradient overlays for deep cinematic contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-[#050505]/80" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 w-full flex flex-col md:flex-row items-center justify-between gap-8">
        
        <div className="max-w-2xl space-y-4">
          
          {/* Engine Header Tag */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              {topRecommendation ? 'Top Recommended For You' : 'Featured Cinematic Spotlight'}
            </span>

            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold font-mono bg-indigo-600 text-white shadow-sm">
              {matchPct}% Match
            </span>

            <span className="text-xs text-gray-300 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
              {displayMovie.rating.toFixed(1)} / 5.0
            </span>

            <span className="text-xs text-gray-600">•</span>
            <span className="text-xs text-gray-400 font-mono">{displayMovie.releaseYear}</span>
            <span className="text-xs text-gray-600">•</span>
            <span className="text-xs text-gray-400 font-mono">{displayMovie.duration} mins</span>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-none drop-shadow-md">
            {displayMovie.title}
          </h1>

          {/* Genres Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            {displayMovie.genres.map((g) => (
              <span
                key={g}
                className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#1a1a1a] text-gray-300 border border-white/10"
              >
                {g}
              </span>
            ))}
            <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#111] text-gray-400 border border-white/5">
              Directed by {displayMovie.director}
            </span>
          </div>

          {/* Description */}
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed line-clamp-3 md:line-clamp-4 max-w-xl">
            {displayMovie.description}
          </p>

          {/* Recommendation Reason Callout */}
          {topRecommendation && (
            <div className="p-3.5 rounded-xl bg-[#111]/90 border border-indigo-500/30 backdrop-blur-md flex items-start gap-2.5 max-w-xl shadow-lg">
              <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0 animate-pulse" />
              <div>
                <p className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Algorithmic Recommendation Reason</p>
                <p className="text-xs text-gray-300 mt-0.5 leading-relaxed">
                  {topRecommendation.explanation || `TF-IDF content alignment (${(topRecommendation.contentScore * 100).toFixed(0)}%) and Matrix Factorization rating prediction (${topRecommendation.predictedRating?.toFixed(1)}★).`}
                </p>
              </div>
            </div>
          )}

          {/* Call to Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              id="hero-why-btn"
              onClick={() => onOpenWhyThisMovie(displayMovie)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-white" />
              Why this movie?
            </button>

            <button
              id="hero-details-btn"
              onClick={() => onOpenDetails(displayMovie)}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs flex items-center gap-2 backdrop-blur-md transition-colors cursor-pointer"
            >
              <Info className="w-4 h-4 text-gray-300" />
              Movie Details
            </button>

            <button
              id="hero-fav-btn"
              onClick={() => onToggleFavorite(displayMovie.id)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isFavorited
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                  : 'bg-[#1a1a1a] border-white/10 text-gray-300 hover:text-white hover:bg-white/10'
              }`}
              title={isFavorited ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>

            <button
              id="hero-all-recs-btn"
              onClick={onNavigateRecommendations}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-4 ml-2 transition-colors cursor-pointer font-medium"
            >
              View all recommendations &rarr;
            </button>
          </div>

        </div>

        {/* Featured Movie Mini Visual Card */}
        <div 
          onClick={() => onOpenDetails(displayMovie)}
          className="hidden md:block w-56 lg:w-64 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl shadow-black/90 border border-white/10 hover:border-white/20 hover:scale-102 transition-all cursor-pointer group flex-shrink-0 bg-[#111]"
        >
          <div className="relative w-full h-full">
            <img
              src={displayMovie.posterUrl}
              alt={displayMovie.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-85 group-hover:opacity-40 transition-opacity" />
            <div className="absolute bottom-3 left-3 right-3">
              <p className="text-xs font-bold text-white line-clamp-1">{displayMovie.title}</p>
              <p className="text-[11px] text-indigo-400 font-mono font-medium">{matchPct}% Personalized Affinity</p>
            </div>
          </div>
        </div>

      </div>

    </section>
  );
};
