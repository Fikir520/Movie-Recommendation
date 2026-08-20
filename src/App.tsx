import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar.js';
import { HeroSection } from './components/HeroSection.js';
import { MovieCard } from './components/MovieCard.js';
import { MovieDetailModal } from './components/MovieDetailModal.js';
import { WhyThisMovieModal } from './components/WhyThisMovieModal.js';
import { RecommendationView } from './components/RecommendationView.js';
import { UserPreferencesModal } from './components/UserPreferencesModal.js';
import { NewUserModal } from './components/NewUserModal.js';
import { AlgorithmLab } from './components/AlgorithmLab.js';
import { EvaluationDashboard } from './components/EvaluationDashboard.js';
import { WatchlistFavoritesView } from './components/WatchlistFavoritesView.js';
import { SearchFilterView } from './components/SearchFilterView.js';
import {
  fetchMovies,
  fetchUserProfiles,
  fetchUserProfile,
  fetchRecommendations,
  submitRating,
  toggleFavorite,
  toggleLike,
  updateUserPreferences,
  createUserProfile
} from './lib/api.js';
import { Movie, UserProfile, RecommendationScore } from './types.js';
import { Sparkles, TrendingUp, Award, Film, Sliders, ChevronRight, CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'movies' | 'recommendations' | 'favorites' | 'lab' | 'evaluation'>('home');
  const [searchQuery, setSearchQuery] = useState('');

  // Data State
  const [movies, setMovies] = useState<Movie[]>([]);
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationScore[]>([]);
  const [isColdStart, setIsColdStart] = useState<boolean>(false);
  const [effectiveWeights, setEffectiveWeights] = useState<{ contentWeight: number; collaborativeWeight: number }>({
    contentWeight: 0.6,
    collaborativeWeight: 0.4
  });

  // Filters State
  const [filterWatched, setFilterWatched] = useState<boolean>(true);
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [customWeights, setCustomWeights] = useState<{ contentW?: number; collabW?: number }>({});

  // Modals State
  const [selectedMovieForDetails, setSelectedMovieForDetails] = useState<Movie | null>(null);
  const [selectedMovieForWhy, setSelectedMovieForWhy] = useState<Movie | null>(null);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [showNewUserModal, setShowNewUserModal] = useState(false);

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // Initial Data Fetch
  useEffect(() => {
    Promise.all([fetchMovies(), fetchUserProfiles()]).then(([moviesData, usersData]) => {
      setMovies(moviesData);
      setAvailableUsers(usersData);
      if (usersData.length > 0) {
        // Load default user (Alex Nolan / Sci-Fi)
        fetchUserProfile(usersData[0].id).then(setCurrentUser).catch(console.error);
      }
    }).catch(console.error);
  }, []);

  // Reload Recommendations when user or weights or filters change
  const reloadRecommendations = async (user: UserProfile, weights = customWeights, genre = selectedGenre, hideWatched = filterWatched) => {
    try {
      const recsRes = await fetchRecommendations(user.id, {
        contentWeight: weights.contentW,
        collaborativeWeight: weights.collabW,
        limit: 16,
        filterWatched: hideWatched,
        genre: genre !== 'All' ? genre : undefined
      });
      setRecommendations(recsRes.recommendations);
      setIsColdStart(recsRes.isColdStart);
      setEffectiveWeights(recsRes.effectiveWeights);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      reloadRecommendations(currentUser, customWeights, selectedGenre, filterWatched);
    }
  }, [currentUser?.id, customWeights, selectedGenre, filterWatched]);

  // Handle User Switching
  const handleSelectUser = async (user: UserProfile) => {
    try {
      const fullUser = await fetchUserProfile(user.id);
      setCurrentUser(fullUser);
      showToast(`Switched active persona to ${fullUser.username}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Rating Submission
  const handleRateMovie = async (movieId: string, rating: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentUser) return;

    try {
      const res = await submitRating(currentUser.id, movieId, rating);
      const updatedUser: UserProfile = {
        ...currentUser,
        ratings: res.ratings,
        watchHistory: currentUser.watchHistory.includes(movieId) ? currentUser.watchHistory : [...currentUser.watchHistory, movieId],
        isNewUser: false
      };
      setCurrentUser(updatedUser);
      showToast(`Rated ${rating}★ — fine-tuned Matrix Factorization vector!`);
      reloadRecommendations(updatedUser);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Favorite Toggle
  const handleToggleFavorite = async (movieId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentUser) return;

    try {
      const res = await toggleFavorite(currentUser.id, movieId);
      const updatedUser: UserProfile = {
        ...currentUser,
        favorites: res.favorites
      };
      setCurrentUser(updatedUser);
      showToast(res.isFavorited ? 'Added to Watchlist' : 'Removed from Watchlist');
      reloadRecommendations(updatedUser);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Like Toggle
  const handleToggleLike = async (movieId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentUser) return;

    try {
      const res = await toggleLike(currentUser.id, movieId);
      const updatedUser: UserProfile = {
        ...currentUser,
        likes: res.likes
      };
      setCurrentUser(updatedUser);
      showToast(res.isLiked ? 'Marked as Liked' : 'Removed Like');
      reloadRecommendations(updatedUser);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Preferences Save
  const handleSavePreferences = async (genres: string[], favoriteMovieIds: string[]) => {
    if (!currentUser) return;
    try {
      const updated = await updateUserPreferences({
        userId: currentUser.id,
        preferredGenres: genres,
        selectedFavoriteMovieIds: favoriteMovieIds
      });
      setCurrentUser(updated);
      showToast('Taste preferences updated & re-indexed!');
      reloadRecommendations(updated);
    } catch (err) {
      console.error(err);
    }
  };

  // Handle New User Creation
  const handleCreateUser = async (username: string, preferredGenres: string[], selectedFavoriteMovieIds: string[]) => {
    try {
      const newUser = await createUserProfile({
        username,
        preferredGenres,
        selectedFavoriteMovieIds
      });
      setAvailableUsers((prev) => [...prev, newUser]);
      setCurrentUser(newUser);
      showToast(`Welcome ${newUser.username}! Cold-start engine active.`);
      setActiveTab('recommendations');
      reloadRecommendations(newUser);
    } catch (err) {
      console.error(err);
    }
  };

  // Search Navigation Submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setActiveTab('movies');
    }
  };

  // Unique genres for filters
  const allGenres = useMemo(() => {
    const set = new Set<string>();
    movies.forEach((m) => m.genres.forEach((g) => set.add(g)));
    return Array.from(set).sort();
  }, [movies]);

  if (!currentUser || movies.length === 0) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 p-0.5 animate-pulse">
          <div className="w-full h-full bg-[#050505] rounded-[14px] flex items-center justify-center">
            <Film className="w-6 h-6 text-indigo-400" />
          </div>
        </div>
        <p className="text-sm text-gray-400 font-mono">Initializing CineMatch AI Recommendation Matrices...</p>
      </div>
    );
  }

  // Top Recommendation for Hero spotlight
  const topRec = recommendations.length > 0 ? recommendations[0] : undefined;
  const featuredMovie = topRec ? topRec.movie : movies[0];

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col selection:bg-indigo-500 selection:text-white font-sans">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#111] border border-indigo-500/40 text-indigo-300 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        availableUsers={availableUsers}
        onSelectUser={handleSelectUser}
        onOpenPreferences={() => setShowPreferencesModal(true)}
        onOpenNewUserModal={() => setShowNewUserModal(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
      />

      {/* Main App Content View Switcher */}
      <main className="flex-1 pb-16">
        
        {/* ================= VIEW 1: HOME VIEW ================= */}
        {activeTab === 'home' && (
          <div className="space-y-12">
            
            {/* Cinematic Hero */}
            <HeroSection
              featuredMovie={featuredMovie}
              topRecommendation={topRec}
              onOpenDetails={(m) => setSelectedMovieForDetails(m)}
              onOpenWhyThisMovie={(m) => setSelectedMovieForWhy(m)}
              onNavigateRecommendations={() => setActiveTab('recommendations')}
              isFavorited={currentUser.favorites.includes(featuredMovie.id)}
              onToggleFavorite={(mId) => handleToggleFavorite(mId)}
            />

            {/* Section: Personalized For You Carousel */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    Top Recommendations For You
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Calculated using Hybrid Engine ({Math.round(effectiveWeights.contentWeight * 100)}% Content TF-IDF + {Math.round(effectiveWeights.collaborativeWeight * 100)}% Matrix Factorization)
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('recommendations')}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                >
                  View All ({recommendations.length}) <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {recommendations.slice(0, 8).map((rec) => (
                  <MovieCard
                    key={rec.movieId}
                    movie={rec.movie}
                    recScore={rec}
                    isFavorited={currentUser.favorites.includes(rec.movieId)}
                    isLiked={currentUser.likes.includes(rec.movieId)}
                    userRating={currentUser.ratings[rec.movieId]}
                    onSelectMovie={(m) => setSelectedMovieForDetails(m)}
                    onToggleFavorite={(mId, e) => handleToggleFavorite(mId, e)}
                    onToggleLike={(mId, e) => handleToggleLike(mId, e)}
                    onRateMovie={(mId, r, e) => handleRateMovie(mId, r, e)}
                    onOpenWhyThisMovie={(m, e) => {
                      if (e) e.stopPropagation();
                      setSelectedMovieForWhy(m);
                    }}
                  />
                ))}
              </div>
            </section>

            {/* Section: Trending & Highest Rated Classics */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-400" />
                    Critical Masterpieces & Highest Rated
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    All-time highest rated films across global viewer ratings
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('movies')}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                >
                  Browse Catalog ({movies.length}) <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {[...movies]
                  .sort((a, b) => b.rating - a.rating)
                  .slice(0, 4)
                  .map((movie) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      isFavorited={currentUser.favorites.includes(movie.id)}
                      isLiked={currentUser.likes.includes(movie.id)}
                      userRating={currentUser.ratings[movie.id]}
                      onSelectMovie={(m) => setSelectedMovieForDetails(m)}
                      onToggleFavorite={(mId, e) => handleToggleFavorite(mId, e)}
                      onToggleLike={(mId, e) => handleToggleLike(mId, e)}
                      onRateMovie={(mId, r, e) => handleRateMovie(mId, r, e)}
                      onOpenWhyThisMovie={(m, e) => {
                        if (e) e.stopPropagation();
                        setSelectedMovieForWhy(m);
                      }}
                    />
                  ))}
              </div>
            </section>

          </div>
        )}

        {/* ================= VIEW 2: FULL CATALOG & SEARCH ================= */}
        {activeTab === 'movies' && (
          <SearchFilterView
            movies={movies}
            currentUser={currentUser}
            initialQuery={searchQuery}
            onSelectMovie={(m) => setSelectedMovieForDetails(m)}
            onToggleFavorite={(mId, e) => handleToggleFavorite(mId, e)}
            onToggleLike={(mId, e) => handleToggleLike(mId, e)}
            onRateMovie={(mId, r, e) => handleRateMovie(mId, r, e)}
            onOpenWhyThisMovie={(m, e) => {
              if (e) e.stopPropagation();
              setSelectedMovieForWhy(m);
            }}
          />
        )}

        {/* ================= VIEW 3: RECOMMENDATIONS VIEW ================= */}
        {activeTab === 'recommendations' && (
          <RecommendationView
            recommendations={recommendations}
            isColdStart={isColdStart}
            effectiveWeights={effectiveWeights}
            currentUser={currentUser}
            allMovies={movies}
            genres={allGenres}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            filterWatched={filterWatched}
            setFilterWatched={setFilterWatched}
            onUpdateWeights={(cW, cfW) => setCustomWeights({ contentW: cW, collabW: cfW })}
            onSelectMovie={(m) => setSelectedMovieForDetails(m)}
            onToggleFavorite={(mId, e) => handleToggleFavorite(mId, e)}
            onToggleLike={(mId, e) => handleToggleLike(mId, e)}
            onRateMovie={(mId, r, e) => handleRateMovie(mId, r, e)}
            onOpenWhyThisMovie={(m, e) => {
              if (e) e.stopPropagation();
              setSelectedMovieForWhy(m);
            }}
            onOpenPreferences={() => setShowPreferencesModal(true)}
          />
        )}

        {/* ================= VIEW 4: WATCHLIST & FAVORITES ================= */}
        {activeTab === 'favorites' && (
          <WatchlistFavoritesView
            currentUser={currentUser}
            allMovies={movies}
            onSelectMovie={(m) => setSelectedMovieForDetails(m)}
            onToggleFavorite={(mId, e) => handleToggleFavorite(mId, e)}
            onToggleLike={(mId, e) => handleToggleLike(mId, e)}
            onRateMovie={(mId, r, e) => handleRateMovie(mId, r, e)}
            onOpenWhyThisMovie={(m, e) => {
              if (e) e.stopPropagation();
              setSelectedMovieForWhy(m);
            }}
          />
        )}

        {/* ================= VIEW 5: ALGORITHM LAB ================= */}
        {activeTab === 'lab' && (
          <AlgorithmLab
            movies={movies}
            currentUser={currentUser}
            allUsers={availableUsers}
          />
        )}

        {/* ================= VIEW 6: EVALUATION DASHBOARD ================= */}
        {activeTab === 'evaluation' && <EvaluationDashboard />}

      </main>

      {/* ================= MODALS ================= */}

      {/* Movie Details Modal */}
      {selectedMovieForDetails && (
        <MovieDetailModal
          movie={selectedMovieForDetails}
          currentUser={currentUser}
          recScore={recommendations.find((r) => r.movieId === selectedMovieForDetails.id)}
          isFavorited={currentUser.favorites.includes(selectedMovieForDetails.id)}
          isLiked={currentUser.likes.includes(selectedMovieForDetails.id)}
          userRating={currentUser.ratings[selectedMovieForDetails.id]}
          onClose={() => setSelectedMovieForDetails(null)}
          onSelectMovie={(m) => setSelectedMovieForDetails(m)}
          onToggleFavorite={(mId) => handleToggleFavorite(mId)}
          onToggleLike={(mId) => handleToggleLike(mId)}
          onRateMovie={(mId, r) => handleRateMovie(mId, r)}
          onOpenWhyThisMovie={(m) => {
            setSelectedMovieForDetails(null);
            setSelectedMovieForWhy(m);
          }}
        />
      )}

      {/* "Why This Movie?" Explanation Modal */}
      {selectedMovieForWhy && (
        <WhyThisMovieModal
          movie={selectedMovieForWhy}
          currentUser={currentUser}
          recScore={recommendations.find((r) => r.movieId === selectedMovieForWhy.id)}
          onClose={() => setSelectedMovieForWhy(null)}
        />
      )}

      {/* User Preferences & Onboarding Modal */}
      {showPreferencesModal && (
        <UserPreferencesModal
          currentUser={currentUser}
          allMovies={movies}
          onSavePreferences={handleSavePreferences}
          onClose={() => setShowPreferencesModal(false)}
        />
      )}

      {/* New User / Persona Setup Modal */}
      {showNewUserModal && (
        <NewUserModal
          allMovies={movies}
          onCreateUser={handleCreateUser}
          onClose={() => setShowNewUserModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#050505] py-8 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-300">CineMatch.ai</span>
            <span>&bull;</span>
            <span>Content-Based (TF-IDF) &bull; Collaborative (Matrix Factorization) &bull; Gemini 3.7 Flash</span>
          </div>
          <p className="text-gray-500">
            Engineered with real linear algebra & SGD latent factor vectors. 0% synthetic hallucination.
          </p>
        </div>
      </footer>

    </div>
  );
};

export default App;
