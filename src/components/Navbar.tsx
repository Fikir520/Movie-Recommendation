import React, { useState } from 'react';
import {
  Search,
  User,
  Sparkles,
  ChevronDown,
  Clapperboard,
  Cpu,
  X,
  Compass,
  Bookmark,
  Home,
  LogOut,
  Sliders,
  LogIn,
  UserPlus
} from 'lucide-react';
import { UserProfile } from '../types.js';
import { GenreTheme } from '../lib/genreThemes.js';

interface NavbarProps {
  currentTab: 'home' | 'discover' | 'recommendations' | 'mylist' | 'lab';
  onSelectTab: (tab: 'home' | 'discover' | 'recommendations' | 'mylist' | 'lab') => void;
  currentUser: UserProfile | null;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onOpenProfile: () => void;
  onLogOut: () => void;
  onOpenColdStart: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSearch?: () => void;
  activeTheme?: GenreTheme;
  selectedGenre?: string | null;
  onClearGenre?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  currentUser,
  onOpenAuth,
  onOpenProfile,
  onLogOut,
  onOpenColdStart,
  searchQuery,
  onSearchChange,
  activeTheme,
  selectedGenre,
  onClearGenre
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navItems: {
    id: 'home' | 'discover' | 'recommendations' | 'mylist';
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'discover', label: 'Discover', icon: <Compass className="w-4 h-4" /> },
    { id: 'recommendations', label: 'Top Picks', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'mylist', label: 'My List', icon: <Bookmark className="w-4 h-4" /> }
  ];

  const getInitials = (user: UserProfile) => {
    const raw = (user.name || user.username || 'User').trim();
    const parts = raw.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return raw.slice(0, 2).toUpperCase();
  };

  const isAuthenticated = !!currentUser && currentUser.id !== 'guest';

  return (
    <header
      id="main-navbar"
      className="sticky top-0 z-40 w-full bg-[#09090b]/85 backdrop-blur-xl border-b border-white/10 transition-all"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-18 flex items-center justify-between gap-4">
        {/* Brand & Main Nav Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          {/* Brand Logo */}
          <button
            id="brand-logo-btn"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-violet-600 p-0.5 shadow-lg group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#09090b] rounded-[10px] flex items-center justify-center">
                <Clapperboard className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="flex flex-col text-left">
              <span className="font-black text-xl tracking-tight text-white font-serif">
                CineMatch<span className="text-amber-400 font-sans text-xs font-bold ml-1 tracking-widest uppercase">PRO</span>
              </span>
            </div>
          </button>

          {/* Active Genre Atmosphere Badge if a genre is selected */}
          {selectedGenre && activeTheme && (
            <div
              className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black border transition-all"
              style={{
                backgroundColor: activeTheme.primaryColor + '20',
                borderColor: activeTheme.primaryColor + '50',
                color: activeTheme.primaryColor
              }}
            >
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: activeTheme.primaryColor }}
              />
              <span>{selectedGenre} Atmosphere</span>
              {onClearGenre && (
                <button
                  onClick={onClearGenre}
                  className="hover:opacity-80 p-0.5 rounded-full cursor-pointer ml-1"
                  title="Reset to default theme"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Nav items for desktop */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-black shadow-lg shadow-white/10'
                      : 'text-neutral-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Section: Search, AI Lab trigger, and User Profile / Auth Actions */}
        <div className="flex items-center gap-3">
          {/* Quick Search Input */}
          <div className="relative hidden sm:block w-40 md:w-48 lg:w-56">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 pointer-events-none" />
            <input
              id="navbar-search-input"
              type="text"
              placeholder="Search movies, cast..."
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (currentTab !== 'discover') {
                  onSelectTab('discover');
                }
              }}
              onFocus={() => {
                if (currentTab !== 'discover') {
                  onSelectTab('discover');
                }
              }}
              className="w-full bg-neutral-900/90 border border-white/10 rounded-full pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400/60 transition-all"
            />
          </div>

          {/* Mobile Search Button */}
          <button
            id="mobile-search-btn"
            onClick={() => {
              onSelectTab('discover');
            }}
            className="sm:hidden p-2.5 rounded-xl bg-neutral-900 text-neutral-300 hover:text-white border border-white/10 cursor-pointer"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Algorithm Lab Button */}
          <button
            id="nav-link-lab"
            onClick={() => onSelectTab('lab')}
            className={`hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              currentTab === 'lab'
                ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg'
                : 'bg-neutral-900/80 border-white/10 text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title="Open AI Algorithm Lab & Math Models"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>AI Lab</span>
          </button>

          {/* Authentication State: Logged In vs Logged Out */}
          {isAuthenticated && currentUser ? (
            <div className="relative">
              <button
                id="user-profile-menu-btn"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-xs font-bold text-neutral-200 transition-all cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-black font-black text-xs shadow-md">
                  {getInitials(currentUser)}
                </div>
                <span className="hidden sm:inline-block max-w-[100px] truncate text-white">
                  {currentUser.name || currentUser.username}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
              </button>

              {/* Dropdown Menu */}
              {profileDropdownOpen && (
                <div
                  id="user-profile-dropdown"
                  className="absolute right-0 mt-2 w-64 bg-neutral-900 border border-white/15 rounded-2xl shadow-2xl p-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl"
                  onClick={() => setProfileDropdownOpen(false)}
                >
                  <div className="px-3.5 py-3 border-b border-white/10 mb-1.5">
                    <div className="font-bold text-white text-sm font-serif truncate">
                      {currentUser.name || currentUser.username}
                    </div>
                    <div className="text-neutral-400 text-[11px] truncate mt-0.5">
                      {currentUser.email}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2.5">
                      {(currentUser.preferredGenres || []).slice(0, 3).map((g) => (
                        <span
                          key={g}
                          className="px-2 py-0.5 rounded-md bg-white/10 text-neutral-200 text-[10px] font-semibold"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <button
                      id="view-profile-btn"
                      onClick={() => onOpenProfile()}
                      className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-neutral-200 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                    >
                      <User className="w-4 h-4 text-amber-400" />
                      <span>Account Profile & Password</span>
                    </button>

                    <button
                      id="customize-taste-btn"
                      onClick={() => onOpenColdStart()}
                      className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-neutral-200 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                    >
                      <Sliders className="w-4 h-4 text-violet-400" />
                      <span>Taste Onboarding & Genres</span>
                    </button>

                    <button
                      id="nav-lab-btn"
                      onClick={() => onSelectTab('lab')}
                      className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-neutral-200 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                    >
                      <Cpu className="w-4 h-4 text-indigo-400" />
                      <span>Algorithm Evaluation Lab</span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-white/10 mt-1.5">
                    <button
                      id="logout-btn"
                      onClick={() => onLogOut()}
                      className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2.5 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 font-bold transition-all cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                id="nav-signin-btn"
                onClick={() => onOpenAuth('signin')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-neutral-200 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-400" />
                <span>Sign In</span>
              </button>

              <button
                id="nav-signup-btn"
                onClick={() => onOpenAuth('signup')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-black font-black text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Create Account</span>
                <span className="sm:hidden">Join</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Nav Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-white/10 px-2 py-2 bg-neutral-950 text-xs">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold ${
                isActive ? 'text-white bg-white/10' : 'text-neutral-400'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => onSelectTab('lab')}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold ${
            currentTab === 'lab' ? 'text-indigo-300 bg-indigo-900/30' : 'text-neutral-400'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Lab</span>
        </button>
      </div>
    </header>
  );
};
