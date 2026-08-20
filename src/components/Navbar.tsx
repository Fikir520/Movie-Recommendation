import React, { useState } from 'react';
import {
  Film,
  Search,
  User,
  Sparkles,
  ChevronDown,
  PlusCircle,
  Clapperboard,
  Cpu,
  X,
  Compass,
  Bookmark,
  Home
} from 'lucide-react';
import { UserProfile } from '../types.js';
import { GenreTheme } from '../lib/genreThemes.js';

interface NavbarProps {
  currentTab: 'home' | 'discover' | 'recommendations' | 'mylist' | 'lab';
  onSelectTab: (tab: 'home' | 'discover' | 'recommendations' | 'mylist' | 'lab') => void;
  currentUser: UserProfile;
  availableUsers: UserProfile[];
  onSwitchUser: (userId: string) => void;
  onOpenColdStart: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSearch: () => void;
  activeTheme?: GenreTheme;
  selectedGenre?: string | null;
  onClearGenre?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  currentUser,
  availableUsers,
  onSwitchUser,
  onOpenColdStart,
  searchQuery,
  onSearchChange,
  onOpenSearch,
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

  return (
    <header
      id="main-navbar"
      className="sticky top-0 z-40 w-full bg-[#09090b]/85 backdrop-blur-xl border-b border-white/10 transition-all"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-12 h-18 flex items-center justify-between gap-4">
        {/* Brand & Main Nav Links */}
        <div className="flex items-center gap-8">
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
                CineMatch<span className="text-amber-400 font-sans text-sm font-bold ml-0.5">PRO</span>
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
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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

        {/* Right Section: Search, AI Lab trigger, and User Profile Selector */}
        <div className="flex items-center gap-3">
          {/* Quick Search Input */}
          <div className="relative hidden sm:block w-44 lg:w-60">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
            <input
              id="navbar-search-input"
              type="text"
              placeholder="Quick search..."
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
              className="w-full bg-neutral-900/90 border border-white/10 rounded-full pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/30 transition-all"
            />
          </div>

          {/* Mobile Search Button */}
          <button
            id="mobile-search-btn"
            onClick={() => {
              onSelectTab('discover');
            }}
            className="sm:hidden p-2.5 rounded-xl bg-neutral-900 text-neutral-300 hover:text-white border border-white/10"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Algorithm Lab Button (Tucked as a discrete tool for technical inspection) */}
          <button
            id="nav-link-lab"
            onClick={() => onSelectTab('lab')}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              currentTab === 'lab'
                ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg'
                : 'bg-neutral-900/80 border-white/10 text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title="Open AI Algorithm Lab & Math Models"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>AI Lab</span>
          </button>

          {/* User Profile Switcher */}
          <div className="relative">
            <button
              id="user-profile-menu-btn"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-xs font-bold text-neutral-200 transition-all cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white font-black text-xs shadow-md">
                {currentUser?.username ? currentUser.username[0].toUpperCase() : 'U'}
              </div>
              <span className="hidden sm:inline-block max-w-[110px] truncate">
                {currentUser?.username || 'Demo User'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
            </button>

            {/* Dropdown Menu */}
            {profileDropdownOpen && (
              <div
                id="user-profile-dropdown"
                className="absolute right-0 mt-2 w-68 bg-neutral-900 border border-white/15 rounded-2xl shadow-2xl p-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl"
                onClick={() => setProfileDropdownOpen(false)}
              >
                <div className="px-3.5 py-2.5 border-b border-white/10 mb-1">
                  <div className="font-bold text-white text-sm font-serif">
                    {currentUser?.username}
                  </div>
                  <div className="text-neutral-400 text-[11px] truncate">
                    {currentUser?.email || currentUser?.username}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(currentUser?.preferredGenres || []).slice(0, 3).map((g) => (
                      <span
                        key={g}
                        className="px-2 py-0.5 rounded-md bg-white/10 text-neutral-200 text-[10px] font-bold"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="py-1">
                  <div className="px-3 py-1 text-[10px] uppercase font-black text-neutral-500 tracking-wider">
                    Switch Taste Profile
                  </div>
                  {(availableUsers || []).map((user) => (
                    <button
                      key={user.id}
                      onClick={() => onSwitchUser(user.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                        currentUser?.id === user.id
                          ? 'bg-white/10 text-white font-bold'
                          : 'hover:bg-white/5 text-neutral-300'
                      }`}
                    >
                      <div className="truncate">
                        <span className="block text-white truncate text-xs">{user.username}</span>
                        <span className="text-[10px] text-neutral-400">
                          {(user.preferredGenres || []).slice(0, 2).join(', ')}
                        </span>
                      </div>
                      {currentUser?.id === user.id && (
                        <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/10 mt-1 space-y-1">
                  <button
                    onClick={() => onOpenColdStart()}
                    className="w-full px-3 py-2 rounded-xl bg-white text-black font-bold flex items-center justify-center gap-2 transition-all hover:bg-neutral-200 cursor-pointer text-xs"
                  >
                    <PlusCircle className="w-4 h-4" />
                    New Taste Profile
                  </button>

                  <button
                    onClick={() => onSelectTab('lab')}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 text-neutral-300 hover:text-white font-bold flex items-center justify-center gap-2 transition-all border border-white/5 text-xs"
                  >
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    Open AI Algorithm Lab
                  </button>
                </div>
              </div>
            )}
          </div>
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
