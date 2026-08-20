import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Check,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { Movie, UserProfile } from '../types.js';
import { ALL_GENRES } from '../data/movies.js';
import { updateProfile, createUserProfile } from '../lib/api.js';

interface ColdStartModalProps {
  isOpen: boolean;
  onClose: () => void;
  allMovies: Movie[];
  currentUser?: UserProfile | null;
  onComplete: (newProfile: UserProfile) => void;
}

export const ColdStartModal: React.FC<ColdStartModalProps> = ({
  isOpen,
  onClose,
  allMovies,
  currentUser,
  onComplete
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedMovieIds, setSelectedMovieIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      if (currentUser) {
        setUsername(currentUser.name || currentUser.username || '');
        setSelectedGenres(currentUser.preferredGenres || []);
        setSelectedMovieIds(currentUser.selectedFavoriteMovieIds || currentUser.favorites || []);
      } else {
        setUsername('');
        setSelectedGenres([]);
        setSelectedMovieIds([]);
      }
    }
  }, [isOpen, currentUser]);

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
      if (currentUser && currentUser.id !== 'guest') {
        const updated = await updateProfile({
          userId: currentUser.id,
          name: username.trim() || currentUser.name || currentUser.username,
          preferredGenres: selectedGenres,
          selectedFavoriteMovieIds: selectedMovieIds
        });
        onComplete(updated);
      } else {
        const newProfile = await createUserProfile({
          username: username.trim() || `MovieFan_${Math.floor(1000 + Math.random() * 9000)}`,
          preferredGenres: selectedGenres,
          selectedFavoriteMovieIds: selectedMovieIds
        });
        onComplete(newProfile);
      }
      onClose();
    } catch (err) {
      console.error('Failed to configure taste profile:', err);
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
          className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 mb-6">
          <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-amber-500' : 'bg-neutral-800'}`} />
          <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-amber-500' : 'bg-neutral-800'}`} />
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" />
                Step 1 of 2 — Genre Preferences
              </div>
              <h3 className="text-2xl font-black text-white font-serif">
                What do you love to watch?
              </h3>
              <p className="text-sm text-neutral-400 mt-1">
                Select 3 or more genres to calibrate your recommendation weights and discover tailored cinema.
              </p>
            </div>

            {/* Optional Profile Name Input */}
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                Profile Display Name
              </label>
              <input
                type="text"
                placeholder="e.g. Jordan Cinephile"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Genre Selection Grid */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Select at least 3 genres:</span>
                <span className={selectedGenres.length >= 3 ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                  {selectedGenres.length} selected {selectedGenres.length < 3 && `(pick ${3 - selectedGenres.length} more)`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                {ALL_GENRES.map((genre) => {
                  const isSelected = selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleGenre(genre)}
                      className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500 border-amber-400 text-black shadow-md font-bold'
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
                type="button"
                onClick={() => setStep(2)}
                disabled={selectedGenres.length < 3}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold text-sm shadow-lg shadow-amber-400/20 transition-all cursor-pointer"
              >
                <span>Continue to Seed Movies</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" />
                Step 2 of 2 — Seed Movie Titles
              </div>
              <h3 className="text-2xl font-black text-white font-serif">
                Pick 2 or more movies you enjoy
              </h3>
              <p className="text-sm text-neutral-400 mt-1">
                We'll use TF-IDF content similarity and collaborative clustering on these picks to build your initial taste vector.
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
                        ? 'border-amber-400 ring-2 ring-amber-400 scale-95'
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
                        <div className="absolute inset-0 bg-amber-500/40 flex items-center justify-center">
                          <div className="p-1 rounded-full bg-black text-amber-400">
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
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-neutral-400 hover:text-white text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || selectedMovieIds.length < 1}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-violet-600 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed text-black font-black text-sm shadow-xl transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Calibrating Taste Vector...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black" />
                    <span>Update My Recommendations</span>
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
