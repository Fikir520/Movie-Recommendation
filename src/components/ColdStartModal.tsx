import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Check,
  Star,
  ArrowRight,
  ArrowLeft,
  Film
} from 'lucide-react';
import { Movie, UserProfile } from '../types.js';
import { ALL_GENRES } from '../data/movies.js';
import { createUserProfile } from '../lib/api.js';

interface ColdStartModalProps {
  isOpen: boolean;
  onClose: () => void;
  allMovies: Movie[];
  onComplete: (newProfile: UserProfile) => void;
}

export const ColdStartModal: React.FC<ColdStartModalProps> = ({
  isOpen,
  onClose,
  allMovies,
  onComplete
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedMovieIds, setSelectedMovieIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleGenre = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const toggleMovie = (movieId: string) => {
    if (selectedMovieIds.includes(movieId)) {
      setSelectedMovieIds(selectedMovieIds.filter((id) => id !== movieId));
    } else {
      setSelectedMovieIds([...selectedMovieIds, movieId]);
    }
  };

  // Filter movies that match selected genres for Step 2
  const candidateMovies = (allMovies || [])
    .filter((m) => selectedGenres.some((g) => (m.genres || []).includes(g)))
    .slice(0, 18);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const newProfile = await createUserProfile({
        username: username.trim() || `MovieFan_${Math.floor(1000 + Math.random() * 9000)}`,
        preferredGenres: selectedGenres,
        selectedFavoriteMovieIds: selectedMovieIds
      });
      onComplete(newProfile);
      onClose();
    } catch (err) {
      console.error('Failed to create profile:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="cold-start-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="cold-start-modal-content"
        className="relative w-full max-w-2xl bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl p-6 sm:p-8 text-white my-8 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 mb-6">
          <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-violet-500' : 'bg-neutral-800'}`} />
          <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-violet-500' : 'bg-neutral-800'}`} />
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" />
                Step 1 of 2 — Personalized Onboarding
              </div>
              <h3 className="text-2xl font-black text-white">
                What do you love to watch?
              </h3>
              <p className="text-sm text-neutral-400 mt-1">
                Select 3 or more genres to kickstart your personalized AI recommendation engine.
              </p>
            </div>

            {/* Optional Username Input */}
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                Profile Name
              </label>
              <input
                type="text"
                placeholder="e.g. Jordan Cinephile"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            {/* Genre Selection Grid */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Select at least 3 genres:</span>
                <span className={selectedGenres.length >= 3 ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                  {selectedGenres.length} selected {selectedGenres.length < 3 && `(pick ${3 - selectedGenres.length} more)`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                {ALL_GENRES.map((genre) => {
                  const isSelected = selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      onClick={() => toggleGenre(genre)}
                      className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                        isSelected
                          ? 'bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-950'
                          : 'bg-neutral-950 border-white/5 text-neutral-300 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <span>{genre}</span>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next Step Button */}
            <div className="flex justify-end pt-4 border-t border-white/10">
              <button
                onClick={() => setStep(2)}
                disabled={selectedGenres.length < 3}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-violet-950 transition-all"
              >
                <span>Continue to Favorite Movies</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" />
                Step 2 of 2 — Seed Movies
              </div>
              <h3 className="text-2xl font-black text-white">
                Pick 2 or more movies you enjoy
              </h3>
              <p className="text-sm text-neutral-400 mt-1">
                We will compute TF-IDF cosine similarity against these titles to establish your initial taste vector.
              </p>
            </div>

            {/* Movie Poster Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-72 overflow-y-auto pr-1">
              {(candidateMovies.length > 0 ? candidateMovies : allMovies.slice(0, 12)).map((movie) => {
                const isSelected = selectedMovieIds.includes(movie.id);
                return (
                  <div
                    key={movie.id}
                    onClick={() => toggleMovie(movie.id)}
                    className={`cursor-pointer rounded-xl overflow-hidden border transition-all relative ${
                      isSelected
                        ? 'border-violet-500 ring-2 ring-violet-500 scale-95'
                        : 'border-white/10 opacity-70 hover:opacity-100 hover:border-white/30'
                    }`}
                  >
                    <div className="aspect-[2/3] bg-neutral-950 relative">
                      {movie.posterUrl ? (
                        <img
                          src={movie.posterUrl}
                          alt={movie.title}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="p-2 text-xs font-bold">{movie.title}</div>
                      )}
                      {isSelected && (
                        <div className="absolute inset-0 bg-violet-600/40 flex items-center justify-center">
                          <div className="p-1 rounded-full bg-white text-violet-900">
                            <Check className="w-4 h-4" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="p-1.5 bg-neutral-950 text-[11px] font-semibold truncate text-white">
                      {movie.title}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-neutral-400 hover:text-white text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || selectedMovieIds.length < 1}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-xl transition-all"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Constructing Taste Vector...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Launch My Recommendations</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
