import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Lock,
  Sparkles,
  Heart,
  Star,
  Film,
  LogOut,
  Check,
  CheckCircle2,
  AlertCircle,
  Sliders,
  Calendar
} from 'lucide-react';
import { UserProfile } from '../types.js';
import { updateProfile } from '../lib/api.js';
import { ALL_GENRES } from '../data/movies.js';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onProfileUpdated: (updatedUser: UserProfile) => void;
  onLogOut: () => void;
  onOpenGenreCustomizer: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onProfileUpdated,
  onLogOut,
  onOpenGenreCustomizer
}) => {
  if (!isOpen || !currentUser) return null;

  const [name, setName] = useState(currentUser.name || currentUser.username || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Compute initials
  const getInitials = (user: UserProfile) => {
    const raw = (user.name || user.username || 'User').trim();
    const parts = raw.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return raw.slice(0, 2).toUpperCase();
  };

  const ratingsCount = Object.keys(currentUser.ratings || {}).length;
  const favoritesCount = (currentUser.favorites || []).length;
  const likesCount = (currentUser.likes || []).length;
  const watchCount = (currentUser.watchHistory || []).length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Full Name cannot be empty.');
      return;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        setErrorMsg('New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg('New passwords do not match.');
        return;
      }
    }

    setIsSaving(true);
    try {
      const updated = await updateProfile({
        userId: currentUser.id,
        name: name.trim(),
        newPassword: newPassword || undefined
      });
      onProfileUpdated(updated);
      setSuccessMsg('Profile updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      id="user-profile-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="user-profile-modal-card"
        className="relative w-full max-w-lg bg-neutral-900 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* User Identity Header */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-violet-600 p-0.5 shadow-xl shrink-0">
            <div className="w-full h-full bg-[#09090b] rounded-[14px] flex items-center justify-center text-xl font-black text-white font-mono">
              {getInitials(currentUser)}
            </div>
          </div>
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              CineMatch Member
            </div>
            <h2 className="text-2xl font-black text-white font-serif truncate">
              {currentUser.name || currentUser.username}
            </h2>
            <div className="text-xs text-neutral-400 flex items-center gap-1.5 mt-0.5 truncate">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{currentUser.email}</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-3.5 rounded-2xl bg-neutral-950/80 border border-white/5 text-center">
            <div className="text-2xl font-black text-amber-400">{ratingsCount}</div>
            <div className="text-[11px] font-semibold text-neutral-400 flex items-center justify-center gap-1 mt-0.5">
              <Star className="w-3 h-3 text-amber-400" />
              <span>Rated</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-neutral-950/80 border border-white/5 text-center">
            <div className="text-2xl font-black text-rose-400">{favoritesCount}</div>
            <div className="text-[11px] font-semibold text-neutral-400 flex items-center justify-center gap-1 mt-0.5">
              <Heart className="w-3 h-3 text-rose-400" />
              <span>Favorites</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-neutral-950/80 border border-white/5 text-center">
            <div className="text-2xl font-black text-indigo-400">{watchCount}</div>
            <div className="text-[11px] font-semibold text-neutral-400 flex items-center justify-center gap-1 mt-0.5">
              <Film className="w-3 h-3 text-indigo-400" />
              <span>Watched</span>
            </div>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-start gap-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Preferred Genres Section */}
        <div className="mb-6 p-4 rounded-2xl bg-neutral-950/60 border border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Your Genre Taste Profile
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGenreCustomizer();
              }}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Sliders className="w-3 h-3" />
              <span>Customize</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(currentUser.preferredGenres || []).length > 0 ? (
              currentUser.preferredGenres.map((g) => (
                <span
                  key={g}
                  className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-xs font-semibold"
                >
                  {g}
                </span>
              ))
            ) : (
              <span className="text-xs text-neutral-500 italic">
                No genre preferences set yet. Click Customize to personalize!
              </span>
            )}
          </div>
        </div>

        {/* Update Account Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
              Display Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-neutral-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                New Password (Optional)
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="password"
                  placeholder="Leave blank to keep"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-neutral-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="password"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-neutral-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                onLogOut();
                onClose();
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-black text-xs font-bold transition-all cursor-pointer shadow-lg disabled:opacity-50"
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
