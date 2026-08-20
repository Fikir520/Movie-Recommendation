import React, { useState } from 'react';
import { X, Check, Film, Sparkles, Heart, Star, Plus } from 'lucide-react';
import { Movie, UserProfile } from '../types.js';

interface UserPreferencesModalProps {
  currentUser: UserProfile;
  allMovies: Movie[];
  onSavePreferences: (genres: string[], favoriteMovieIds: string[]) => void;
  onClose: () => void;
}

const ALL_GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
  'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance',
  'Science Fiction', 'Thriller'
];

export const UserPreferencesModal: React.FC<UserPreferencesModalProps> = ({
  currentUser,
  allMovies,
  onSavePreferences,
  onClose
}) => {
  const [selectedGenres, setSelectedGenres] = useState<string[]>([...currentUser.preferredGenres]);
  const [selectedMovieIds, setSelectedMovieIds] = useState<string[]>([...currentUser.selectedFavoriteMovieIds]);

  const toggleGenre = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter(g => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const toggleMovie = (movieId: string) => {
    if (selectedMovieIds.includes(movieId)) {
      setSelectedMovieIds(selectedMovieIds.filter(id => id !== movieId));
    } else {
      setSelectedMovieIds([...selectedMovieIds, movieId]);
    }
  };

  const handleSave = () => {
    onSavePreferences(selectedGenres, selectedMovieIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        id="user-preferences-modal"
        className="relative w-full max-w-3xl max-h-[90vh] bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0a0a0a]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Customize Taste Profile & Onboarding Favorites
              </h2>
              <p className="text-xs text-gray-400">
                Calibrates TF-IDF content weights and overcomes the cold-start problem.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Step 1: Favorite Genres */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center">1</span>
                Select Your Preferred Genres ({selectedGenres.length} selected)
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                These genres build your baseline TF-IDF preference vector.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {ALL_GENRES.map((genre) => {
                const isSelected = selectedGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    id={`pref-genre-${genre}`}
                    onClick={() => toggleGenre(genre)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50 font-bold'
                        : 'bg-[#0a0a0a] text-gray-300 hover:text-white border border-white/5'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Starter Favorite Movies for Cold Start */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center">2</span>
                Choose Movies You Love for Immediate Cold-Start Calibration ({selectedMovieIds.length} chosen)
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Select 2 or more titles to immediately unlock personalized cosine similarity clustering.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 max-h-72 overflow-y-auto p-1">
              {allMovies.map((movie) => {
                const isSelected = selectedMovieIds.includes(movie.id);
                return (
                  <div
                    key={movie.id}
                    onClick={() => toggleMovie(movie.id)}
                    className={`group relative rounded-xl overflow-hidden border p-1.5 transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 ring-2 ring-indigo-500/50'
                        : 'bg-[#0a0a0a] border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="aspect-[2/3] w-full rounded-lg overflow-hidden relative mb-1.5">
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-indigo-600/30 flex items-center justify-center backdrop-blur-[1px]">
                          <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        </div>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-gray-200 line-clamp-1 leading-tight">
                      {movie.title}
                    </p>
                    <p className="text-[10px] text-gray-500">{movie.genres[0]}</p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between bg-[#0a0a0a]">
          <span className="text-xs text-gray-400">
            {selectedGenres.length === 0 ? 'Select at least 1 genre' : 'Ready to calibrate!'}
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="save-preferences-btn"
              onClick={handleSave}
              disabled={selectedGenres.length === 0}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-950/60 transition-all disabled:opacity-50 cursor-pointer"
            >
              Save & Recalculate Recommendations
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
