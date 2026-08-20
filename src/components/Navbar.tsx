import React, { useState } from 'react';
import { Film, Sparkles, Heart, Sliders, BarChart3, Search, User, ChevronDown, UserCheck, Plus, Check } from 'lucide-react';
import { UserProfile } from '../types.js';

interface NavbarProps {
  activeTab: 'home' | 'movies' | 'recommendations' | 'favorites' | 'lab' | 'evaluation';
  setActiveTab: (tab: 'home' | 'movies' | 'recommendations' | 'favorites' | 'lab' | 'evaluation') => void;
  currentUser: UserProfile;
  availableUsers: UserProfile[];
  onSelectUser: (user: UserProfile) => void;
  onOpenPreferences: () => void;
  onOpenNewUserModal: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  availableUsers,
  onSelectUser,
  onOpenPreferences,
  onOpenNewUserModal,
  searchQuery,
  setSearchQuery,
  onSearchSubmit
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const getPersonaLabel = (user: UserProfile) => {
    if (user.id === 'user_scifi_nolan') return 'Nolan & Sci-Fi';
    if (user.id === 'user_thriller_crime') return 'Crime & Thrillers';
    if (user.id === 'user_animation_whimsy') return 'Animation & Whimsy';
    if (user.id === 'user_horror_tension') return 'Horror & Suspense';
    if (user.id === 'user_cold_start' || user.isNewUser) return 'Cold Start (New User)';
    return 'Custom Profile';
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <button
            id="nav-logo-btn"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 group text-left cursor-pointer focus:outline-none"
          >
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-indigo-950/50 group-hover:bg-indigo-500 transition-colors">
              C
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tighter uppercase text-white font-sans">
                  CineMind <span className="text-indigo-400 font-extrabold">AI</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-indigo-600/30 text-indigo-300 rounded border border-indigo-500/40">
                  Hybrid
                </span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono hidden sm:block">TF-IDF &bull; Matrix Factorization</p>
            </div>
          </button>

          {/* Primary Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              id="nav-tab-home"
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'home'
                  ? 'bg-white/10 text-white border border-white/10 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Home
            </button>
            <button
              id="nav-tab-movies"
              onClick={() => setActiveTab('movies')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'movies'
                  ? 'bg-white/10 text-white border border-white/10 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Discover
            </button>
            <button
              id="nav-tab-recommendations"
              onClick={() => setActiveTab('recommendations')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-1.5 transition-all ${
                activeTab === 'recommendations'
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Recommendations
            </button>
            <button
              id="nav-tab-favorites"
              onClick={() => setActiveTab('favorites')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-1.5 transition-all ${
                activeTab === 'favorites'
                  ? 'bg-white/10 text-white border border-white/10 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              My List
              {(currentUser.favorites.length > 0 || Object.keys(currentUser.ratings).length > 0) && (
                <span className="w-4 h-4 rounded-full bg-indigo-500/30 text-indigo-300 text-[10px] font-mono flex items-center justify-center">
                  {currentUser.favorites.length + Object.keys(currentUser.ratings).length}
                </span>
              )}
            </button>
            <button
              id="nav-tab-lab"
              onClick={() => setActiveTab('lab')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-1.5 transition-all ${
                activeTab === 'lab'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-purple-400" />
              AI Logic Console
            </button>
            <button
              id="nav-tab-evaluation"
              onClick={() => setActiveTab('evaluation')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-1.5 transition-all ${
                activeTab === 'evaluation'
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
              Analytics & Benchmarks
            </button>
          </nav>
        </div>

        {/* Right Section: Quick Search & Active User Selector */}
        <div className="flex items-center gap-3">
          
          {/* Quick Search */}
          <form onSubmit={onSearchSubmit} className="relative hidden sm:block">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              id="nav-search-input"
              type="text"
              placeholder="Search movies, actors, directors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#1a1a1a] border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-xs w-48 lg:w-64 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:w-72 transition-all"
            />
          </form>

          {/* User Persona Switcher */}
          <div className="relative">
            <button
              id="nav-user-menu-btn"
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#111] hover:bg-[#1a1a1a] border border-white/10 text-xs text-white transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full border border-white/20 flex items-center justify-center text-white text-xs font-bold">
                {currentUser.username.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden md:block">
                <p className="font-semibold text-xs leading-none text-white">{currentUser.username}</p>
                <p className="text-[10px] text-indigo-400 leading-tight mt-0.5 font-mono">{getPersonaLabel(currentUser)}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {/* Dropdown Menu */}
            {showUserDropdown && (
              <div 
                id="nav-user-dropdown"
                className="absolute right-0 mt-2 w-72 bg-[#111] border border-white/10 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 backdrop-blur-xl"
              >
                <div className="px-4 py-2.5 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Test User Personas</p>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">Switch personas to test cold-start vs warm CF clusters</p>
                </div>

                <div className="py-1 max-h-60 overflow-y-auto">
                  {availableUsers.map((user) => {
                    const isSelected = user.id === currentUser.id;
                    return (
                      <button
                        key={user.id}
                        onClick={() => {
                          onSelectUser(user);
                          setShowUserDropdown(false);
                        }}
                        className={`w-full px-3.5 py-2 text-left flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer ${
                          isSelected ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center text-xs font-bold text-gray-200">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-white">{user.username}</p>
                            <p className="text-[10px] text-gray-400 font-mono">{getPersonaLabel(user)}</p>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-indigo-400" />}
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-white/10 pt-1 mt-1 px-2 space-y-1">
                  <button
                    id="dropdown-preferences-btn"
                    onClick={() => {
                      setShowUserDropdown(false);
                      onOpenPreferences();
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-lg flex items-center gap-2 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                    Customize Preferences & Genres
                  </button>
                  <button
                    id="dropdown-new-user-btn"
                    onClick={() => {
                      setShowUserDropdown(false);
                      onOpenNewUserModal();
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-lg flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-purple-400" />
                    Create New Cold-Start Profile
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-white/10 px-2 py-2 bg-[#0a0a0a] text-xs">
        <button
          onClick={() => setActiveTab('home')}
          className={`py-1 px-2 rounded-lg ${activeTab === 'home' ? 'text-white font-bold bg-white/10' : 'text-gray-400'}`}
        >
          Home
        </button>
        <button
          onClick={() => setActiveTab('movies')}
          className={`py-1 px-2 rounded-lg ${activeTab === 'movies' ? 'text-white font-bold bg-white/10' : 'text-gray-400'}`}
        >
          Discover
        </button>
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`py-1 px-2 rounded-lg flex items-center gap-1 ${activeTab === 'recommendations' ? 'text-indigo-300 font-bold bg-indigo-600/30' : 'text-gray-400'}`}
        >
          <Sparkles className="w-3 h-3 text-indigo-400" />
          For You
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={`py-1 px-2 rounded-lg flex items-center gap-1 ${activeTab === 'favorites' ? 'text-white font-bold bg-white/10' : 'text-gray-400'}`}
        >
          <Heart className="w-3 h-3 text-rose-400" />
          List
        </button>
        <button
          onClick={() => setActiveTab('lab')}
          className={`py-1 px-2 rounded-lg ${activeTab === 'lab' ? 'text-purple-300 font-bold bg-purple-500/20' : 'text-gray-400'}`}
        >
          Logic
        </button>
      </div>
    </header>
  );
};
