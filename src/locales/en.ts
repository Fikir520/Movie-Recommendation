export interface LocaleTranslations {
  nav: {
    home: string;
    discover: string;
    topPicks: string;
    myList: string;
    lab: string;
    settings: string;
    searchPlaceholder: string;
    signIn: string;
    createAccount: string;
    logOut: string;
    welcome: string;
    atmosphereBadge: string;
  };
  home: {
    heroMatch: string;
    curatedPicks: string;
    topRecommendations: string;
    topRecSubtitle: string;
    trending: string;
    trendingSubtitle: string;
    ethiopianCinema: string;
    ethiopianSubtitle: string;
    africanCinema: string;
    africanSubtitle: string;
    koreanCinema: string;
    koreanSubtitle: string;
    japaneseCinema: string;
    japaneseSubtitle: string;
    indianCinema: string;
    indianSubtitle: string;
    arabCinema: string;
    arabSubtitle: string;
    hollywoodCinema: string;
    hollywoodSubtitle: string;
    worldCinema: string;
    worldSubtitle: string;
    browseByCountry: string;
    browseByCountrySubtitle: string;
    labBannerTitle: string;
    labBannerDesc: string;
    openLab: string;
    guestBannerTitle: string;
    guestBannerDesc: string;
  };
  discover: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    genreLabel: string;
    countryLabel: string;
    languageLabel: string;
    yearLabel: string;
    ratingLabel: string;
    allGenres: string;
    allCountries: string;
    allLanguages: string;
    allYears: string;
    allRatings: string;
    resultsFound: string;
    noResults: string;
    noResultsDesc: string;
    clearFilters: string;
  };
  recommendations: {
    title: string;
    subtitle: string;
    tuneWeights: string;
    closeTuner: string;
    tasteOnboarding: string;
    contentWeight: string;
    collabWeight: string;
    coldStartActive: string;
    coldStartDesc: string;
    addSeeds: string;
    hideWatched: string;
    guestBannerTitle: string;
    guestBannerDesc: string;
  };
  myList: {
    title: string;
    subtitle: string;
    watchlistTab: string;
    likedTab: string;
    ratedTab: string;
    historyTab: string;
    emptyWatchlist: string;
    emptyWatchlistDesc: string;
    emptyLiked: string;
    emptyLikedDesc: string;
    emptyRated: string;
    emptyRatedDesc: string;
    emptyHistory: string;
    emptyHistoryDesc: string;
    discoverBtn: string;
    guestTitle: string;
    guestDesc: string;
  };
  settings: {
    title: string;
    subtitle: string;
    tabAccount: string;
    tabPreferences: string;
    tabAppearance: string;
    tabPrivacy: string;
    
    // Account
    accountTitle: string;
    accountDesc: string;
    displayName: string;
    emailAddress: string;
    newPassword: string;
    confirmPassword: string;
    saveChanges: string;
    savedSuccess: string;
    
    // Preferences
    preferencesTitle: string;
    preferencesDesc: string;
    appLanguage: string;
    appLanguageDesc: string;
    primaryCountry: string;
    primaryCountryDesc: string;
    preferredGenres: string;
    preferredGenresDesc: string;
    customizeGenres: string;
    
    // Appearance
    appearanceTitle: string;
    appearanceDesc: string;
    themeMode: string;
    themeCinematic: string;
    themeCinematicDesc: string;
    themeDark: string;
    themeDarkDesc: string;
    themeAmoled: string;
    themeAmoledDesc: string;
    
    // Privacy
    privacyTitle: string;
    privacyDesc: string;
    personalizationToggle: string;
    personalizationDesc: string;
    historyToggle: string;
    historyDesc: string;
    clearHistoryBtn: string;
    historyCleared: string;
  };
  movieDetail: {
    matchScore: string;
    playTrailer: string;
    inWatchlist: string;
    addWatchlist: string;
    liked: string;
    like: string;
    rateMovie: string;
    whyThisMovie: string;
    synopsis: string;
    director: string;
    cast: string;
    country: string;
    language: string;
    originalTitle: string;
    releaseYear: string;
    duration: string;
    keywords: string;
    similarMovies: string;
  };
  auth: {
    signIn: string;
    signUp: string;
    forgotPassword: string;
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    createAccount: string;
    alreadyHaveAccount: string;
    dontHaveAccount: string;
    rememberPassword: string;
    resetPassword: string;
    welcomeBack: string;
  };
  common: {
    mins: string;
    rating: string;
    close: string;
    back: string;
    cancel: string;
    save: string;
    apply: string;
    all: string;
  };
}

export const en: LocaleTranslations = {
  nav: {
    home: 'Home',
    discover: 'Discover',
    topPicks: 'Top Picks',
    myList: 'My List',
    lab: 'AI Lab',
    settings: 'Settings',
    searchPlaceholder: 'Search movies, cast, countries...',
    signIn: 'Sign In',
    createAccount: 'Create Account',
    logOut: 'Log Out',
    welcome: 'Welcome',
    atmosphereBadge: 'Atmosphere'
  },
  home: {
    heroMatch: 'Match Score',
    curatedPicks: 'Curated Top Picks',
    topRecommendations: 'Top Recommendations',
    topRecSubtitle: 'Grounded algorithmic matching based on your personal taste profile and watch history',
    trending: 'Trending Masterpieces',
    trendingSubtitle: 'Global blockbusters and critically acclaimed releases captivation audiences worldwide',
    ethiopianCinema: 'Ethiopian Cinema 🇪🇹',
    ethiopianSubtitle: 'Celebrated Ethiopian masterpieces, heartfelt dramas, and classic storytelling',
    africanCinema: 'African Cinema 🌍',
    africanSubtitle: 'Vibrant Nollywood, North African, and Pan-African cinematic wonders',
    koreanCinema: 'Korean Cinema 🇰🇷',
    koreanSubtitle: 'Thrilling narrative precision, award-winning dramas, and auteur mastery',
    japaneseCinema: 'Japanese Cinema 🇯🇵',
    japaneseSubtitle: 'Poetic masterworks, visionary animation, and timeless Japanese storytelling',
    indianCinema: 'Indian Cinema & Bollywood 🇮🇳',
    indianSubtitle: 'Spectacular epics, rich musical narratives, and groundbreaking regional cinema',
    arabCinema: 'Arab Cinema & Middle East 🌙',
    arabSubtitle: 'Compelling narratives, rich drama, and acclaimed Middle Eastern filmmaking',
    hollywoodCinema: 'Hollywood & International Highlights 🇺🇸',
    hollywoodSubtitle: 'High-concept epics, legendary directors, and genre-defining blockbusters',
    worldCinema: 'World Cinema Masters 🌍',
    worldSubtitle: 'Critically acclaimed visionary international directors from Europe, Latin America, and Asia',
    browseByCountry: 'Browse by Country & Region',
    browseByCountrySubtitle: 'Explore cinematic traditions and celebrated films from across the globe',
    labBannerTitle: 'Explore the AI Algorithm & Analytics Lab',
    labBannerDesc: 'Inspect TF-IDF feature vectors, SVD collaborative matrices, interactive weight simulators, and Gemini AI grounding.',
    openLab: 'Open Algorithm Lab',
    guestBannerTitle: 'Discover Movies Tailored to Your Taste',
    guestBannerDesc: 'Create an account to build your personal watchlist, rate films from around the world, and receive custom hybrid AI recommendations.'
  },
  discover: {
    title: 'Discover & Explore Cinema',
    subtitle: 'Filter our international catalog by genre, country of origin, spoken language, year, and rating',
    searchPlaceholder: 'Search by title, director, actor, country...',
    genreLabel: 'Genre',
    countryLabel: 'Country / Region',
    languageLabel: 'Language',
    yearLabel: 'Release Year',
    ratingLabel: 'Minimum Rating',
    allGenres: 'All Genres',
    allCountries: 'All Countries',
    allLanguages: 'All Languages',
    allYears: 'Any Year',
    allRatings: 'Any Rating',
    resultsFound: 'movies found',
    noResults: 'No movies match your selected filters',
    noResultsDesc: 'Try broadening your country, language, or genre search criteria.',
    clearFilters: 'Clear All Filters'
  },
  recommendations: {
    title: 'Top Personalized Recommendations',
    subtitle: 'Intelligent hybrid selections tailored to your taste profile, country affinities, and ratings',
    tuneWeights: 'Tune Weights',
    closeTuner: 'Close Tuner',
    tasteOnboarding: 'Taste Onboarding',
    contentWeight: 'Content TF-IDF',
    collabWeight: 'Collaborative SVD',
    coldStartActive: 'Cold-Start Optimization Active',
    coldStartDesc: 'Your recommendations are balanced using Content Vector and Country/Genre affinities until you rate more titles.',
    addSeeds: 'Add Seeds',
    hideWatched: 'Hide Watched & Rated Movies',
    guestBannerTitle: 'Unlock Full International Recommendations',
    guestBannerDesc: 'Sign in to calibrate your custom multilingual taste vector and receive recommendations tailored to your global cinematic preferences.'
  },
  myList: {
    title: 'My Library & Activity',
    subtitle: 'Your personal collection of saved watchlist titles, liked films, star ratings, and watch history',
    watchlistTab: 'Watchlist',
    likedTab: 'Liked Titles',
    ratedTab: 'Ratings',
    historyTab: 'Watch History',
    emptyWatchlist: 'Your watchlist is currently empty',
    emptyWatchlistDesc: 'Explore movies and tap the bookmark icon on any title to save it here for later.',
    emptyLiked: 'No liked movies yet',
    emptyLikedDesc: 'Tap the heart icon on films you love to train your content and international taste profile.',
    emptyRated: 'No rated movies yet',
    emptyRatedDesc: 'Rate movies from 1 to 5 stars to calibrate your collaborative matrix factorization.',
    emptyHistory: 'No watch history recorded',
    emptyHistoryDesc: 'Films and trailers you explore will be logged here.',
    discoverBtn: 'Discover Movies',
    guestTitle: 'Your Personal Movie Library',
    guestDesc: 'Sign in to track your saved watchlist, liked films, star ratings, and watch history synchronized across all your devices.'
  },
  settings: {
    title: 'Settings & Preferences',
    subtitle: 'Manage your profile, language, regional discovery preferences, appearance, and privacy',
    tabAccount: 'Account',
    tabPreferences: 'Preferences',
    tabAppearance: 'Appearance',
    tabPrivacy: 'Privacy & Data',
    
    accountTitle: 'Account Details',
    accountDesc: 'Manage your profile display name, email credentials, and security password.',
    displayName: 'Display Name',
    emailAddress: 'Email Address',
    newPassword: 'New Password (Optional)',
    confirmPassword: 'Confirm New Password',
    saveChanges: 'Save Changes',
    savedSuccess: 'Settings saved successfully!',
    
    preferencesTitle: 'Language & Regional Preferences',
    preferencesDesc: 'Configure your primary interface language and favored cinematic countries/regions.',
    appLanguage: 'Interface Language',
    appLanguageDesc: 'Select your preferred language. Changing to Arabic enables full RTL layout mode.',
    primaryCountry: 'Country / Region Focus',
    primaryCountryDesc: 'Prioritize recommendations and spotlight sections for this country without restricting global catalog access.',
    preferredGenres: 'Preferred Genres',
    preferredGenresDesc: 'Fine-tune the genres prioritized in your personalized feed.',
    customizeGenres: 'Customize Taste Onboarding',
    
    appearanceTitle: 'Appearance & Atmosphere',
    appearanceDesc: 'Customize the visual atmosphere and cinematic theme of CineMatch.',
    themeMode: 'Color Theme Mode',
    themeCinematic: 'Cinematic Atmosphere (Default)',
    themeCinematicDesc: 'Dynamic background color shifts that adapt to the active genre and movie spotlight.',
    themeDark: 'Obsidian Midnight',
    themeDarkDesc: 'High-contrast neutral dark palette designed for deep low-light immersion.',
    themeAmoled: 'Pure AMOLED Black',
    themeAmoledDesc: 'Deep true black backgrounds with vibrant glowing highlights.',
    
    privacyTitle: 'Privacy & Recommendations',
    privacyDesc: 'Control how your ratings, view history, and preferences are utilized by the recommendation engine.',
    personalizationToggle: 'Personalized Hybrid Recommendations',
    personalizationDesc: 'Allow the hybrid TF-IDF and SVD models to use your ratings and likes for custom recommendations.',
    historyToggle: 'Track Viewing & Interaction History',
    historyDesc: 'Keep a history of trailers viewed and movies clicked to enhance similarity scoring.',
    clearHistoryBtn: 'Clear Viewing History',
    historyCleared: 'Viewing history cleared successfully.'
  },
  movieDetail: {
    matchScore: 'Match Score',
    playTrailer: 'Play Trailer',
    inWatchlist: 'In Watchlist',
    addWatchlist: 'Add to Watchlist',
    liked: 'Liked',
    like: 'Like',
    rateMovie: 'Rate Movie',
    whyThisMovie: 'Why This Movie?',
    synopsis: 'Synopsis',
    director: 'Director',
    cast: 'Cast',
    country: 'Country / Region',
    language: 'Language',
    originalTitle: 'Original Title',
    releaseYear: 'Release Year',
    duration: 'Duration',
    keywords: 'Keywords',
    similarMovies: 'Similar Titles You May Like'
  },
  auth: {
    signIn: 'Sign In',
    signUp: 'Create Account',
    forgotPassword: 'Forgot Password?',
    fullName: 'Full Name',
    email: 'Email Address',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    createAccount: 'Create Account',
    alreadyHaveAccount: 'Already have an account? Sign In',
    dontHaveAccount: "Don't have an account? Create Account",
    rememberPassword: 'Remember your password? Sign In',
    resetPassword: 'Reset Password',
    welcomeBack: 'Welcome Back'
  },
  common: {
    mins: 'min',
    rating: 'Rating',
    close: 'Close',
    back: 'Back',
    cancel: 'Cancel',
    save: 'Save',
    apply: 'Apply',
    all: 'All'
  }
};
