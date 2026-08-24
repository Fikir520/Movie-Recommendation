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
  Cpu,
  LogIn,
  UserPlus,
  Globe,
  Settings
} from 'lucide-react';
import { Movie, UserProfile, RecommendationScore } from './types.js';
import {
  fetchMovies,
  fetchRecommendations,
  toggleFavorite,
  toggleLike,
  submitRating,
  getStoredAuth,
  clearStoredAuth,
  updateProfile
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
import { SettingsView } from './components/SettingsView.js';
import { BrowseByCountryRow } from './components/BrowseByCountryRow.js';
import { AlgorithmLabView } from './components/AlgorithmLabView.js';
import { ColdStartModal } from './components/ColdStartModal.js';
import { WhyThisMovieModal } from './components/WhyThisMovieModal.js';
import { AtmosphericBackground } from './components/AtmosphericBackground.js';
import { AuthModal, AuthMode } from './components/AuthModal.js';
import { UserProfileModal } from './components/UserProfileModal.js';
import { getGenreTheme } from './lib/genreThemes.js';
import { I18nProvider, useI18n, LanguageCode } from './lib/i18n.js';

function AppContent() {
  const { t, language, isRTL } = useI18n();

export function App() {
  const [currentTab, setCurrentTab] = useState<'home' | 'discover' | 'recommendations' | 'mylist' | 'lab'>('home');
  const [allMovies, setAllMovies] = useState<Movie[]>(MOVIES_DATABASE);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = getStoredAuth();
    return saved?.user || null;
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthMode>('signin');
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [topRecommendations, setTopRecommendations] = useState<RecommendationScore[]>([]);
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null);
  const [selectedMovieForModal, setSelectedMovieForModal] = useState<Movie | null>(null);
  const [whyMovieForModal, setWhyMovieForModal] = useState<Movie | null>(null);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);
  const [isColdStartOpen, setIsColdStartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedCountryFilter, setSelectedCountryFilter] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Initial Load: Movies
  useEffect(() => {
    async function init() {
      setIsLoading(true);
      try {
        const moviesData = await fetchMovies().catch(() => MOVIES_DATABASE);
        if (moviesData && moviesData.length > 0) {
          setAllMovies(moviesData);
          setHeroMovie((moviesData && moviesData[0]) || null);
        }
      } catch (err) {
        console.error('Initial movie data fetch failed, using fallback:', err);
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  // 2. Refresh Recommendations when user session changes
  useEffect(() => {
    const userId = currentUser?.id || 'guest';
    fetchRecommendations(userId, { limit: 24 })
      .then((res) => {
        setTopRecommendations(res.recommendations);
        if (res.recommendations.length > 0) {
          setHeroMovie(res.recommendations[0].movie);
        } else {
          setHeroMovie(allMovies[0] || MOVIES_DATABASE[0]);
        }
      })
      .catch((err) => {
        console.error('Failed to load recommendations:', err);
      });
  }, [currentUser?.id, currentUser?.country, currentUser?.preferredGenres, allMovies]);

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

  // Auth Handlers
  const handleOpenAuth = (mode: AuthMode = 'signin') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: UserProfile, isNewRegistration: boolean = false) => {
    setCurrentUser(user);
    if (isNewRegistration) {
      setTimeout(() => {
        setIsColdStartOpen(true);
      }, 300);
    }
  };

  const handleLogOut = () => {
    clearStoredAuth();
    setCurrentUser(null);
  };

  // Require Auth Guard Helper
  const requireAuth = (): boolean => {
    if (!currentUser || currentUser.id === 'guest') {
      handleOpenAuth('signin');
      return false;
    }
    return true;
  };

  // User Interaction Actions
  const handleToggleWatchlist = async (movie: Movie) => {
    if (!requireAuth()) return;
    try {
      const res = await toggleFavorite(currentUser!.id, movie.id);
      setCurrentUser((prev) => (prev ? { ...prev, favorites: res.favorites } : prev));
    } catch (err) {
      console.error('Toggle watchlist failed:', err);
    }
  };

  const handleToggleLike = async (movie: Movie) => {
    if (!requireAuth()) return;
    try {
      const res = await toggleLike(currentUser!.id, movie.id);
      setCurrentUser((prev) => (prev ? { ...prev, likes: res.likes } : prev));
    } catch (err) {
      console.error('Toggle like failed:', err);
    }
  };

  const handleRateMovie = async (movie: Movie, rating: number) => {
    if (!requireAuth()) return;
    try {
      const res = await submitRating(currentUser!.id, movie.id, rating);
      setCurrentUser((prev) => (prev ? { ...prev, ratings: res.ratings } : prev));
    } catch (err) {
      console.error('Submit rating failed:', err);
    }
  };

  const handleCompleteColdStart = (newProfile: UserProfile) => {
    setCurrentUser(newProfile);
    setCurrentTab('recommendations');
  };

  const handleSelectGenreFilter = (genre: string | null) => {
    setSelectedGenre(genre);
    if (genre && currentTab !== 'discover') {
      setCurrentTab('discover');
    }
  };

  const handleSelectCountryBrowse = (countryName: string) => {
    setSelectedCountryFilter(countryName);
    setCurrentTab('discover');
  };

  // Curated Row Datasets
  const safePreferredGenres = currentUser?.preferredGenres?.length
    ? currentUser.preferredGenres
    : ['Science Fiction', 'Action', 'Drama'];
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

  // Dedicated Regional & Country Movie Subsets
  const ethiopianMovies = useMemo(
    () => allMovies.filter((m) => m.country === 'Ethiopia'),
    [allMovies]
  );

  const africanMovies = useMemo(
    () => allMovies.filter((m) => m.country === 'Nigeria' || (m.region === 'Africa' && m.country !== 'Ethiopia')),
    [allMovies]
  );

  const koreanMovies = useMemo(
    () => allMovies.filter((m) => m.country === 'South Korea'),
    [allMovies]
  );

  const japaneseMovies = useMemo(
    () => allMovies.filter((m) => m.country === 'Japan'),
    [allMovies]
  );

  const indianMovies = useMemo(
    () => allMovies.filter((m) => m.country === 'India'),
    [allMovies]
  );

  const arabMovies = useMemo(
    () => allMovies.filter((m) => m.language === 'Arabic' || m.country === 'Egypt'),
    [allMovies]
  );

  const hollywoodMovies = useMemo(
    () => allMovies.filter((m) => m.country === 'United States'),
    [allMovies]
  );

  const worldCinemaMovies = useMemo(
    () =>
      allMovies.filter((m) =>
        ['France', 'Germany', 'Italy', 'Spain', 'Brazil', 'Mexico', 'Turkey', 'China', 'United Kingdom', 'Canada', 'Australia'].includes(
          m.country
        )
      ),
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

  const isAuthenticated = !!currentUser && currentUser.id !== 'guest';

  return (
    <div className={`min-h-screen bg-[#070709] text-neutral-100 font-sans selection:bg-amber-400 selection:text-black flex flex-col relative overflow-x-hidden ${isRTL ? 'text-right' : 'text-left'}`}>
      {/* Dynamic Atmospheric Canvas Background */}
      <AtmosphericBackground theme={activeTheme} />

      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          if (tab !== 'discover') {
            setSelectedGenre(null);
            setSelectedCountryFilter(null);
          }
        }}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onOpenProfile={() => setProfileModalOpen(true)}
        onLogOut={handleLogOut}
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
                  topRecommendations[0]?.explanation ||
                  (isAuthenticated
                    ? `Personalized selection based on your taste profile and global cinematic preferences.`
                    : t.home.guestBannerDesc)
                }
                activeTheme={activeTheme}
              />
            )}

            {/* Guest Banner if not authenticated */}
            {!isAuthenticated && (
              <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
                <div className="p-6 rounded-3xl bg-neutral-900/80 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-xl shadow-2xl">
                  <div className="space-y-1 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{t.nav.welcome} to CineMatch PRO</span>
                    </div>
                    <h3 className="text-xl font-black text-white font-serif">
                      {t.home.guestBannerTitle}
                    </h3>
                    <p className="text-xs text-neutral-400 max-w-lg">
                      {t.home.guestBannerDesc}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      id="guest-banner-signin-btn"
                      onClick={() => handleOpenAuth('signin')}
                      className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/15 transition-all cursor-pointer"
                    >
                      {t.nav.signIn}
                    </button>
                    <button
                      id="guest-banner-signup-btn"
                      onClick={() => handleOpenAuth('signup')}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:opacity-90 text-black font-black text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                    >
                      {t.nav.createAccount}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Row 1: Top Picks For You */}
            {topRecommendations.length > 0 && (
              <MovieRow
                title={isAuthenticated ? `${t.home.topRecommendations} (${currentUser?.name || currentUser?.username})` : t.home.curatedPicks}
                subtitle={t.home.topRecSubtitle}
                badge={t.home.curatedPicks}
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

            {/* Row 2: Trending Masterpieces */}
            <MovieRow
              title={t.home.trending}
              subtitle={t.home.trendingSubtitle}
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

            {/* Row 3: Dedicated ETHIOPIAN CINEMA 🇪🇹 Row */}
            {ethiopianMovies.length > 0 && (
              <MovieRow
                title={t.home.ethiopianCinema}
                subtitle={t.home.ethiopianSubtitle}
                badge="Ethiopian Showcase 🇪🇹"
                movies={ethiopianMovies}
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

            {/* Row 4: Interactive Browse by Country Section */}
            <BrowseByCountryRow
              allMovies={allMovies}
              onSelectCountry={handleSelectCountryBrowse}
            />

            {/* Row 5: AFRICAN CINEMA 🌍 */}
            {africanMovies.length > 0 && (
              <MovieRow
                title={t.home.africanCinema}
                subtitle={t.home.africanSubtitle}
                movies={africanMovies}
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

            {/* Row 6: KOREAN CINEMA 🇰🇷 */}
            {koreanMovies.length > 0 && (
              <MovieRow
                title={t.home.koreanCinema}
                subtitle={t.home.koreanSubtitle}
                movies={koreanMovies}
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

            {/* Row 7: JAPANESE CINEMA 🇯🇵 */}
            {japaneseMovies.length > 0 && (
              <MovieRow
                title={t.home.japaneseCinema}
                subtitle={t.home.japaneseSubtitle}
                movies={japaneseMovies}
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

            {/* Row 8: INDIAN CINEMA 🇮🇳 */}
            {indianMovies.length > 0 && (
              <MovieRow
                title={t.home.indianCinema}
                subtitle={t.home.indianSubtitle}
                movies={indianMovies}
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

            {/* Row 9: ARAB CINEMA 🌙 */}
            {arabMovies.length > 0 && (
              <MovieRow
                title={t.home.arabCinema}
                subtitle={t.home.arabSubtitle}
                movies={arabMovies}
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

            {/* Row 10: HOLLYWOOD & HIGHLIGHTS 🇺🇸 */}
            {hollywoodMovies.length > 0 && (
              <MovieRow
                title={t.home.hollywoodCinema}
                subtitle={t.home.hollywoodSubtitle}
                movies={hollywoodMovies}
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

            {/* Row 11: WORLD CINEMA MASTERS 🌍 */}
            {worldCinemaMovies.length > 0 && (
              <MovieRow
                title={t.home.worldCinema}
                subtitle={t.home.worldSubtitle}
                movies={worldCinemaMovies}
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

            {/* Subtle Footer CTA for Technical Lab */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-8">
              <div className="p-8 rounded-3xl bg-neutral-900/60 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 backdrop-blur-md shadow-2xl">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-neutral-400 text-xs font-bold uppercase tracking-wider">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Algorithmic Architecture</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white font-serif">
                    {t.home.labBannerTitle}
                  </h3>
                  <p className="text-xs text-neutral-400 max-w-xl leading-relaxed">
                    {t.home.labBannerDesc}
                  </p>
                </div>
                <button
                  id="home-open-lab-btn"
                  onClick={() => setCurrentTab('lab')}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-extrabold text-xs shadow-xl whitespace-nowrap transition-all hover:bg-neutral-200 cursor-pointer"
                >
                  <span>{t.home.openLab}</span>
                  <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        )}

        {currentTab === 'discover' && (
          <DiscoverView
            allMovies={allMovies}
            userFavorites={userFavorites}
            userLikes={userLikes}
            userRatings={userRatings}
            onSelectMovie={(m) => setSelectedMovieForModal(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleLike={handleToggleLike}
            onRateMovie={handleRateMovie}
            onPlayTrailer={(m) => setTrailerMovie(m)}
            onWhyThisMovie={(m) => setWhyMovieForModal(m)}
            initialSearchQuery={searchQuery}
            selectedGenre={selectedGenre}
            onSelectGenre={handleSelectGenreFilter}
            initialCountry={selectedCountryFilter}
            activeTheme={activeTheme}
          />
        )}

        {currentTab === 'recommendations' && (
          <RecommendationsView
            currentUser={currentUser}
            userFavorites={userFavorites}
            userLikes={userLikes}
            userRatings={userRatings}
            onSelectMovie={(m) => setSelectedMovieForModal(m)}
            onToggleWatchlist={handleToggleWatchlist}
            onToggleLike={handleToggleLike}
            onRateMovie={handleRateMovie}
            onPlayTrailer={(m) => setTrailerMovie(m)}
            onWhyThisMovie={(m) => setWhyMovieForModal(m)}
            onOpenColdStart={() => setIsColdStartOpen(true)}
            onOpenAuth={handleOpenAuth}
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
            onOpenAuth={handleOpenAuth}
            activeTheme={activeTheme}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsView
            currentUser={currentUser}
            onProfileUpdated={(updated) => setCurrentUser(updated)}
            onOpenColdStart={() => setIsColdStartOpen(true)}
            onOpenAuth={handleOpenAuth}
            activeTheme={activeTheme}
          />
        )}

        {currentTab === 'lab' && (
          <AlgorithmLabView
            allMovies={allMovies}
            currentUser={currentUser || {
              id: 'guest',
              username: 'guest',
              email: 'guest@cinematch.ai',
              preferredGenres: ['Science Fiction', 'Action', 'Drama'],
              selectedFavoriteMovieIds: ['m1', 'm5'],
              ratings: {},
              favorites: [],
              likes: [],
              watchHistory: []
            }}
          />
        )}
      </main>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* User Profile / Account Settings Modal */}
      <UserProfileModal
        isOpen={profileModalOpen}
        currentUser={currentUser}
        onClose={() => setProfileModalOpen(false)}
        onProfileUpdated={(updated) => setCurrentUser(updated)}
        onLogOut={handleLogOut}
        onOpenGenreCustomizer={() => setIsColdStartOpen(true)}
      />

      {/* Global Modals */}
      <MovieDetailModal
        movie={selectedMovieForModal}
        currentUser={currentUser || {
          id: 'guest',
          username: 'guest',
          email: 'guest@cinematch.ai',
          preferredGenres: [],
          selectedFavoriteMovieIds: [],
          ratings: {},
          favorites: [],
          likes: [],
          watchHistory: []
        }}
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
        currentUser={currentUser}
        onComplete={handleCompleteColdStart}
      />

      {whyMovieForModal && (
        <WhyThisMovieModal
          movie={whyMovieForModal}
          currentUser={currentUser || {
            id: 'guest',
            username: 'guest',
            email: 'guest@cinematch.ai',
            preferredGenres: ['Science Fiction'],
            selectedFavoriteMovieIds: [],
            ratings: {},
            favorites: [],
            likes: [],
            watchHistory: []
          }}
          onClose={() => setWhyMovieForModal(null)}
        />
      )}

      {/* Modern Footer with TMDB Attribution & Engine Details */}
      <footer className="w-full border-t border-white/10 bg-[#060608]/90 py-12 px-4 sm:px-8 lg:px-12 text-xs text-neutral-500 relative z-10 backdrop-blur-md">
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

export function App() {
  const saved = getStoredAuth();
  const userLang = saved?.user?.language;

  return (
    <I18nProvider userLanguage={userLang}>
      <AppContent />
    </I18nProvider>
  );
}

export default App;
