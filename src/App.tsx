import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Film,
  Clapperboard,
  Heart,
  Star,
  Info,
  Layers,
  ArrowRight,
  Sliders,
  Compass,
  Cpu
} from 'lucide-react';
import { Movie, UserProfile, RecommendationScore } from './types.js';
import {
  fetchMovies,
  fetchUserProfiles,
  fetchUserProfile,
  fetchRecommendations,
  toggleFavorite,
  toggleLike,
  submitRating
} from './lib/api.js';
import { MOVIES_DATABASE } from './data/movies.js';
import { Navbar } from './components/Navbar.js';
import { HeroBanner } from './components/HeroBanner.js';
import { MovieRow } from './components/MovieRow.js';
import { MovieDetailModal } from './components/MovieDetailModal.js';
import { TrailerModal } from './components/TrailerModal.js';
import { DiscoverView } from './components/DiscoverView.js';
import { RecommendationsView } from './components/RecommendationsView.js';
import { MyListView } from './components/MyListView.js';
import { AlgorithmLabView } from './components/AlgorithmLabView.js';
import { ColdStartModal } from './components/ColdStartModal.js';
import { WhyThisMovieModal } from './components/WhyThisMovieModal.js';
import { AtmosphericBackground } from './components/AtmosphericBackground.js';
import { getGenreTheme } from './lib/genreThemes.js';

export function App() {
  const [currentTab, setCurrentTab] = useState<'home' | 'discover' | 'recommendations' | 'mylist' | 'lab'>('home');
  const [allMovies, setAllMovies] = useState<Movie[]>(MOVIES_DATABASE);
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    id: 'user_scifi_nolan',
    username: 'alex_quantum',
    email: 'alex.quantum@cinematch.ai',
    preferredGenres: ['Science Fiction', 'Adventure', 'Mystery'],
    selectedFavoriteMovieIds: ['m1', 'm2', 'm4'],
    ratings: { m1: 5, m2: 5, m4: 5, m5: 5, m23: 5 },
    favorites: ['m1', 'm2', 'm4'],
    likes: ['m1', 'm2', 'm3', 'm4', 'm5', 'm23'],
    watchHistory: ['m1', 'm2', 'm3', 'm4', 'm5', 'm23'],
    isNewUser: false
  });

  const [topRecommendations, setTopRecommendations] = useState<RecommendationScore[]>([]);
  const [heroMovie, setHeroMovie] = useState<Movie>(MOVIES_DATABASE[0]);
  const [selectedMovieForModal, setSelectedMovieForModal] = useState<Movie | null>(null);
  const [whyMovieForModal, setWhyMovieForModal] = useState<Movie | null>(null);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const [isColdStartOpen, setIsColdStartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Initial Load: Movies, Users, Recommendations
  useEffect(() => {
    async function init() {
      setIsLoading(true);
      try {
        const [moviesData, usersData] = await Promise.all([
          fetchMovies().catch(() => MOVIES_DATABASE),
          fetchUserProfiles().catch(() => [])
        ]);

        if (moviesData && moviesData.length > 0) {
          setAllMovies(moviesData);
        }
        if (usersData && usersData.length > 0) {
          setAvailableUsers(usersData);
          setCurrentUser(usersData[0]);
        }
      } catch (err) {
        console.error('Initial data fetch failed, using fallbacks:', err);
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  // 2. Refresh Recommendations when user changes
  useEffect(() => {
    if (currentUser?.id) {
      fetchRecommendations(currentUser.id, { limit: 24 })
        .then((res) => {
          setTopRecommendations(res.recommendations);
          if (res.recommendations.length > 0) {
            setHeroMovie(res.recommendations[0].movie);
          } else {
            setHeroMovie(allMovies[0] || MOVIES_DATABASE[0]);
          }
        })
        .catch((err) => {
          console.error('Failed to load user recommendations:', err);
        });
    }
  }, [currentUser?.id, allMovies]);

  // Derive active Genre Theme
  const activeGenreName = useMemo(() => {
    if (selectedGenre) return selectedGenre;
    if (currentTab === 'home' && heroMovie?.genres?.[0]) return heroMovie.genres[0];
    if (currentUser?.preferredGenres?.[0]) return currentUser.preferredGenres[0];
    return 'Science Fiction';
  }, [selectedGenre, currentTab, heroMovie, currentUser]);

  const activeTheme = useMemo(() => {
    return getGenreTheme(activeGenreName);
  }, [activeGenreName]);

  // Actions
  const handleToggleWatchlist = async (movie: Movie) => {
    try {
      const res = await toggleFavorite(currentUser.id, movie.id);
      setCurrentUser((prev) => ({
        ...prev,
        favorites: res.favorites
      }));
    } catch (err) {
      console.error('Toggle watchlist failed:', err);
    }
  };

  const handleToggleLike = async (movie: Movie) => {
    try {
      const res = await toggleLike(currentUser.id, movie.id);
      setCurrentUser((prev) => ({
        ...prev,
        likes: res.likes
      }));
    } catch (err) {
      console.error('Toggle like failed:', err);
    }
  };

  const handleRateMovie = async (movie: Movie, rating: number) => {
    try {
      const res = await submitRating(currentUser.id, movie.id, rating);
      setCurrentUser((prev) => ({
        ...prev,
        ratings: res.ratings
      }));
    } catch (err) {
      console.error('Submit rating failed:', err);
    }
  };

  const handleSwitchUser = async (userId: string) => {
    try {
      const user = await fetchUserProfile(userId);
      setCurrentUser(user);
    } catch (err) {
      console.error('Failed to switch user:', err);
    }
  };

  const handleCompleteColdStart = (newProfile: UserProfile) => {
    setCurrentUser(newProfile);
    setAvailableUsers((prev) => [...prev, newProfile]);
    setCurrentTab('recommendations');
  };

  const handleSelectGenreFilter = (genre: string | null) => {
    setSelectedGenre(genre);
    if (genre && currentTab !== 'discover') {
      setCurrentTab('discover');
    }
  };

  // Curated Row Datasets
  const safePreferredGenres = currentUser?.preferredGenres || ['Science Fiction', 'Adventure'];
  const userFavorites = currentUser?.favorites || [];
  const userLikes = currentUser?.likes || [];
  const userRatings = currentUser?.ratings || {};

  const trendingMovies = useMemo(
    () => [...allMovies].sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 18),
    [allMovies]
  );
  
  const topRatedMovies = useMemo(
    () => [...allMovies].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 18),
    [allMovies]
  );

  const primaryGenreMovies = useMemo(
    () =>
      allMovies.filter((m) =>
        safePreferredGenres[0]
          ? (m.genres || []).includes(safePreferredGenres[0])
          : (m.genres || []).includes('Science Fiction')
      ),
    [allMovies, safePreferredGenres]
  );

  const secondaryGenreMovies = useMemo(
    () =>
      allMovies.filter((m) =>
        safePreferredGenres[1]
          ? (m.genres || []).includes(safePreferredGenres[1])
          : (m.genres || []).includes('Drama')
      ),
    [allMovies, safePreferredGenres]
  );

  return (
    <div className="min-h-screen bg-[#070709] text-neutral-100 font-sans selection:bg-amber-400 selection:text-black flex flex-col relative overflow-x-hidden">
      {/* Dynamic Atmospheric Canvas Background */}
      <AtmosphericBackground theme={activeTheme} />

      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          if (tab !== 'discover') setSelectedGenre(null);
        }}
        currentUser={currentUser}
        availableUsers={availableUsers}
        onSwitchUser={handleSwitchUser}
        onOpenColdStart={() => setIsColdStartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSearch={() => setCurrentTab('discover')}
        activeTheme={activeTheme}
        selectedGenre={selectedGenre}
        onClearGenre={() => setSelectedGenre(null)}
      />

      {/* Main Content Area */}
      <main className="flex-1 relative z-10">
        {currentTab === 'home' && (
          <div className="space-y-6 pb-20">
            {/* Cinematic Hero Banner */}
            {heroMovie && (
              <HeroBanner
                movie={heroMovie}
                matchScore={topRecommendations[0]?.finalScore || 0.96}
                isWatchlisted={userFavorites.includes(heroMovie.id)}
                isLiked={userLikes.includes(heroMovie.id)}
                onSelect={(m) => setSelectedMovieForModal(m)}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onToggleWatchlist={handleToggleWatchlist}
                onToggleLike={handleToggleLike}
                explanationSnippet={
                  topRecommendations[0]?.explanationSnippet ||
                  `Personalized selection based on your taste in ${safePreferredGenres.join(' & ')} cinema.`
                }
                activeTheme={activeTheme}
              />
            )}

            {/* Row 1: Top Picks For You (Hybrid Recommendation Stream) */}
            {topRecommendations.length > 0 && (
              <MovieRow
                title={`Top Recommendations For ${currentUser?.username || 'You'}`}
                subtitle="Personalized matching based on your taste profile and history"
                badge="Curated Picks"
                movies={topRecommendations}
                userFavorites={userFavorites}
                userLikes={userLikes}
                userRatings={userRatings}
                onSelectMovie={(m) => setSelectedMovieForModal(m)}
                onToggleWatchlist={handleToggleWatchlist}
                onToggleLike={handleToggleLike}
                onRateMovie={handleRateMovie}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onWhyThisMovie={(m) => setWhyMovieForModal(m)}
                activeTheme={activeTheme}
              />
            )}

            {/* Row 2: Trending Blockbusters */}
            <MovieRow
              title="Trending Masterpieces"
              subtitle="Popular films captivating audiences worldwide"
              movies={trendingMovies}
              userFavorites={userFavorites}
              userLikes={userLikes}
              userRatings={userRatings}
              onSelectMovie={(m) => setSelectedMovieForModal(m)}
              onToggleWatchlist={handleToggleWatchlist}
              onToggleLike={handleToggleLike}
              onRateMovie={handleRateMovie}
              onPlayTrailer={(m) => setTrailerMovie(m)}
              onWhyThisMovie={(m) => setWhyMovieForModal(m)}
              activeTheme={activeTheme}
            />

            {/* Row 3: Primary Genre Row */}
            {primaryGenreMovies.length > 0 && (
              <MovieRow
                title={`Because You Enjoy ${safePreferredGenres[0] || 'Science Fiction'}`}
                subtitle={`Top-rated cinematic journeys in ${safePreferredGenres[0] || 'Science Fiction'}`}
                movies={primaryGenreMovies}
                userFavorites={userFavorites}
                userLikes={userLikes}
                userRatings={userRatings}
                onSelectMovie={(m) => setSelectedMovieForModal(m)}
                onToggleWatchlist={handleToggleWatchlist}
                onToggleLike={handleToggleLike}
                onRateMovie={handleRateMovie}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onWhyThisMovie={(m) => setWhyMovieForModal(m)}
                activeTheme={activeTheme}
              />
            )}

            {/* Row 4: Secondary Genre Row */}
            {secondaryGenreMovies.length > 0 && (
              <MovieRow
                title={`Curated in ${safePreferredGenres[1] || 'Drama'}`}
                subtitle="Unforgettable storytelling and performances"
                movies={secondaryGenreMovies}
                userFavorites={userFavorites}
                userLikes={userLikes}
                userRatings={userRatings}
                onSelectMovie={(m) => setSelectedMovieForModal(m)}
                onToggleWatchlist={handleToggleWatchlist}
                onToggleLike={handleToggleLike}
                onRateMovie={handleRateMovie}
                onPlayTrailer={(m) => setTrailerMovie(m)}
                onWhyThisMovie={(m) => setWhyMovieForModal(m)}
                activeTheme={activeTheme}
              />
            )}

            {/* Row 5: Critically Acclaimed & Top Rated */}
            <MovieRow
              title="Critically Acclaimed & Essential Cinema"
              subtitle="Highest community rated films on CineMatch"
              movies={topRatedMovies}
              userFavorites={userFavorites}
              userLikes={userLikes}
              userRatings={userRatings}
              onSelectMovie={(m) => setSelectedMovieForModal(m)}
              onToggleWatchlist={handleToggleWatchlist}
              onToggleLike={handleToggleLike}
              onRateMovie={handleRateMovie}
              onPlayTrailer={(m) => setTrailerMovie(m)}
              onWhyThisMovie={(m) => setWhyMovieForModal(m)}
              activeTheme={activeTheme}
            />

            {/* Subtle Footer CTA for Technical Lab */}
            <div className="max-w-7xl mx-auto px-6 sm:px-12 pt-8">
              <div className="p-8 rounded-3xl bg-neutral-900/60 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 backdrop-blur-md shadow-2xl">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-neutral-400 text-xs font-bold uppercase tracking-wider">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Algorithmic Architecture</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white font-serif">
                    Explore the AI Algorithm & Analytics Lab
                  </h3>
                  <p className="text-xs text-neutral-400 max-w-xl leading-relaxed">
                    Inspect the TF-IDF feature vectors, SVD latent matrices, interactive weights simulator, and Gemini grounded prompts.
                  </p>
                </div>
                <button
                  id="home-open-lab-btn"
                  onClick={() => setCurrentTab('lab')}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-extrabold text-xs shadow-xl whitespace-nowrap transition-all hover:bg-neutral-200 cursor-pointer"
                >
                  <span>Open Algorithm Lab</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {currentTab === 'discover' && (
          <DiscoverView
            allMovies={allMovies}
            userFavorites={currentUser?.favorites || []}
            userLikes={currentUser?.likes || []}
            userRatings={currentUser?.ratings || {}}
            onSelectMovie={(m) => setSelectedMovieForModal(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleLike={handleToggleLike}
            onRateMovie={handleRateMovie}
            onPlayTrailer={(m) => setTrailerMovie(m)}
            onWhyThisMovie={(m) => setWhyMovieForModal(m)}
            initialSearchQuery={searchQuery}
            selectedGenre={selectedGenre}
            onSelectGenre={handleSelectGenreFilter}
            activeTheme={activeTheme}
          />
        )}

        {currentTab === 'recommendations' && (
          <RecommendationsView
            currentUser={currentUser}
            userFavorites={currentUser?.favorites || []}
            userLikes={currentUser?.likes || []}
            userRatings={currentUser?.ratings || {}}
            onSelectMovie={(m) => setSelectedMovieForModal(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleLike={handleToggleLike}
            onRateMovie={handleRateMovie}
            onPlayTrailer={(m) => setTrailerMovie(m)}
            onWhyThisMovie={(m) => setWhyMovieForModal(m)}
            onOpenColdStart={() => setIsColdStartOpen(true)}
            activeTheme={activeTheme}
          />
        )}

        {currentTab === 'mylist' && (
          <MyListView
            currentUser={currentUser}
            allMovies={allMovies}
            onSelectMovie={(m) => setSelectedMovieForModal(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleLike={handleToggleLike}
            onRateMovie={handleRateMovie}
            onPlayTrailer={(m) => setTrailerMovie(m)}
            onWhyThisMovie={(m) => setWhyMovieForModal(m)}
            onNavigateToDiscover={() => setCurrentTab('discover')}
            activeTheme={activeTheme}
          />
        )}

        {currentTab === 'lab' && (
          <AlgorithmLabView
            allMovies={allMovies}
            currentUser={currentUser}
          />
        )}
      </main>

      {/* Global Modals */}
      <MovieDetailModal
        movie={selectedMovieForModal}
        currentUser={currentUser}
        isOpen={selectedMovieForModal !== null}
        onClose={() => setSelectedMovieForModal(null)}
        onToggleWatchlist={handleToggleWatchlist}
        onToggleLike={handleToggleLike}
        onRateMovie={handleRateMovie}
        onPlayTrailer={(m) => setTrailerMovie(m)}
        onSelectMovie={(m) => setSelectedMovieForModal(m)}
        onSelectGenre={(g) => handleSelectGenreFilter(g)}
      />

      <TrailerModal
        isOpen={trailerMovie !== null}
        onClose={() => setTrailerMovie(null)}
        youtubeKey={trailerMovie?.trailerYoutubeKey}
        movieTitle={trailerMovie?.title || ''}
      />

      <ColdStartModal
        isOpen={isColdStartOpen}
        onClose={() => setIsColdStartOpen(false)}
        allMovies={allMovies}
        onComplete={handleCompleteColdStart}
      />

      {whyMovieForModal && (
        <WhyThisMovieModal
          movie={whyMovieForModal}
          currentUser={currentUser}
          onClose={() => setWhyMovieForModal(null)}
        />
      )}

      {/* Modern Footer with TMDB Attribution & Engine Details */}
      <footer className="w-full border-t border-white/10 bg-[#060608]/90 py-12 px-6 sm:px-12 text-xs text-neutral-500 relative z-10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1.5">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Clapperboard className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-sm text-neutral-200 font-serif">
                CineMatch PRO
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 max-w-md">
              Cinematic recommendation platform powered by Content TF-IDF vectors, Matrix Factorization collaborative filtering, and Gemini AI grounding.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-1 text-[11px] text-neutral-400">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-neutral-300 font-medium">
                TMDB Compatible
              </span>
              <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold">
                Gemini AI Grounded
              </span>
            </div>
            <p className="text-[10px] text-neutral-500 mt-1 max-w-xs">
              This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
