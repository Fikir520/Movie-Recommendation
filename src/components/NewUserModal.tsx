import React, { useState } from 'react';
import { X, UserPlus, Sparkles, Check } from 'lucide-react';
import { Movie } from '../types.js';

interface NewUserModalProps {
  allMovies: Movie[];
  onCreateUser: (username: string, preferredGenres: string[], favoriteMovieIds: string[]) => void;
  onClose: () => void;
}

const ALL_GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
  'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance',
  'Science Fiction', 'Thriller'
];

export const NewUserModal: React.FC<NewUserModalProps> = ({
  allMovies,
  onCreateUser,
  onClose
}) => {
  const [username, setUsername] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Science Fiction', 'Adventure']);
  const [selectedMovieIds, setSelectedMovieIds] = useState<string[]>([]);

  const toggleGenre = (g: string) => {
    if (selectedGenres.includes(g)) {
      setSelectedGenres(selectedGenres.filter(x => x !== g));
    } else {
      setSelectedGenres([...selectedGenres, g]);
    }
  };

  const toggleMovie = (id: string) => {
    if (selectedMovieIds.includes(id)) {
      setSelectedMovieIds(selectedMovieIds.filter(x => x !== id));
    } else {
      setSelectedMovieIds([...selectedMovieIds, id]);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    onCreateUser(username.trim(), selectedGenres, selectedMovieIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        id="new-user-modal"
        className="relative w-full max-w-2xl max-h-[90vh] bg-[#111] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0a0a0a]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
              <UserPlus className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Create New Test Persona / Cold-Start User</h2>
              <p className="text-xs text-gray-400">Experience how CineMatch transitions from cold start to warm hybrid recommendations.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleCreate} className="p-6 overflow-y-auto space-y-5">
          
          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">Username / Persona Label</label>
            <input
              id="new-username-input"
              type="text"
              required
              placeholder="e.g. Jordan (Indie Buff) or Liam (Cold Start Test)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Genres */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">Preferred Genres</label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_GENRES.map(genre => {
                const isSelected = selectedGenres.includes(genre);
                return (
                  <button
                    type="button"
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-950/50'
                        : 'bg-[#0a0a0a] text-gray-400 border border-white/5 hover:text-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Onboarding Selection */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                Optional Starter Favorites (Cold Start Seed)
              </label>
              <span className="text-[11px] text-gray-400 font-mono">{selectedMovieIds.length} chosen</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
              {allMovies.slice(0, 16).map(movie => {
                const isSelected = selectedMovieIds.includes(movie.id);
                return (
                  <div
                    key={movie.id}
                    onClick={() => toggleMovie(movie.id)}
                    className={`p-1.5 rounded-lg border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-[#0a0a0a] border-white/5 text-gray-400 hover:border-white/20'
                    }`}
                  >
                    <p className="text-[11px] font-semibold truncate">{movie.title}</p>
                    <p className="text-[9px] text-gray-500">{movie.genres[0]}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-white/10 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!username.trim()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-950/60 transition-all disabled:opacity-50 cursor-pointer"
            >
              Create Profile & Activate
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
